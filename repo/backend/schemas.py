from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class ClientBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    body_type: Optional[str] = None
    skin_tone: Optional[str] = None
    hair_color: Optional[str] = None
    eye_color: Optional[str] = None
    occupation: Optional[str] = None
    style_preferences: Optional[Dict[str, Any]] = None


class ClientCreate(ClientBase):
    pass


class Client(ClientBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConsultantBase(BaseModel):
    name: str
    email: EmailStr
    specialty: Optional[str] = None


class ConsultantCreate(ConsultantBase):
    password: str


class Consultant(ConsultantBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ConsultationBase(BaseModel):
    client_id: int
    consultant_id: int
    title: str


class ConsultationCreate(ConsultationBase):
    pass


class ConsultationUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[str] = None


class Consultation(ConsultationBase):
    id: int
    date: datetime
    transcript: Optional[str] = None
    consultant_transcript: Optional[str] = None
    client_transcript: Optional[str] = None
    style_analysis: Optional[Dict[str, Any]] = None
    color_season: Optional[str] = None
    style_recommendations: Optional[str] = None
    shopping_list: Optional[List[Dict[str, Any]]] = None
    summary_markdown: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TranscriptionResult(BaseModel):
    transcript: str
    diarization: List[Dict[str, Any]]
    consultant_transcript: str
    client_transcript: str


class StyleAnalysisResult(BaseModel):
    color_season: str
    style_recommendations: str
    shopping_list: List[Dict[str, Any]]
    summary_markdown: str


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None
