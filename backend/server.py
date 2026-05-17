from __future__ import annotations

import json
import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

import boto3
from botocore.exceptions import ClientError
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv()

from context import prompt
from tools import (
    CHAT_TOOLS,
    capture_contact,
    execute_tool_call,
    extract_contact_points,
    extract_possible_name,
    log_conversation,
    notify_owner,
    response_needs_human_followup,
    wants_real_human,
)


def parse_model_candidates(raw_value: str) -> list[str]:
    return [item.strip() for item in raw_value.split(",") if item.strip()]


def build_llm_client() -> tuple[OpenAI, str, str]:
    openrouter_api_key = os.getenv("OPENROUTER_API_KEY")
    if openrouter_api_key:
        default_headers: dict[str, str] = {}
        referer = os.getenv("SITE_URL") or os.getenv("OPENROUTER_HTTP_REFERER")
        if referer:
            default_headers["HTTP-Referer"] = referer

        project_name = os.getenv("PROJECT_NAME")
        if project_name:
            default_headers["X-Title"] = project_name

        client = OpenAI(
            api_key=openrouter_api_key,
            base_url=os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
            default_headers=default_headers or None,
        )
        return client, os.getenv("MODEL_NAME", "google/gemini-2.0-flash-001"), "openrouter"

    openai_api_key = os.getenv("OPENAI_API_KEY")
    if openai_api_key:
        return OpenAI(api_key=openai_api_key), os.getenv("OPENAI_MODEL", "gpt-4o-mini"), "openai"

    raise RuntimeError("No LLM API key configured. Set OPENROUTER_API_KEY or OPENAI_API_KEY.")


app = FastAPI()

origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

client, MODEL_NAME, MODEL_PROVIDER = build_llm_client()
MODEL_CANDIDATES = [MODEL_NAME]

if MODEL_PROVIDER == "openrouter":
    configured_fallbacks = parse_model_candidates(
        os.getenv("MODEL_FALLBACKS", "google/gemini-2.0-flash-001,openrouter/free")
    )
    ordered_candidates: list[str] = []
    for candidate in [MODEL_NAME, *configured_fallbacks]:
        if candidate and candidate not in ordered_candidates:
            ordered_candidates.append(candidate)
    MODEL_CANDIDATES = ordered_candidates

USE_S3 = os.getenv("USE_S3", "false").lower() == "true"
S3_BUCKET = os.getenv("S3_BUCKET", "")
MEMORY_DIR = os.getenv("MEMORY_DIR", "../memory")

if USE_S3:
    s3_client = boto3.client("s3")


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    session_id: str


def get_memory_path(session_id: str) -> str:
    return f"{session_id}.json"


def load_conversation(session_id: str) -> List[Dict]:
    if USE_S3:
        try:
            response = s3_client.get_object(Bucket=S3_BUCKET, Key=get_memory_path(session_id))
            return json.loads(response["Body"].read().decode("utf-8"))
        except ClientError as error:
            if error.response["Error"]["Code"] == "NoSuchKey":
                return []
            raise

    file_path = os.path.join(MEMORY_DIR, get_memory_path(session_id))
    if os.path.exists(file_path):
        with open(file_path, "r", encoding="utf-8") as file:
            return json.load(file)
    return []


def save_conversation(session_id: str, messages: List[Dict]) -> None:
    if USE_S3:
        s3_client.put_object(
            Bucket=S3_BUCKET,
            Key=get_memory_path(session_id),
            Body=json.dumps(messages, indent=2),
            ContentType="application/json",
        )
        return

    os.makedirs(MEMORY_DIR, exist_ok=True)
    file_path = os.path.join(MEMORY_DIR, get_memory_path(session_id))
    with open(file_path, "w", encoding="utf-8") as file:
        json.dump(messages, file, indent=2)


def should_retry_with_fallback(error: Exception) -> bool:
    status_code = getattr(error, "status_code", None)
    error_text = str(error)
    return status_code == 404 or "No endpoints found" in error_text or "No model found" in error_text


def create_chat_completion(
    messages: List[Dict],
    tools: Optional[List[Dict[str, Any]]] = None,
    tool_choice: Optional[str] = None,
):
    last_error: Exception | None = None

    for index, model_name in enumerate(MODEL_CANDIDATES):
        try:
            request_kwargs: dict[str, Any] = {
                "model": model_name,
                "messages": messages,
            }
            if tools:
                request_kwargs["tools"] = tools
                request_kwargs["tool_choice"] = tool_choice or "auto"

            return client.chat.completions.create(**request_kwargs), model_name
        except Exception as error:
            last_error = error
            has_more_candidates = index < len(MODEL_CANDIDATES) - 1
            if MODEL_PROVIDER == "openrouter" and has_more_candidates and should_retry_with_fallback(error):
                print(f"OpenRouter model '{model_name}' failed, retrying with fallback.")
                continue
            raise

    if last_error is not None:
        raise last_error

    raise RuntimeError("No model candidates configured.")


