from pyannote.audio import Pipeline
from typing import List, Dict, Any
from ..config import settings


class SpeakerDiarizer:
    def __init__(self):
        self.pipeline = None
        self.auth_token = settings.PYANNOTE_AUTH_TOKEN

    def load_pipeline(self):
        if self.pipeline is None:
            self.pipeline = Pipeline.from_pretrained(
                "pyannote/speaker-diarization-3.1",
                use_auth_token=self.auth_token
            )
        return self.pipeline

    def diarize(self, audio_path: str) -> List[Dict[str, Any]]:
        pipeline = self.load_pipeline()
        diarization = pipeline(audio_path)

        segments = []
        for turn, _, speaker in diarization.itertracks(yield_label=True):
            segments.append({
                "start": turn.start,
                "end": turn.end,
                "speaker": speaker,
                "is_consultant": speaker == settings.CONSULTANT_SPEAKER_LABEL
            })

        return segments

    def separate_transcripts(
        self,
        full_transcript: str,
        diarization_segments: List[Dict[str, Any]],
        word_timestamps: List[Dict[str, Any]] = None
    ) -> Dict[str, str]:
        consultant_parts = []
        client_parts = []

        for seg in diarization_segments:
            if seg["is_consultant"]:
                consultant_parts.append(seg)
            else:
                client_parts.append(seg)

        return {
            "consultant_transcript": self._extract_text_for_segments(full_transcript, consultant_parts, word_timestamps),
            "client_transcript": self._extract_text_for_segments(full_transcript, client_parts, word_timestamps)
        }

    def _extract_text_for_segments(
        self,
        full_text: str,
        segments: List[Dict[str, Any]],
        word_timestamps: List[Dict[str, Any]] = None
    ) -> str:
        if not word_timestamps:
            words = full_text.split()
            total_duration = segments[-1]["end"] if segments else 0
            words_per_second = len(words) / max(total_duration, 1)

            extracted = []
            for seg in segments:
                start_idx = int(seg["start"] * words_per_second)
                end_idx = int(seg["end"] * words_per_second)
                extracted.extend(words[start_idx:end_idx])

            return " ".join(extracted)

        extracted_words = []
        for seg in segments:
            for word in word_timestamps:
                if seg["start"] <= word.get("start", 0) <= seg["end"]:
                    extracted_words.append(word.get("word", ""))

        return " ".join(extracted_words)


diarizer = SpeakerDiarizer()
