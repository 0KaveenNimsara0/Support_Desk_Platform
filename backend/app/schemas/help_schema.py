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


class HelpQuestionOut(BaseModel):
    faq_id: int
    q: str
    a: str
    order_index: int
    created_at: datetime


class HelpCategoryOut(BaseModel):
    category: str
    questions: list[HelpQuestionOut]


class SystemStatusOut(BaseModel):
    platform_version: str
    api_status: str
    database_status: str
    ai_engine_status: str
    ai_model: str


class ContactInfoOut(BaseModel):
    email: str
    phone: str
    hours: str
    sla: str


class HelpInfoOut(BaseModel):
    system_status: SystemStatusOut
    contact_info: ContactInfoOut
    faq_categories: list[HelpCategoryOut]