def parse_tool_arguments(raw_arguments: str) -> dict[str, Any]:
    if not raw_arguments:
        return {}

    try:
        parsed = json.loads(raw_arguments)
        if isinstance(parsed, dict):
            return parsed
        raise ValueError("Tool arguments must decode to an object.")
    except json.JSONDecodeError as error:
        raise ValueError(f"Invalid tool arguments: {raw_arguments}") from error


def run_tool_enabled_chat(messages: List[Dict], session_id: str) -> tuple[str, str, set[str]]:
    max_rounds = 4
    resolved_model = MODEL_NAME
    used_tools: set[str] = set()

    for _ in range(max_rounds):
        response, resolved_model = create_chat_completion(
            messages,
            tools=CHAT_TOOLS,
            tool_choice="auto",
        )

        assistant_message = response.choices[0].message
        tool_calls = assistant_message.tool_calls or []

        if tool_calls:
            messages.append(assistant_message.model_dump(exclude_none=True))

            for tool_call in tool_calls:
                tool_name = tool_call.function.name
                used_tools.add(tool_name)
                arguments = parse_tool_arguments(tool_call.function.arguments)
                arguments.setdefault("session_id", session_id)
                tool_result = execute_tool_call(tool_name, arguments)
                messages.append(
                    {
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "name": tool_name,
                        "content": json.dumps(tool_result, ensure_ascii=True),
                    }
                )
            continue

        return assistant_message.content or "I hit an empty response. Please try again.", resolved_model, used_tools

    raise RuntimeError("Tool loop exceeded maximum rounds.")


def maybe_notify_for_user_signal(session_id: str, user_message: str, used_tools: set[str]) -> None:
    contacts = extract_contact_points(user_message)
    possible_name = extract_possible_name(user_message) or "Unknown visitor"

    if (contacts["emails"] or contacts["phones"]) and "capture_contact" not in used_tools:
        capture_contact(
            name=possible_name,
            email=contacts["emails"][0] if contacts["emails"] else "",
            purpose="Shared direct contact information in chat.",
            session_id=session_id,
        )

    if (contacts["emails"] or contacts["phones"]) and "notify_owner" not in used_tools:
        notify_owner(
            title="Twin captured contact info",
            message=(
                f"Session {session_id}: {possible_name} shared contact info. "
                f"Emails: {', '.join(contacts['emails']) or 'none'}. "
                f"Phones: {', '.join(contacts['phones']) or 'none'}. "
                f"Message: {user_message[:500]}"
            ),
            priority=1,
        )

    if wants_real_human(user_message) and "notify_owner" not in used_tools:
        notify_owner(
            title="Twin human handoff request",
            message=(
                f"Session {session_id}: visitor requested the real Areeb.\n"
                f"Message: {user_message[:700]}"
            ),
            priority=1,
        )


def maybe_notify_for_response_gap(
    session_id: str,
    user_message: str,
    assistant_response: str,
    used_tools: set[str],
) -> None:
    if response_needs_human_followup(assistant_response) and "notify_owner" not in used_tools:
        notify_owner(
            title="Twin needs human follow-up",
            message=(
                f"Session {session_id}: the twin could not answer confidently.\n"
                f"User: {user_message[:500]}\n"
                f"Assistant: {assistant_response[:700]}"
            ),
            priority=1,
        )


@app.get("/")
async def root():
    return {
        "message": "AI Digital Twin API",
        "storage": "S3" if USE_S3 else "local",
        "model_provider": MODEL_PROVIDER,
        "model_name": MODEL_NAME,
        "model_candidates": MODEL_CANDIDATES,
        "tools_enabled": [tool["function"]["name"] for tool in CHAT_TOOLS],
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "use_s3": USE_S3,
        "model_provider": MODEL_PROVIDER,
        "model_name": MODEL_NAME,
        "model_candidates": MODEL_CANDIDATES,
        "tools_enabled": [tool["function"]["name"] for tool in CHAT_TOOLS],
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        session_id = request.session_id or str(uuid.uuid4())
        conversation = load_conversation(session_id)

        messages = [{"role": "system", "content": prompt()}]
        for message in conversation[-10:]:
            messages.append({"role": message["role"], "content": message["content"]})
        messages.append({"role": "user", "content": request.message})

        assistant_response, resolved_model, used_tools = run_tool_enabled_chat(messages, session_id)
        maybe_notify_for_user_signal(session_id, request.message, used_tools)
        maybe_notify_for_response_gap(session_id, request.message, assistant_response, used_tools)

        conversation.append(
            {"role": "user", "content": request.message, "timestamp": datetime.now().isoformat()}
        )
        conversation.append(
            {
                "role": "assistant",
                "content": assistant_response,
                "timestamp": datetime.now().isoformat(),
                "model": resolved_model,
            }
        )

        save_conversation(session_id, conversation)
        log_conversation(
            session_id=session_id,
            summary="Completed user chat turn.",
            user_message=request.message,
            assistant_response=assistant_response,
            event_type="chat_turn",
        )

        return ChatResponse(response=assistant_response, session_id=session_id)

    except Exception as error:
        print(f"Error in chat endpoint: {error}")
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/conversation/{session_id}")
async def get_conversation(session_id: str):
    try:
        conversation = load_conversation(session_id)
        return {"session_id": session_id, "messages": conversation}
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
