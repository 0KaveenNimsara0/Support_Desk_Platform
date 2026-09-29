from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class AIAnalyzeOut(BaseModel):
    """
    Schema for AI analysis results.
    """
    summary: Optional[str] = None
    suggested_category: Optional[str] = None
    suggested_priority: Optional[str] = None
    sentiment: Optional[str] = None
    suggestion_reason: Optional[str] = None
    model_name: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AIDraftReplyOut(BaseModel):
    """
    Schema for AI drafted reply.
    """
    draft_reply: str
    model_name: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
