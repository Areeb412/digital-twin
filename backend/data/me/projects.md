# Projects

## 1. AI Digital Twin — LIVE IN PRODUCTION
**URL:** https://d1d2o6ormomas3.cloudfront.net/
**Stack:** Next.js · FastAPI · AWS Lambda · API Gateway · S3 · CloudFront · Terraform · GitHub Actions
**What it does:**
An AI version of me that represents me to recruiters and visitors 24/7.
It knows my full background, captures interested contact details, sends me real-time phone
notifications, books calendar meetings, and emails my CV on request.
Fully serverless, auto-deploys on every git push.
**Architecture highlights:**
- Frontend: Next.js App Router on S3 + CloudFront (global CDN)
- Backend: FastAPI on AWS Lambda (serverless, cold start under 500ms)
- Memory: Conversation history persisted to S3 per session + cross-session returning visitor recognition
- IaC: Terraform manages all AWS resources across environments
- CI/CD: GitHub Actions deploys on push with OIDC auth (no long-lived AWS keys)
- Tools: Calendar booking (Calendly), CV email delivery (SMTP), LinkedIn fetcher, conversation analytics

## 2. FastAPI-Ollama Production Lab
**GitHub:** https://github.com/Areeb412/FastAPI-Ollama-Lab
**Stack:** FastAPI · Ollama · Llama 3 · Mistral · Deepseek · JavaScript · Docker
**What it does:**
Production-ready AI application stack serving multiple open-source LLMs via FastAPI endpoints
with streaming support, error handling, and vanilla JavaScript frontend.
Experimental and production-ready applications built with FastAPI, Ollama, and JavaScript.

## 3. Handwriting OCR-NLP Pipeline
**GitHub:** https://github.com/Areeb412/handwriting-ocr-nlp-pipeline
**Stack:** EasyOCR · GPT-4o · Python · FastAPI
**What it does:**
End-to-end pipeline for digitizing handwritten documents:
Traditional OCR (EasyOCR) → two-agent sentence classifier (GPT-4o, code-enforced routing)
→ production system design.
Handles noisy real-world handwritten inputs robustly with dual-agent verification.

## 4. Medical Chatbot with LangChain & RAG
**GitHub:** https://github.com/Areeb412/Medical-Chatbot-Langchain
**Stack:** LangChain · Pinecone · Flask · AWS · CSS
**What it does:**
Complete medical Q&A chatbot deployed on AWS using RAG over a medical knowledge base.
Features: safety filtering for responsible AI output, controlled response generation,
ROC-AUC evaluation, Apache 2.0 licensed.

## 5. Mental Health Chatbot — Fine-tuned LLM
**GitHub:** https://github.com/Areeb412/mental-health-chatbot-finetuned-llm
**Stack:** Python · Hugging Face Transformers · EmpatheticDialogues dataset · MIT License
**What it does:**
Fine-tuned LLM chatbot for mental health support using the EmpatheticDialogues dataset.
Built with Hugging Face Transformers, focusing on empathetic response generation,
emotional tone modeling, and responsible AI design.

## 6. Health Query Chatbot — LLM
**GitHub:** https://github.com/Areeb412/health-query-chatbot-llm
**Stack:** Python · OpenAI or open-source LLMs · MIT License
**What it does:**
Prompt-engineered LLM chatbot for answering general health queries.
Includes safety filtering, controlled responses, and conversational design for responsible AI.

## 7. LangGraph Multi-Agent Research System
**GitHub:** https://github.com/Areeb412
**Stack:** LangGraph · CrewAI · MCP · OpenAI
**What it does:**
Stateful multi-agent system using LangGraph for autonomous research tasks.
Agents: planner, web-search executor, summarizer, and critic — with human-in-the-loop
checkpointing. Demonstrates production-grade agentic orchestration patterns.

## 8. House Price Prediction — End-to-End ML
**GitHub:** https://github.com/Areeb412/house-price-prediction-ml
**Stack:** Jupyter Notebook · Python · Scikit-learn · MIT License
**What it does:**
End-to-end ML project predicting house prices using property features (square footage, bedrooms,
location). Includes full data preprocessing, regression modeling, and evaluation pipeline.

## 9. Rastify — Integrated Apparel Product Development Portal
**GitHub:** https://github.com/Areeb412/rastify-app (Private)
**Stack:** JavaScript
**What it does:**
Private portal powering Rastify's global apparel manufacturing operations.
Order management, supplier coordination, and production tracking across USA, UK, EU,
Canada, and Australia markets.
