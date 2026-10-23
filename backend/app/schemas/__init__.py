from .user_schema import UserRegister, UserLogin, UserOut, UserUpdate
from .ticket_schema import TicketCreate, TicketUpdate, TicketOut, TicketListOut
from .message_schema import MessageCreate, MessageOut
from .article_schema import ArticleCreate, ArticleUpdate, ArticleOut
from .ai_schema import AIAnalyzeOut, AIDraftReplyOut
from .category_schema import CategoryOut
from .common_schema import StatusOut, PriorityOut, RoleOut, TagOut, SentimentOut

__all__ = [
    "UserRegister", "UserLogin", "UserOut", "UserUpdate",
    "TicketCreate", "TicketUpdate", "TicketOut", "TicketListOut",
    "MessageCreate", "MessageOut",
    "ArticleCreate", "ArticleUpdate", "ArticleOut",
    "AIAnalyzeOut", "AIDraftReplyOut",
    "CategoryOut",
    "StatusOut", "PriorityOut", "RoleOut", "TagOut", "SentimentOut"
]


# Pydantic schemas are the application's request and response DTOs.
from .help_schema import HelpFaqCreate, HelpFaqUpdate, HelpFaqOut, HelpInfoOut
from .ai_chat_schema import AIChatRequest, AIChatResponse, AIChatSessionOut, AIChatMessageOut
from .article_schema import ArticleListOut
from .common_schema import MessageResponse, HealthOut
from .user_schema import ProfileUpdate

__all__ += [
    "HelpFaqCreate", "HelpFaqUpdate", "HelpFaqOut", "HelpInfoOut",
    "AIChatRequest", "AIChatResponse", "AIChatSessionOut", "AIChatMessageOut",
    "ArticleListOut", "MessageResponse", "HealthOut", "ProfileUpdate",
]
