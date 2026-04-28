"""
RealityGuard AI — Text analysis route.
POST /api/analyze/text
"""

from fastapi import APIRouter
from pydantic import BaseModel
from backend.utils.validators import validate_text_input
from backend.utils.response_formatter import build_error_response
from backend.models.text_detector import analyze_text

router = APIRouter()


class TextRequest(BaseModel):
    text: str


@router.post("/api/analyze/text")
async def analyze_text_endpoint(request: TextRequest):
    """
    Analyze text content for misinformation signals.
    Accepts JSON with a 'text' field.
    """
    error = validate_text_input(request.text)
    if error:
        return build_error_response(error)

    result = analyze_text(request.text)
    return result
