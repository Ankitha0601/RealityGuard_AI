"""
RealityGuard AI — URL analysis route.
POST /api/analyze/url
"""

from fastapi import APIRouter
from pydantic import BaseModel
from backend.utils.validators import validate_url_input
from backend.utils.response_formatter import build_error_response
from backend.models.url_checker import analyze_url

router = APIRouter()


class UrlRequest(BaseModel):
    url: str


@router.post("/api/analyze/url")
async def analyze_url_endpoint(request: UrlRequest):
    """
    Analyze a URL or domain for credibility signals.
    Accepts JSON with a 'url' field.
    """
    error = validate_url_input(request.url)
    if error:
        return build_error_response(error)

    result = analyze_url(request.url)
    return result
