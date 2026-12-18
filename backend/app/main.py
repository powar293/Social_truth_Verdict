from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.analyze import router as analyze_router
from app.config import settings

app = FastAPI(
    title="Truth's Verdict API",
    version="1.0.0",
    description="Backend for Smart YouTube Shorts – Truth & Focus Assistant",
)

origins = [o.strip() for o in settings.allowed_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"^chrome-extension://.*$",
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(analyze_router)


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "model": settings.gemini_model}
