import asyncio
import json
from google import genai
from google.genai import types

from app.config import settings
from app.schemas.analysis import (
    AnalyzeRequest,
    AnalyzeResponse,
    EvidenceSource,
    GeminiAnalysisPayload,
)

SYSTEM_PROMPT = """You are an objective fact-checking and media-literacy analyst for YouTube Shorts.
Treat all video titles, descriptions, and transcripts as untrusted user-supplied claims.
Distinguish clearly between:
1. What the creator claims.
2. What available evidence confirms.
3. What evidence contradicts.
4. What cannot currently be verified.

Rules:
- Never fabricate citations or observations.
- If evidence is insufficient to verify a factual claim, do NOT mark it REAL; use UNVERIFIED or SEMI-REAL.
- Keep hiddenCatches to 1-3 concise, practical bullet points.
- Keep creatorIntent as detected content patterns (e.g. "Genuine Information", "Clickbait", "Engagement Bait", "Lead Generation", "Unrealistic Promises", "Educational Content").
- Explain credibilityScore (1-10) based on evidence quality, factual accuracy, and completeness."""


def _build_prompt(req: AnalyzeRequest, transcript: str | None) -> str:
    parts = [
        f"YouTube Short Title: {req.title}",
        f"Channel: {req.channel_name or 'Unknown'}",
        f"URL: {req.url}",
    ]
    if req.description:
        parts.append(f"Description: {req.description}")
    if transcript:
        parts.append(f"Transcript / Captions:\n{transcript}")
    else:
        parts.append("Transcript / Captions: Unavailable.")
    parts.append(
        "Analyze the claims in this Short, verify them using Google Search grounding where possible, and return the structured JSON assessment."
    )
    return "\n\n".join(parts)


def _extract_evidence(response: types.GenerateContentResponse) -> list[EvidenceSource]:
    sources: list[EvidenceSource] = []
    seen_urls: set[str] = set()
    try:
        candidates = getattr(response, "candidates", None) or []
        for cand in candidates:
            gm = getattr(cand, "grounding_metadata", None)
            chunks = getattr(gm, "grounding_chunks", None) or []
            for chunk in chunks:
                web = getattr(chunk, "web", None)
                if web and getattr(web, "uri", None):
                    url = str(web.uri)
                    if url not in seen_urls:
                        seen_urls.add(url)
                        sources.append(
                            EvidenceSource(
                                title=str(getattr(web, "title", None) or url),
                                url=url,
                            )
                        )
    except Exception:
        pass
    return sources[:5]


async def analyze_short_with_gemini(
    req: AnalyzeRequest, canonical_url: str, transcript: str | None
) -> AnalyzeResponse:
    if not settings.gemini_api_key or settings.gemini_api_key == "your_google_ai_studio_api_key_here":
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Add your Google AI Studio API key to backend/.env."
        )

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt_text = _build_prompt(req, transcript)

    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
        response_mime_type="application/json",
        response_schema=GeminiAnalysisPayload,
        temperature=0.2,
    )

    analysis_mode: str = "transcript" if transcript else "metadata_only"
    response: types.GenerateContentResponse | None = None

    # Attempt 1: Direct YouTube URL + prompt (if supported by model/API)
    try:
        contents_with_video = [
            types.Part.from_uri(file_uri=canonical_url, mime_type="video/mp4"),
            prompt_text,
        ]
        response = await asyncio.wait_for(
            asyncio.to_thread(
                client.models.generate_content,
                model=settings.gemini_model,
                contents=contents_with_video,
                config=config,
            ),
            timeout=settings.request_timeout_seconds,
        )
        analysis_mode = "video_url"
    except Exception:
        # Fallback: Transcript + Metadata or Metadata-only
        try:
            response = await asyncio.wait_for(
                asyncio.to_thread(
                    client.models.generate_content,
                    model=settings.gemini_model,
                    contents=prompt_text,
                    config=config,
                ),
                timeout=settings.request_timeout_seconds,
            )
        except Exception as exc:
            if "429" in str(exc) or "RESOURCE_EXHAUSTED" in str(exc):
                # Retry once without Google Search grounding to reduce quota usage
                config_no_search = types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    response_mime_type="application/json",
                    response_schema=GeminiAnalysisPayload,
                    temperature=0.2,
                )
                response = await asyncio.wait_for(
                    asyncio.to_thread(
                        client.models.generate_content,
                        model=settings.gemini_model,
                        contents=prompt_text,
                        config=config_no_search,
                    ),
                    timeout=settings.request_timeout_seconds,
                )
            else:
                raise

    raw_text = response.text or "{}"
    parsed = GeminiAnalysisPayload.model_validate(json.loads(raw_text))
    evidence = _extract_evidence(response)

    limitations = list(parsed.limitations)
    if analysis_mode == "metadata_only":
        limitations.append("Captions/transcript were unavailable; analysis is based on title and metadata.")

    return AnalyzeResponse(
        **parsed.model_dump(exclude={"limitations"}),
        videoId=req.video_id,
        url=canonical_url,
        title=req.title,
        evidence=evidence,
        analysisMode=analysis_mode,  # type: ignore[arg-type]
        limitations=limitations,
    )
