"""
RealityGuard AI — Text analysis detector.
Uses Gemini API in prototype mode for content authenticity detection.
Falls back to a basic heuristic analysis if API is unavailable.
"""

import json
import re
from google import genai
from google.genai import types

from backend.config import GEMINI_API_KEY, GEMINI_MODEL
from backend.utils.preprocess import clean_text, extract_text_features
from backend.utils.response_formatter import build_text_response

# ── Gemini system prompt (Section 9) ─────────────────────────
TEXT_SYSTEM_PROMPT = """You are RealityGuard AI, an advanced content authenticity detection system.
Analyze the text for misinformation signals, emotional manipulation, sourcing credibility, and linguistic deception patterns.
Respond ONLY with valid JSON — no markdown fences, no explanation before or after the JSON.
Use this exact structure (replace values with your analysis):
{"verdict":"REAL","confidence":80,"uncertainty_flag":false,"credibility_score":80,"bias_score":20,"manipulation_score":15,"reasoning":"Plain English analysis here.","signals":["finding 1","finding 2","finding 3"],"detected_tactics":[],"claim_checkability":"HIGH","recommendation":"One actionable sentence."}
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


def _heuristic_fallback(text: str) -> dict:
    """
    Basic heuristic analysis when Gemini API is unavailable.
    Uses linguistic features to make a rough assessment.
    """
    features = extract_text_features(text)

    # Simple scoring based on deception cues
    suspicion = 0
    signals = []

    if features["exclamation_count"] > 3:
        suspicion += 15
        signals.append("Excessive use of exclamation marks suggests emotional manipulation")

    if features["caps_ratio"] > 0.15:
        suspicion += 20
        signals.append("High proportion of ALL-CAPS words indicates sensationalist language")

    if features["first_person_ratio"] > 0.08:
        suspicion += 10
        signals.append("Elevated first-person pronoun usage — a known linguistic deception pattern")

    if not features["has_citation"]:
        suspicion += 15
        signals.append("No citations or source references detected")

    if features["question_count"] > 3:
        suspicion += 10
        signals.append("Multiple rhetorical questions used — common manipulation tactic")

    if features["text_length_normalized"] < 0.1:
        suspicion += 5
        signals.append("Very short text limits analysis confidence")

    # Determine verdict
    if suspicion > 40:
        verdict = "FAKE"
        confidence = min(98, 55 + suspicion // 3)
        credibility_score = max(0, 50 - suspicion)
    elif suspicion < 15:
        verdict = "REAL"
        confidence = min(98, 60 + (50 - suspicion))
        credibility_score = min(100, 70 + (30 - suspicion))
    else:
        verdict = "UNCERTAIN"
        confidence = 55
        credibility_score = 50

    if not signals:
        signals = ["No strong deception indicators detected", "Standard language patterns observed"]

    reasoning = (
        f"Heuristic analysis detected {len(signals)} signal(s). "
        f"Suspicion score: {suspicion}/100. "
        f"For more accurate results, ensure the API key is configured."
    )

    return build_text_response(
        verdict=verdict,
        confidence=confidence,
        credibility_score=credibility_score,
        bias_score=min(100, suspicion),
        manipulation_score=min(100, suspicion + 10),
        reasoning=reasoning,
        signals=signals,
        recommendation="Cross-reference claims with established fact-checking organizations.",
        claim_checkability="MEDIUM",
    )


def analyze_text(text: str) -> dict:
    """
    Analyze text content for misinformation signals.
    Uses Gemini API in prototype mode; falls back to heuristics if unavailable.
    """
    cleaned = clean_text(text)

    # If no API key, use heuristic fallback
    if not GEMINI_API_KEY:
        return _heuristic_fallback(cleaned)

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=f"Analyze this text for authenticity and misinformation:\n\n{cleaned}",
            config=types.GenerateContentConfig(
                system_instruction=TEXT_SYSTEM_PROMPT
            )
        )

        raw_response = response.text
        data = _parse_json_response(raw_response)

        if not data:
            return _heuristic_fallback(cleaned)

        return build_text_response(
            verdict=data.get("verdict", "UNCERTAIN"),
            confidence=data.get("confidence", 55),
            credibility_score=data.get("credibility_score", 50),
            bias_score=data.get("bias_score", 50),
            manipulation_score=data.get("manipulation_score", 50),
            reasoning=data.get("reasoning", "Analysis completed."),
            signals=data.get("signals", []),
            recommendation=data.get("recommendation", "Verify claims independently."),
            detected_tactics=data.get("detected_tactics"),
            claim_checkability=data.get("claim_checkability", "MEDIUM"),
        )

    except Exception as e:
        # Fall back to heuristics on any API error
        print(f"[TextDetector] Gemini API error: {e}")
        return _heuristic_fallback(cleaned)
