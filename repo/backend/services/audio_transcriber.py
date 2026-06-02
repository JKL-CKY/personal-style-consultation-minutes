import whisper
from typing import List, Dict, Any
import tempfile
import os
from ..config import settings


class AudioTranscriber:
    def __init__(self):
        self.model = None
        self.model_name = settings.WHISPER_MODEL

    def load_model(self):
        if self.model is None:
            self.model = whisper.load_model(self.model_name)
        return self.model

    def transcribe(self, audio_path: str) -> str:
        model = self.load_model()
        result = model.transcribe(audio_path, language="zh")
        return result["text"]


transcriber = AudioTranscriber()
