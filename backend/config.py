"""
RealityGuard AI — Configuration constants.
Centralizes thresholds, file limits, and model paths.
"""

import os
from dotenv import load_dotenv

load_dotenv()

# ── API Keys ─────────────────────────────────────────────────
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", os.getenv("google_API_KEY", ""))
GEMINI_MODEL = "gemini-2.5-flash"

# ── Verdict Thresholds ───────────────────────────────────────
FAKE_THRESHOLD = 0.65      # fake_probability > this → FAKE
REAL_THRESHOLD = 0.35      # fake_probability < this → REAL
UNCERTAINTY_CONFIDENCE = 65 # confidence < this → uncertainty_flag = true

# ── Confidence Bounds ────────────────────────────────────────
MIN_CONFIDENCE = 50
MAX_CONFIDENCE = 98        # Never 100 — no model is perfect

# ── Image Constraints ────────────────────────────────────────
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
IMAGE_INPUT_SIZE = (224, 224)
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
ALLOWED_IMAGE_MIMETYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}

# ── Text Constraints ────────────────────────────────────────
MIN_TEXT_WORDS = 10

# ── URL Checker ──────────────────────────────────────────────
SUSPICIOUS_TLDS = {
    ".xyz", ".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".buzz",
    ".club", ".work", ".click", ".link", ".info", ".online",
    ".site", ".icu", ".cam", ".rest", ".monster"
}

# ── Paths ────────────────────────────────────────────────────
BLOCKLIST_PATH = os.path.join(os.path.dirname(__file__), "data", "disinfo-domains.txt")
