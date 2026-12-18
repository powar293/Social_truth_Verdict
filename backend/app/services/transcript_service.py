from youtube_transcript_api import YouTubeTranscriptApi


def fetch_transcript(video_id: str, max_chars: int = 8000) -> str | None:
    """Fetch available YouTube captions/transcripts without failing the pipeline."""
    try:
        ytt_api = YouTubeTranscriptApi()
        transcript_list = ytt_api.fetch(video_id, languages=["en", "hi"])
        text = " ".join(snippet.text for snippet in transcript_list)
        cleaned = " ".join(text.split())
        return cleaned[:max_chars] if cleaned else None
    except Exception:
        return None
