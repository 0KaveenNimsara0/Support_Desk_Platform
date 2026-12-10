import uuid
from pydantic import BaseModel, EmailStr, ConfigDict, Field
from datetime import datetime
from typing import Optional


class UserRegister(BaseModel):
    """
    Schema for user account registration.
    """
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)


class UserLogin(BaseModel):
    """
    Schema for authenticating existing users.
    """
    email: EmailStr
    password: str


class UserOut(BaseModel):
    """
    Schema for returning public user information to the client.
    Password hashes are strictly excluded.
    """
    user_id: uuid.UUID
    name: str
    email: EmailStr
    email_verified: bool
    pending_email: Optional[EmailStr] = None
    email_verification_sent_at: Optional[datetime] = None
    role_name: str
    is_active: bool
    avatar_url: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserUpdate(BaseModel):
    """
    Schema for updating user details.
    """
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    is_active: Optional[bool] = None
    avatar_url: Optional[str] = None


class ProfileUpdate(BaseModel):
    """
    Schema for user self-profile updates (name, avatar, and optional password change).
    """
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    avatar_url: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(None, min_length=8)


class EmailChangeRequest(BaseModel):
    email: EmailStr
    current_password: str = Field(..., min_length=1)


class EmailVerificationInput(BaseModel):
    code: str = Field(..., pattern=r"^\d{6}$")


class SupportAgentOption(BaseModel):
    user_id: uuid.UUID
    name: str
    email: EmailStr

    model_config = ConfigDict(from_attributes=True)
