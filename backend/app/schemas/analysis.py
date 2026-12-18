from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    video_id: str = Field(..., min_length=6, max_length=32)
    url: str = Field(..., max_length=300)
    title: str = Field(..., min_length=1, max_length=300)
    channel_name: str | None = Field(default=None, max_length=150)
    description: str | None = Field(default=None, max_length=2000)
    transcript: str | None = Field(default=None, max_length=12000)

    @field_validator("video_id")
    @classmethod
    def validate_video_id(cls, v: str) -> str:
        if not all(c.isalnum() or c in "-_" for c in v):
            raise ValueError("Invalid YouTube video_id format")
        return v


class EvidenceSource(BaseModel):
    title: str
    url: str
    snippet: str | None = None


class GeminiAnalysisPayload(BaseModel):
    verdict: Literal["REAL", "SEMI-REAL", "FAKE", "UNVERIFIED"]
    credibilityScore: int = Field(..., ge=1, le=10)
    scoreExplanation: str
    creatorIntent: list[str]
    methodReality: Literal[
        "Actionable & Realistic",
        "Partially Practical",
        "Overhyped",
        "Impractical",
        "Insufficient Evidence",
    ]
    hiddenCatches: list[str]
    claimsAnalyzed: list[str]
    verifiedFacts: list[str]
    contradictions: list[str]
    unverifiedClaims: list[str]
    limitations: list[str]


class AnalyzeResponse(GeminiAnalysisPayload):
    videoId: str
    url: str
    title: str
    evidence: list[EvidenceSource] = []
    analysisMode: Literal["video_url", "transcript", "metadata_only"]
    cachedAt: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
