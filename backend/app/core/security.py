import re
import time
from collections import defaultdict
from urllib.parse import urlparse
from fastapi import HTTPException, Request

YOUTUBE_HOSTS = {"www.youtube.com", "youtube.com", "m.youtube.com", "youtu.be"}
VIDEO_ID_RE = re.compile(r"^[a-zA-Z0-9_-]{6,32}$")

_rate_buckets: dict[str, list[float]] = defaultdict(list)


def validate_youtube_url(url: str, video_id: str) -> str:
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc.lower() not in YOUTUBE_HOSTS:
        raise HTTPException(status_code=400, detail="Only official YouTube HTTPS URLs are allowed.")
    if not VIDEO_ID_RE.match(video_id):
        raise HTTPException(status_code=400, detail="Invalid YouTube video ID.")
    return f"https://www.youtube.com/shorts/{video_id}"


def enforce_rate_limit(request: Request, limit_per_minute: int) -> None:
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    window_start = now - 60.0
    bucket = [t for t in _rate_buckets[client_ip] if t > window_start]
    if len(bucket) >= limit_per_minute:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait a minute before analyzing another Short.",
        )
    bucket.append(now)
    _rate_buckets[client_ip] = bucket
