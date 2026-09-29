from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional, List


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    session_id: Optional[str] = None


class AIChatResponse(BaseModel):
    session_id: str
    reply: str
    created_at: datetime


class AIChatMessageOut(BaseModel):
    id: int
    session_id: str
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AIChatSessionOut(BaseModel):
    session_id: str
    title: str
    last_message: str
    created_at: datetime
    messages: List[AIChatMessageOut]
