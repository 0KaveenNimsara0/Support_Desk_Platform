from .auth_routes import router as auth_router
from .ticket_routes import router as ticket_router
from .article_routes import router as article_router
from .ai_routes import router as ai_router
from .lookup_routes import router as lookup_router
from .help_routes import router as help_router
from .copilot_routes import router as copilot_router
from .notification_routes import router as notification_router
from .admin_routes import router as admin_router

__all__ = [
    "auth_router",
    "ticket_router",
    "article_router",
    "ai_router",
    "lookup_router",
    "help_router",
    "copilot_router",
    "notification_router",
    "admin_router",
]
