"""
RealityGuard AI — Standardized API response builder.
Ensures all responses match the schemas in Section 4.
"""

from backend.config import UNCERTAINTY_CONFIDENCE, MIN_CONFIDENCE, MAX_CONFIDENCE


def clamp_confidence(value: int) -> int:
    """Clamp confidence to valid range [50, 98]."""
    return max(MIN_CONFIDENCE, min(MAX_CONFIDENCE, int(value)))


def build_image_response(
    verdict: str,
    confidence: int,
    authenticity_score: int,
    manipulation_score: int,
    consistency_score: int,
    reasoning: str,
    signals: list[str],
    recommendation: str,
    heatmap_base64: str | None = None,
) -> dict:
    """Build standardized image analysis response."""
    confidence = clamp_confidence(confidence)
    return {
        "verdict": verdict,
        "confidence": confidence,
        "uncertainty_flag": confidence < UNCERTAINTY_CONFIDENCE,
        "authenticity_score": max(0, min(100, int(authenticity_score))),
        "manipulation_score": max(0, min(100, int(manipulation_score))),
        "consistency_score": max(0, min(100, int(consistency_score))),
        "reasoning": reasoning,
        "signals": signals or [],
        "recommendation": recommendation,
        "heatmap_base64": heatmap_base64,
    }


def build_text_response(
    verdict: str,
    confidence: int,
    credibility_score: int,
    bias_score: int,
    manipulation_score: int,
    reasoning: str,
    signals: list[str],
    recommendation: str,
    detected_tactics: list[str] | None = None,
    claim_checkability: str = "MEDIUM",
) -> dict:
    """Build standardized text analysis response."""
    confidence = clamp_confidence(confidence)
    result = {
        "verdict": verdict,
        "confidence": confidence,
        "uncertainty_flag": confidence < UNCERTAINTY_CONFIDENCE,
        "credibility_score": max(0, min(100, int(credibility_score))),
        "bias_score": max(0, min(100, int(bias_score))),
        "manipulation_score": max(0, min(100, int(manipulation_score))),
        "reasoning": reasoning,
        "signals": signals or [],
        "recommendation": recommendation,
        "claim_checkability": claim_checkability,
    }
    if detected_tactics:
        result["detected_tactics"] = detected_tactics
    return result


def build_url_response(
    verdict: str,
    confidence: int,
    trust_score: int,
    risk_score: int,
    reasoning: str,
    signals: list[str],
    recommendation: str,
    red_flags: list[str] | None = None,
) -> dict:
    """Build standardized URL analysis response."""
    confidence = clamp_confidence(confidence)
    result = {
        "verdict": verdict,
        "confidence": confidence,
        "uncertainty_flag": confidence < UNCERTAINTY_CONFIDENCE,
        "trust_score": max(0, min(100, int(trust_score))),
        "risk_score": max(0, min(100, int(risk_score))),
        "reasoning": reasoning,
        "signals": signals or [],
        "recommendation": recommendation,
    }
    if red_flags:
        result["red_flags"] = red_flags
    return result


def build_error_response(error_message: str) -> dict:
    """Build a standardized error response."""
    return {"error": {"message": error_message}}
