from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    phone = Column(String, nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)
    body_type = Column(String, nullable=True)
    skin_tone = Column(String, nullable=True)
    hair_color = Column(String, nullable=True)
    eye_color = Column(String, nullable=True)
    occupation = Column(String, nullable=True)
    style_preferences = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    consultations = relationship("Consultation", back_populates="client")


class Consultant(Base):
    __tablename__ = "consultants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    specialty = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    consultations = relationship("Consultation", back_populates="consultant")


class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"))
    consultant_id = Column(Integer, ForeignKey("consultants.id"))
    title = Column(String)
    date = Column(DateTime, default=datetime.utcnow)
    audio_file_path = Column(String, nullable=True)
    transcript = Column(Text, nullable=True)
    diarization_result = Column(JSON, nullable=True)
    consultant_transcript = Column(Text, nullable=True)
    client_transcript = Column(Text, nullable=True)
    style_analysis = Column(JSON, nullable=True)
    color_season = Column(String, nullable=True)
    style_recommendations = Column(Text, nullable=True)
    shopping_list = Column(JSON, nullable=True)
    summary_markdown = Column(Text, nullable=True)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    client = relationship("Client", back_populates="consultations")
    consultant = relationship("Consultant", back_populates="consultations")


class StyleProfile(Base):
    __tablename__ = "style_profiles"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"))
    consultation_id = Column(Integer, ForeignKey("consultations.id"))
    color_season = Column(String)
    color_palette = Column(JSON)
    body_type_analysis = Column(JSON)
    style_archetype = Column(String)
    wardrobe_recommendations = Column(JSON)
    accessory_guide = Column(JSON)
    makeup_suggestions = Column(JSON)
    created_at = Column(DateTime, default=datetime.utcnow)
