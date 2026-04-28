"""
RealityGuard AI — Input validators.
File type/size guards and text/URL validation.
"""

import os
from backend.config import (
    MAX_IMAGE_SIZE_BYTES,
    ALLOWED_IMAGE_EXTENSIONS,
    ALLOWED_IMAGE_MIMETYPES,
    MIN_TEXT_WORDS,
)


def normalize_media_type(filename: str, content_type: str | None = None) -> str:
    """
    Normalize image MIME type for Gemini API compatibility.
    Gemini accepts: image/jpeg, image/png, image/webp, image/gif.
    Never pass raw file.type directly — always use this function.
    """
    raw = (content_type or "").lower().strip()
    name = (filename or "").lower()

    if raw in ("image/jpeg", "image/jpg") or name.endswith((".jpg", ".jpeg")):
        return "image/jpeg"
    if raw == "image/png" or name.endswith(".png"):
        return "image/png"
    if raw == "image/webp" or name.endswith(".webp"):
        return "image/webp"
    if raw == "image/gif" or name.endswith(".gif"):
        return "image/gif"

    # Safe default
    return "image/jpeg"


def validate_image_file(filename: str, file_size: int, content_type: str | None = None) -> str | None:
    """
    Validate an uploaded image file.
    Returns an error message string, or None if valid.
    """
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        return f"Unsupported file type '{ext}'. Please upload JPG, PNG, or WEBP images."

    if file_size > MAX_IMAGE_SIZE_BYTES:
        size_mb = round(file_size / (1024 * 1024), 1)
        return f"Image is {size_mb} MB — maximum allowed is 5 MB. Please compress and try again."

    media_type = normalize_media_type(filename, content_type)
    if media_type not in ALLOWED_IMAGE_MIMETYPES:
        return f"Unsupported image format. Please upload JPG, PNG, or WEBP images."

    return None


def validate_text_input(text: str) -> str | None:
    """
    Validate text content for analysis.
    Returns an error message string, or None if valid.
    """
    if not text or not text.strip():
        return "Please provide text content to analyze."

    words = text.strip().split()
    if len(words) < MIN_TEXT_WORDS:
        return f"Text is too short ({len(words)} words). Please provide at least {MIN_TEXT_WORDS} words for meaningful analysis."

    return None


def validate_url_input(url: str) -> str | None:
    """
    Validate a URL or domain string.
    Returns an error message string, or None if valid.
    """
    if not url or not url.strip():
        return "Please provide a URL or domain to verify."

    cleaned = url.strip()
    if len(cleaned) < 4:
        return "URL appears too short to be valid."

    # Basic sanity check — must contain at least one dot
    if "." not in cleaned:
        return "Please enter a valid URL or domain name (e.g. example.com)."

    return None
