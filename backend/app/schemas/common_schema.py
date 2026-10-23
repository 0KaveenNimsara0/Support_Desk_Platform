from pydantic import BaseModel, ConfigDict


class StatusOut(BaseModel):
    """
    Schema for ticket status reference (e.g. Open, Closed).
    """
    status_id: int
    status_name: str

    model_config = ConfigDict(from_attributes=True)


class PriorityOut(BaseModel):
    """
    Schema for ticket priority reference (e.g. Low, Medium, High, Urgent).
    """
    priority_id: int
    priority_name: str
    priority_level: int

    model_config = ConfigDict(from_attributes=True)


class RoleOut(BaseModel):
    """
    Schema for user role reference (e.g. Customer, Support, Admin).
    """
    role_id: int
    role_name: str

    model_config = ConfigDict(from_attributes=True)


class TagOut(BaseModel):
    """
    Schema for article tag reference.
    """
    tag_id: int
    tag_name: str

    model_config = ConfigDict(from_attributes=True)


class SentimentOut(BaseModel):
    """
    Schema for sentiment classification reference (e.g. Positive, Neutral, Negative).
    """
    sentiment_id: int
    sentiment_name: str

    model_config = ConfigDict(from_attributes=True)


class MessageResponse(BaseModel):
    message: str


class HealthOut(BaseModel):
    status: str
