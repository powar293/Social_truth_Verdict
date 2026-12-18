from fastapi import APIRouter, HTTPException, Request

from app.config import settings
from app.core.security import enforce_rate_limit, validate_youtube_url
from app.schemas.analysis import AnalyzeRequest, AnalyzeResponse
from app.services.gemini_service import analyze_short_with_gemini
from app.services.transcript_service import fetch_transcript

router = APIRouter(prefix="/api", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_short(payload: AnalyzeRequest, request: Request) -> AnalyzeResponse:
    enforce_rate_limit(request, settings.rate_limit_per_minute)
    canonical_url = validate_youtube_url(payload.url, payload.video_id)

    transcript = payload.transcript
    if not transcript:
        transcript = fetch_transcript(payload.video_id)

    try:
        return await analyze_short_with_gemini(payload, canonical_url, transcript)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except TimeoutError as exc:
        raise HTTPException(status_code=504, detail="Gemini analysis timed out.") from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Analysis service error: {str(exc)[:200]}",
        ) from exc
