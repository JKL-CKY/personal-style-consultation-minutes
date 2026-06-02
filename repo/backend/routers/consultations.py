from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import tempfile

from ..database import get_db
from ..models import Consultation, Client
from ..schemas import ConsultationCreate, ConsultationUpdate, Consultation as ConsultationSchema, TranscriptionResult, StyleAnalysisResult
from ..services.audio_transcriber import transcriber
from ..services.speaker_diarizer import diarizer
from ..services.style_analyzer import style_analyzer
from ..services.email_service import email_service

router = APIRouter(prefix="/api/consultations", tags=["consultations"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.get("", response_model=List[ConsultationSchema])
def get_consultations(
    consultant_id: Optional[int] = None,
    client_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Consultation)
    if consultant_id:
        query = query.filter(Consultation.consultant_id == consultant_id)
    if client_id:
        query = query.filter(Consultation.client_id == client_id)
    return query.order_by(Consultation.created_at.desc()).all()


@router.get("/{consultation_id}", response_model=ConsultationSchema)
def get_consultation(consultation_id: int, db: Session = Depends(get_db)):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return consultation


@router.post("", response_model=ConsultationSchema)
def create_consultation(consultation_data: ConsultationCreate, db: Session = Depends(get_db)):
    consultation = Consultation(**consultation_data.model_dump())
    db.add(consultation)
    db.commit()
    db.refresh(consultation)
    return consultation


@router.put("/{consultation_id}", response_model=ConsultationSchema)
def update_consultation(
    consultation_id: int,
    consultation_data: ConsultationUpdate,
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    for key, value in consultation_data.model_dump(exclude_unset=True).items():
        setattr(consultation, key, value)

    db.commit()
    db.refresh(consultation)
    return consultation


@router.post("/{consultation_id}/upload-audio")
async def upload_audio(
    consultation_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    file_path = os.path.join(UPLOAD_DIR, f"consultation_{consultation_id}_{file.filename}")

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    consultation.audio_file_path = file_path
    consultation.status = "audio_uploaded"
    db.commit()

    return {"message": "Audio uploaded successfully", "file_path": file_path}


@router.post("/{consultation_id}/transcribe", response_model=TranscriptionResult)
def transcribe_audio(
    consultation_id: int,
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    if not consultation.audio_file_path or not os.path.exists(consultation.audio_file_path):
        raise HTTPException(status_code=400, detail="Audio file not found")

    try:
        transcript = transcriber.transcribe(consultation.audio_file_path)
        diarization = diarizer.diarize(consultation.audio_file_path)

        separated = diarizer.separate_transcripts(transcript, diarization)

        consultation.transcript = transcript
        consultation.diarization_result = diarization
        consultation.consultant_transcript = separated["consultant_transcript"]
        consultation.client_transcript = separated["client_transcript"]
        consultation.status = "transcribed"
        db.commit()

        return TranscriptionResult(
            transcript=transcript,
            diarization=diarization,
            consultant_transcript=separated["consultant_transcript"],
            client_transcript=separated["client_transcript"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")


@router.post("/{consultation_id}/analyze", response_model=StyleAnalysisResult)
def analyze_style(
    consultation_id: int,
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    if not consultation.consultant_transcript or not consultation.client_transcript:
        raise HTTPException(status_code=400, detail="Transcription not available")

    client = db.query(Client).filter(Client.id == consultation.client_id).first()
    client_info = {
        "name": client.name if client else "",
        "age": client.age if client else None,
        "gender": client.gender if client else None,
        "body_type": client.body_type if client else None,
        "skin_tone": client.skin_tone if client else None,
        "hair_color": client.hair_color if client else None,
        "eye_color": client.eye_color if client else None,
        "occupation": client.occupation if client else None,
        "style_preferences": client.style_preferences if client else None
    }

    try:
        analysis_result = style_analyzer.analyze_style(
            consultant_transcript=consultation.consultant_transcript,
            client_transcript=consultation.client_transcript,
            client_info=client_info
        )

        summary_md = style_analyzer.generate_summary_markdown(
            analysis_result=analysis_result,
            client_name=client.name if client else "客户"
        )

        consultation.style_analysis = analysis_result
        consultation.color_season = analysis_result.get("color_season")
        consultation.style_recommendations = analysis_result.get("style_recommendations")
        consultation.shopping_list = analysis_result.get("shopping_list", [])
        consultation.summary_markdown = summary_md
        consultation.status = "analyzed"
        db.commit()

        return StyleAnalysisResult(
            color_season=analysis_result.get("color_season", ""),
            style_recommendations=analysis_result.get("style_recommendations", ""),
            shopping_list=analysis_result.get("shopping_list", []),
            summary_markdown=summary_md
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Style analysis failed: {str(e)}")


@router.post("/{consultation_id}/send-email")
async def send_report_email(
    consultation_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    client = db.query(Client).filter(Client.id == consultation.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")

    if not consultation.summary_markdown:
        raise HTTPException(status_code=400, detail="Style analysis not complete")

    try:
        background_tasks.add_task(
            email_service.send_style_report,
            to_email=client.email,
            client_name=client.name,
            markdown_content=consultation.summary_markdown,
            attachment_content=consultation.summary_markdown
        )

        consultation.status = "email_sent"
        db.commit()

        return {"message": "Email queued for sending"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to queue email: {str(e)}")


@router.post("/{consultation_id}/process-full")
async def process_full_pipeline(
    consultation_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")

    async def process_pipeline():
        try:
            if consultation.audio_file_path and os.path.exists(consultation.audio_file_path):
                transcript = transcriber.transcribe(consultation.audio_file_path)
                diarization = diarizer.diarize(consultation.audio_file_path)
                separated = diarizer.separate_transcripts(transcript, diarization)

                consultation.transcript = transcript
                consultation.diarization_result = diarization
                consultation.consultant_transcript = separated["consultant_transcript"]
                consultation.client_transcript = separated["client_transcript"]
                consultation.status = "transcribed"
                db.commit()

                client = db.query(Client).filter(Client.id == consultation.client_id).first()
                client_info = {
                    "name": client.name if client else "",
                    "age": client.age if client else None,
                    "gender": client.gender if client else None,
                    "body_type": client.body_type if client else None,
                    "skin_tone": client.skin_tone if client else None,
                    "hair_color": client.hair_color if client else None,
                    "eye_color": client.eye_color if client else None,
                    "occupation": client.occupation if client else None,
                    "style_preferences": client.style_preferences if client else None
                }

                analysis_result = style_analyzer.analyze_style(
                    consultant_transcript=consultation.consultant_transcript,
                    client_transcript=consultation.client_transcript,
                    client_info=client_info
                )

                summary_md = style_analyzer.generate_summary_markdown(
                    analysis_result=analysis_result,
                    client_name=client.name if client else "客户"
                )

                consultation.style_analysis = analysis_result
                consultation.color_season = analysis_result.get("color_season")
                consultation.style_recommendations = analysis_result.get("style_recommendations")
                consultation.shopping_list = analysis_result.get("shopping_list", [])
                consultation.summary_markdown = summary_md
                consultation.status = "analyzed"
                db.commit()

                if client and client.email:
                    await email_service.send_style_report(
                        to_email=client.email,
                        client_name=client.name,
                        markdown_content=summary_md,
                        attachment_content=summary_md
                    )
                    consultation.status = "completed"
                    db.commit()

        except Exception as e:
            consultation.status = "failed"
            db.commit()
            print(f"Pipeline error: {str(e)}")

    background_tasks.add_task(process_pipeline)

    return {"message": "Full processing pipeline started"}
