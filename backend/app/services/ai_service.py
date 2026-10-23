"""
AI Service - AI-assisted ticket analysis and draft reply generation.
Uses backend-driven calls to an OpenAI-compatible API with strict schema validation.
AI recommendations are advisory and require human agent approval before taking effect.
"""

import json
import httpx
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.config import settings
from app.repositories import (
    ai_insight_repo,
    ticket_repo,
    category_repo,
    priority_repo,
    sentiment_repo,
    article_repo,
)
from app.models.ai_insight import AIInsight
from app.schemas.ai_schema import AIAnalyzeOut, AIDraftReplyOut
from app.schemas.mappers import to_analyze_dto, to_draft_reply_dto



def _call_ai_api(prompt: str, json_mode: bool = True) -> dict:
    """
    Call the configured OpenAI-compatible AI API.
    Handles network errors, timeouts, and non-JSON responses gracefully.
    """
    if not settings.AI_API_KEY or settings.AI_API_KEY == "your_openai_api_key":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service not configured. Set AI_API_KEY in .env",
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
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service timeout - try again later",
        )
    except (json.JSONDecodeError, KeyError, IndexError):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Invalid response from AI service",
        )
    except httpx.HTTPStatusError as e:
        error_msg = e.response.text[:200] if e.response else str(e)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service error ({e.response.status_code}): {error_msg}",
        )
    except httpx.HTTPError as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI service connection error: {str(e)}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected AI error: {str(e)}",
        )


def analyze_ticket(db: Session, ticket_id: int) -> AIInsight:
    """
    Analyze a ticket using AI: extracts a summary, suggests category/priority,
    and analyzes customer sentiment. Validates suggestions against database records,
    falling back safely to None if the AI hallucinates an unknown entity.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found"
        )

    # Fetch valid category and priority names from database
    categories = category_repo.get_all(db)
    cat_names = [c.category_name for c in categories]

    priorities = priority_repo.get_all(db)
    pri_names = [p.priority_name for p in priorities]

    # Build conversation context
    msg_history = ""
    if ticket.messages:
        msg_history = "\n".join(
            [f"- {m.sender.name}: {m.message}" for m in ticket.messages]
        )

    prompt = f"""Analyze this support ticket and return a JSON response.

Title: {ticket.title}
Description: {ticket.description}
Message History:
{msg_history or 'No messages yet'}

Return JSON with these fields:
- "summary": Brief 1-2 sentence summary of the issue
- "suggested_category": Choose ONE from {cat_names}
- "suggested_priority": Choose ONE from {pri_names}
- "sentiment": Choose ONE from ["Positive", "Neutral", "Negative"]
- "suggestion_reason": Short explanation for your suggestions
"""

    try:
        ai_response = _call_ai_api(prompt, json_mode=True)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"AI service error: {str(e)}"
        )

    # Validate AI output against actual DB values
    # If the model suggests a non-existent value, it safely falls back to None
    cat_name = ai_response.get("suggested_category")
    pri_name = ai_response.get("suggested_priority")
    sentiment_name = ai_response.get("sentiment")

    matched_cat = next(
        (c for c in categories if c.category_name == cat_name), None
    )
    matched_pri = next(
        (p for p in priorities if p.priority_name == pri_name), None
    )
    matched_sentiment = (
        sentiment_repo.get_by_name(db, sentiment_name) if sentiment_name else None
    )

    # Save the AI insight record
    insight = ai_insight_repo.create(
        db,
        ticket_id=ticket.ticket_id,
        summary=ai_response.get("summary", ""),
        suggested_category_id=matched_cat.category_id if matched_cat else None,
        suggested_priority_id=matched_pri.priority_id if matched_pri else None,
        sentiment_id=matched_sentiment.sentiment_id if matched_sentiment else None,
        suggestion_reason=ai_response.get("suggestion_reason", ""),
        provider_name="openai",
        model_name=settings.AI_MODEL,
    )

    return insight


def draft_reply(db: Session, ticket_id: int) -> AIInsight:
    """
    Generate an AI draft reply using relevant Knowledge Base articles as context.
    Support staff must review and approve before sending to customer.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found"
        )

    # Find relevant Knowledge Base articles using ticket keywords
    keywords = ticket.title.split()[:5]
    relevant_articles = article_repo.search_by_keywords(db, keywords)

    articles_context = ""
    if relevant_articles:
        articles_context = "\n\n".join(
            [f"Article: {a.title}\nContent: {a.content}" for a in relevant_articles]
        )

    msg_history = ""
    if ticket.messages:
        msg_history = "\n".join(
            [f"- {m.sender.name}: {m.message}" for m in ticket.messages]
        )

    prompt = f"""Draft a helpful support reply for this ticket.

Ticket Title: {ticket.title}
Ticket Description: {ticket.description}
Message History:
{msg_history or 'No messages yet'}

Relevant Knowledge Base Articles:
{articles_context or 'No relevant articles found'}

Return JSON with:
- "draft_reply": A professional, helpful reply text
"""

    try:
        ai_response = _call_ai_api(prompt, json_mode=True)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"AI service error: {str(e)}"
        )

    # Save the draft reply as an insight
    insight = ai_insight_repo.create(
        db,
        ticket_id=ticket.ticket_id,
        draft_reply=ai_response.get("draft_reply", ""),
        provider_name="openai",
        model_name=settings.AI_MODEL,
    )

    return insight




def analyze_ticket_response(db: Session, ticket_id: int) -> AIAnalyzeOut:
    return to_analyze_dto(analyze_ticket(db, ticket_id))


def draft_reply_response(db: Session, ticket_id: int) -> AIDraftReplyOut:
    return to_draft_reply_dto(draft_reply(db, ticket_id))
