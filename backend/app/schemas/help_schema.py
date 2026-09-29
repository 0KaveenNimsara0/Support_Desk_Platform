from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional


class HelpFaqCreate(BaseModel):
    category: str = Field(..., min_length=2, max_length=100)
    question: str = Field(..., min_length=3, max_length=255)
    answer: str = Field(..., min_length=5)
    order_index: Optional[int] = 0


class HelpFaqUpdate(BaseModel):
    category: Optional[str] = Field(None, min_length=2, max_length=100)
    question: Optional[str] = Field(None, min_length=3, max_length=255)
    answer: Optional[str] = Field(None, min_length=5)
    order_index: Optional[int] = None
    is_published: Optional[bool] = None


class HelpFaqOut(BaseModel):
    faq_id: int
    category: str
    question: str
    answer: str
    order_index: int
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
