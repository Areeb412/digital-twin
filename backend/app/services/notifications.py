"""100% free push notifications (ntfy.sh, Telegram Bot, Discord Webhook) — zero Pushover dependency."""

from __future__ import annotations

import logging
from typing import Any

import httpx

from app.config import get_settings, is_real_secret

logger = logging.getLogger("twin.notifications")


class NotificationService:
    def __init__(self) -> None:
        self.settings = get_settings()

    def configured_channels(self) -> list[str]:
        channels: list[str] = []
        if is_real_secret(self.settings.ntfy_topic):
            channels.append("ntfy")
        if is_real_secret(self.settings.telegram_bot_token) and is_real_secret(
            self.settings.telegram_chat_id
        ):
            channels.append("telegram")
        if is_real_secret(self.settings.discord_webhook_url) and (
            self.settings.discord_webhook_url.strip().startswith("http")
        ):
            channels.append("discord")
        return channels

    def notify_contact(
        self,
        name: str,
        email: str,
        company: str,
        purpose: str,
        source: str = "web",
    ) -> dict[str, Any]:
        channels = self.configured_channels()
        if not channels:
            return {"sent": False, "channels": []}

        company_part = f" ({company})" if company else ""
        message_body = (
            f"New TWIN Portfolio Contact\n"
            f"Name: {name}{company_part}\n"
            f"Email: {email}\n"
            f"Source: {source}\n"
            f"Purpose: {purpose}"
        )

        sent_channels: list[str] = []
        with httpx.Client(timeout=6.0) as client:
            if "ntfy" in channels:
                topic = self.settings.ntfy_topic.strip().lstrip("/")
                url = f"{self.settings.ntfy_base_url.rstrip('/')}/{topic}"
                try:
                    resp = client.post(
                        url,
                        content=message_body.encode("utf-8"),
                        headers={
                            "Title": f"Portfolio Contact: {name[:60]}",
                            "Priority": "high",
                            "Tags": "envelope,sparkles",
                        },
                    )
                    resp.raise_for_status()
                    sent_channels.append("ntfy")
                except Exception as exc:
                    logger.warning("Free ntfy notification failed: %s", type(exc).__name__)

            if "telegram" in channels:
                token = self.settings.telegram_bot_token.strip()
                chat_id = self.settings.telegram_chat_id.strip()
                url = f"https://api.telegram.org/bot{token}/sendMessage"
                try:
                    resp = client.post(
                        url,
                        json={
                            "chat_id": chat_id,
                            "text": message_body,
                            "disable_web_page_preview": True,
                        },
                    )
                    resp.raise_for_status()
                    sent_channels.append("telegram")
                except Exception as exc:
                    logger.warning("Free Telegram notification failed: %s", type(exc).__name__)

            if "discord" in channels:
                webhook_url = self.settings.discord_webhook_url.strip()
                try:
                    resp = client.post(webhook_url, json={"content": message_body})
                    resp.raise_for_status()
                    sent_channels.append("discord")
                except Exception as exc:
                    logger.warning("Free Discord webhook failed: %s", type(exc).__name__)

        return {"sent": len(sent_channels) > 0, "channels": sent_channels}
