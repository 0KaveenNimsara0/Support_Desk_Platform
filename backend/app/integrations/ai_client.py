"""HTTP transport and response decoding for the configured AI provider."""
from app.core.errors import InternalFailure, ServiceUnavailable, UpstreamFailure
import json
import httpx
from app.core.config import settings


def call_ai_api(prompt: str, json_mode: bool = True) -> dict:
    """
    Call the configured OpenAI-compatible AI API.
    Handles network errors, timeouts, and non-JSON responses gracefully.
    """
    if not settings.AI_API_KEY or settings.AI_API_KEY == "your_openai_api_key":
        raise ServiceUnavailable(detail="AI service not configured. Set AI_API_KEY in .env",
        )

    headers = {
        "Authorization": f"Bearer {settings.AI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.AI_MODEL,
        "messages": [{"role": "user", "content": prompt}],
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    try:
        url = settings.AI_BASE_URL

        with httpx.Client(timeout=settings.AI_TIMEOUT_SECONDS) as client:
            response = client.post(url, headers=headers, json=payload)
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            if json_mode:
                return json.loads(content)
            return {"content": content}
    except httpx.TimeoutException:
        raise ServiceUnavailable(detail="AI service timeout - try again later",
        )
    except (json.JSONDecodeError, KeyError, IndexError):
        raise InternalFailure(detail="Invalid response from AI service",
        )
    except httpx.HTTPStatusError as e:
        error_msg = e.response.text[:200] if e.response else str(e)
        raise UpstreamFailure(detail=f"AI service error ({e.response.status_code}): {error_msg}",
        )
    except httpx.HTTPError as e:
        raise UpstreamFailure(detail=f"AI service connection error: {str(e)}",
        )
    except Exception as e:
        raise InternalFailure(detail=f"Unexpected AI error: {str(e)}",
        )


def try_copilot_reply(user_message: str, system_prompt: str) -> str | None:
    if settings.AI_API_KEY and settings.AI_API_KEY != "your_openai_api_key":
        try:
            headers = {
                "Authorization": f"Bearer {settings.AI_API_KEY}",
                "Content-Type": "application/json",
            }
            payload = {
                "model": settings.AI_MODEL or "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message},
                ],
            }
            with httpx.Client(timeout=min(settings.AI_TIMEOUT_SECONDS, 5.0)) as client:
                res = client.post(settings.AI_BASE_URL, headers=headers, json=payload)
                if res.status_code == 200:
                    data = res.json()
                    return data["choices"][0]["message"]["content"]
        except Exception:
            pass  # Fall back to smart default

    return None
