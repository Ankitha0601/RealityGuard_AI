"""
RealityGuard AI — Image analysis detector.
Uses Gemini API vision capabilities in prototype mode for deepfake/manipulation detection.
"""

import json
import re
import base64
from google import genai
from google.genai import types

from backend.config import GEMINI_API_KEY, GEMINI_MODEL
from backend.utils.validators import normalize_media_type
from backend.utils.response_formatter import build_image_response

# ── Gemini system prompt (Section 9) ─────────────────────────
IMAGE_SYSTEM_PROMPT = """You are RealityGuard AI, an advanced media authenticity detection system.
Analyze the image for signs of synthetic generation, digital manipulation, or deepfake techniques.
Focus on visual coherence, lighting consistency, edge artifacts, texture patterns, and geometric integrity.
Respond ONLY with valid JSON — no markdown fences, no explanation before or after the JSON.
Use this exact structure (replace values with your analysis):
{"verdict":"REAL","confidence":80,"uncertainty_flag":false,"authenticity_score":80,"manipulation_score":20,"consistency_score":85,"reasoning":"Plain English analysis here.","signals":["finding 1","finding 2","finding 3"],"recommendation":"One actionable sentence."}
verdict must be exactly REAL, FAKE, or UNCERTAIN.
confidence must be an integer between 50 and 98.
uncertainty_flag must be true when confidence is below 65, otherwise false."""


def _parse_json_response(raw: str) -> dict | None:
    """
    Parse JSON from Gemini response, stripping markdown fences if present.
    (BUG 2 fix)
    """
    try:
        cleaned = re.sub(r'```json\s*|```\s*', '', raw).strip()
        return json.loads(cleaned)
    except (json.JSONDecodeError, TypeError):
        return None


def analyze_image(image_bytes: bytes, filename: str, content_type: str | None = None) -> dict:
    """
    Analyze an image for deepfake/manipulation indicators.
    Uses Gemini API vision in prototype mode.
    """
    # Normalize the media type (BUG 1 fix — never pass raw content_type)
    media_type = normalize_media_type(filename, content_type)

    # Encode to base64
    image_b64 = base64.b64encode(image_bytes).decode("utf-8")

    if not GEMINI_API_KEY:
        return build_image_response(
            verdict="UNCERTAIN",
            confidence=50,
            authenticity_score=50,
            manipulation_score=50,
            consistency_score=50,
            reasoning="API key not configured. Unable to perform image analysis. Please set your GEMINI_API_KEY in the .env file.",
            signals=["Analysis unavailable — API key required"],
            recommendation="Configure your API key to enable image analysis.",
        )

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=media_type),
                "Analyze this image for signs of AI generation, deepfake manipulation, or digital tampering."
            ],
            config=types.GenerateContentConfig(
                system_instruction=IMAGE_SYSTEM_PROMPT
            )
        )

        raw_response = response.text
        data = _parse_json_response(raw_response)

        if not data:
            return build_image_response(
                verdict="UNCERTAIN",
                confidence=50,
                authenticity_score=50,
                manipulation_score=50,
                consistency_score=50,
                reasoning="Unable to parse the analysis response. The image may have unusual characteristics.",
                signals=["Analysis response could not be interpreted"],
                recommendation="Try uploading a different image or a clearer version.",
            )

        return build_image_response(
            verdict=data.get("verdict", "UNCERTAIN"),
            confidence=data.get("confidence", 55),
            authenticity_score=data.get("authenticity_score", 50),
            manipulation_score=data.get("manipulation_score", 50),
            consistency_score=data.get("consistency_score", 50),
            reasoning=data.get("reasoning", "Analysis completed."),
            signals=data.get("signals", []),
            recommendation=data.get("recommendation", "Verify with additional sources."),
        )

    except Exception as e:
        print(f"[ImageDetector] Gemini API error: {e}")
        return build_image_response(
            verdict="UNCERTAIN",
            confidence=50,
            authenticity_score=50,
            manipulation_score=50,
            consistency_score=50,
            reasoning=f"Analysis could not be completed due to a service error. Please try again.",
            signals=["Service temporarily unavailable"],
            recommendation="Please try again in a moment. If the issue persists, try a different image.",
        )
