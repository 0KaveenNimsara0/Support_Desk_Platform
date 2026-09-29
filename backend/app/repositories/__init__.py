"""
Repositories module for database access.
Provides plain functions that take a SQLAlchemy Session to query or mutate models.
"""

from . import user_repo
from . import role_repo
from . import ticket_repo
from . import message_repo
from . import category_repo
from . import priority_repo
from . import status_repo
from . import article_repo
from . import tag_repo
from . import sentiment_repo
from . import ai_insight_repo

__all__ = [
    "user_repo",
    "role_repo",
    "ticket_repo",
    "message_repo",
    "category_repo",
    "priority_repo",
    "status_repo",
    "article_repo",
    "tag_repo",
    "sentiment_repo",
    "ai_insight_repo",
]
