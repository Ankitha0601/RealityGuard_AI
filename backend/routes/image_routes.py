"""
RealityGuard AI — Image analysis route.
POST /api/analyze/image
"""

from fastapi import APIRouter, UploadFile, File
from backend.utils.validators import validate_image_file
from backend.utils.response_formatter import build_error_response
from backend.models.image_detector import analyze_image

router = APIRouter()


@router.post("/api/analyze/image")
async def analyze_image_endpoint(file: UploadFile = File(...)):
    """
    Analyze an uploaded image for deepfake/manipulation indicators.
    Accepts multipart/form-data with a single image file.
    """
    # Read file content
    image_bytes = await file.read()

    # Validate file (BUG 4 fix — check size before processing)
    error = validate_image_file(
        filename=file.filename or "unknown.jpg",
        file_size=len(image_bytes),
        content_type=file.content_type,
    )
    if error:
        return build_error_response(error)

    # Run analysis
    result = analyze_image(
        image_bytes=image_bytes,
        filename=file.filename or "unknown.jpg",
        content_type=file.content_type,
    )
    return result
