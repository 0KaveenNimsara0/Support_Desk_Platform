"""Map ORM relationships into public response DTOs."""
from app.models.user import User
from app.schemas.user_schema import UserOut
from app.schemas.ticket_schema import TicketOut
from app.schemas.article_schema import ArticleOut
from app.schemas.ai_schema import AIAnalyzeOut, AIDraftReplyOut
from app.schemas.message_schema import MessageOut
from app.models.notification import Notification
from app.schemas.notification_schema import NotificationOut

def to_user_dto(user: User) -> UserOut:
    """
    Helper to construct a UserOut DTO from a User ORM model,
    resolving the role name from the relationship.
    """
    payload = {
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "email_verified": user.email_verified,
        "pending_email": user.pending_email,
        "email_verification_sent_at": user.email_otp_sent_at,
        "role_name": user.role.role_name,
        "is_active": user.is_active,
        "avatar_url": user.avatar_url,
        "created_at": user.created_at,
    }

    return UserOut.model_validate(payload)

def to_ticket_dto(ticket) -> TicketOut:
    """
    Build a TicketOut response DTO from a Ticket model,
    flattening relational fields for the client.
    """
    messages = [
        to_message_dto(message)
        for message in sorted(ticket.messages or [], key=lambda item: item.created_at)
    ]

    payload = {
        "ticket_id": ticket.ticket_id,
        "title": ticket.title,
        "description": ticket.description,
        "customer_name": ticket.customer.name if ticket.customer else "Unknown",
        "category_name": ticket.category.category_name if ticket.category else "Unknown",
        "priority_name": ticket.priority.priority_name if ticket.priority else "Unknown",
        "status_name": ticket.status.status_name if ticket.status else "Unknown",
        "assigned_to": ticket.assigned_to,
        "assigned_to_name": ticket.assigned_agent.name if ticket.assigned_agent else None,
        "messages": messages,
        "created_at": ticket.created_at,
        "updated_at": ticket.updated_at,
    }

    return TicketOut.model_validate(payload)

def to_article_dto(article) -> ArticleOut:
    """Build ArticleOut DTO from KnowledgeArticle model."""
    payload = {
        "article_id": article.article_id,
        "title": article.title,
        "content": article.content,
        "author_name": article.author.name if article.author else "Unknown",
        "tags": [tag.tag_name for tag in article.tags] if article.tags else [],
        "created_at": article.created_at,
        "updated_at": article.updated_at,
    }

    return ArticleOut.model_validate(payload)

def to_analyze_dto(insight) -> AIAnalyzeOut:
    """
    Build AIAnalyzeOut response DTO from AIInsight model.
    """
    payload = {
        "summary": insight.summary,
        "suggested_category": (
            insight.suggested_category.category_name
            if insight.suggested_category
            else None
        ),
        "suggested_priority": (
            insight.suggested_priority.priority_name
            if insight.suggested_priority
            else None
        ),
        "sentiment": (
            insight.sentiment.sentiment_name if insight.sentiment else None
        ),
        "suggestion_reason": insight.suggestion_reason,
        "model_name": insight.model_name,
        "created_at": insight.created_at,
    }

    return AIAnalyzeOut.model_validate(payload)

def to_message_dto(message) -> MessageOut:
    return MessageOut(message_id=message.message_id, ticket_id=message.ticket_id,
        sender_id=message.sender_id, sender_name=message.sender.name if message.sender else "Unknown",
        sender_role=message.sender.role.role_name if message.sender and message.sender.role else "Unknown",
        message=message.message, created_at=message.created_at)


def to_notification_dto(notification: Notification) -> NotificationOut:
    return NotificationOut.model_validate(notification)


def to_draft_reply_dto(insight) -> AIDraftReplyOut:
    return AIDraftReplyOut(
        draft_reply=insight.draft_reply or "",
        model_name=insight.model_name,
        created_at=insight.created_at,
    )
