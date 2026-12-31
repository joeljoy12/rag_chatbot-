from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ChatRequest(BaseModel):
    question: str
    conversation_id: Optional[UUID] = None


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    role: str
    content: str
    sources: Optional[list[Any]] = None
    is_error: bool = False
    created_at: datetime


class ConversationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    messages: list[MessageOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class ConversationSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    preview: str
    message_count: int
    date: str
    updated_at: datetime
    messages: list[MessageOut] = Field(default_factory=list)


class SupportCreate(BaseModel):
    name: str
    email: str
    issue: str
    conversation_id: Optional[UUID] = None
    messages: list[dict[str, Any]] = Field(default_factory=list)


class SupportUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned: Optional[str] = None
    notes: Optional[list[str]] = None


class SupportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    customer: str
    email: str
    subject: str
    body: str
    date: str
    status: str
    priority: str
    assigned: str
    notes: list[Any] = Field(default_factory=list)
    messages: list[Any] = Field(default_factory=list)
    conversation_id: Optional[UUID] = None


class LeadUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    company: Optional[str] = None


class LeadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    email: str
    company: str
    date: str
    source: str
    status: str
    notes: str


class AdminSignup(BaseModel):
    name: str
    email: str
    password: str


class AdminLogin(BaseModel):
    email: str
    password: str


class AdminOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    email: str
    role: str


class AuthResponse(BaseModel):
    token: str
    admin: AdminOut
