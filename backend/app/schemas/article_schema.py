from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional, List


class ArticleCreate(BaseModel):
    """
    Schema to create a Knowledge Base article.
    """
    title: str = Field(..., min_length=5, max_length=255)
    content: str = Field(..., min_length=10)
    tag_ids: List[int] = Field(default_factory=list)


class ArticleUpdate(BaseModel):
    """
    Schema to update an existing Knowledge Base article.
    """
    title: Optional[str] = Field(None, min_length=5, max_length=255)
    content: Optional[str] = Field(None, min_length=10)
    tag_ids: Optional[List[int]] = None


class ArticleOut(BaseModel):
    """
    Schema for returning Knowledge Base article details to the client.
    """
    article_id: int
    title: str
    content: str
    author_name: str
    tags: List[str]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ArticleListOut(BaseModel):
    articles: list[ArticleOut]
    total: int
