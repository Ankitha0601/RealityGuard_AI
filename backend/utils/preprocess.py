"""
RealityGuard AI — Text preprocessing utilities.
"""

import re


def clean_text(text: str) -> str:
    """
    Clean and normalize text for analysis.
    Strips excessive whitespace, normalizes unicode, removes URLs.
    """
    # Normalize whitespace
    text = re.sub(r'\s+', ' ', text.strip())

    # Remove URLs (we analyze them separately)
    text = re.sub(r'https?://\S+', '', text)

    # Remove excessive punctuation runs (more than 3 of the same)
    text = re.sub(r'([!?.]){4,}', r'\1\1\1', text)

    return text.strip()


def count_words(text: str) -> int:
    """Count words in text."""
    return len(text.strip().split()) if text.strip() else 0


def count_chars(text: str) -> int:
    """Count characters in text."""
    return len(text)


def extract_text_features(text: str) -> dict:
    """
    Extract linguistic features for the LR fallback model.
    These features are appended to TF-IDF vectors.
    """
    words = text.split()
    word_count = len(words)

    if word_count == 0:
        return {
            "text_length_normalized": 0.0,
            "exclamation_count": 0,
            "caps_ratio": 0.0,
            "first_person_ratio": 0.0,
            "has_citation": False,
            "question_count": 0,
        }

    # First-person singular pronouns (LIWC deception cue)
    first_person = {"i", "me", "my", "mine", "myself"}
    fp_count = sum(1 for w in words if w.lower() in first_person)

    # ALL_CAPS words (at least 2 chars to avoid "I", "A")
    caps_count = sum(1 for w in words if w.isupper() and len(w) >= 2)

    # Citation / source mention
    citation_keywords = {"according", "source", "cited", "reported", "study", "research", "data", "evidence", "reuters", "ap"}
    has_citation = any(w.lower() in citation_keywords for w in words)

    return {
        "text_length_normalized": min(word_count / 500.0, 1.0),
        "exclamation_count": text.count("!"),
        "caps_ratio": caps_count / word_count,
        "first_person_ratio": fp_count / word_count,
        "has_citation": has_citation,
        "question_count": text.count("?"),
    }
