"""
RealityGuard AI — URL credibility checker.
Heuristic scoring — no paid external API required.
"""

import re
import os
from urllib.parse import urlparse

from backend.config import SUSPICIOUS_TLDS, BLOCKLIST_PATH
from backend.utils.response_formatter import build_url_response


def _load_blocklist() -> set[str]:
    """Load the local disinformation domains blocklist."""
    if not os.path.exists(BLOCKLIST_PATH):
        return set()
    with open(BLOCKLIST_PATH, "r") as f:
        return {line.strip().lower() for line in f if line.strip() and not line.startswith("#")}


_BLOCKLIST = _load_blocklist()

# Common legitimate domain patterns for spoofing detection
_LEGIT_BRANDS = [
    "cnn", "bbc", "nytimes", "reuters", "apnews", "foxnews",
    "washingtonpost", "theguardian", "nbcnews", "abcnews",
    "huffpost", "usatoday", "wsj", "bloomberg", "politico",
    "npr", "pbs", "cbsnews", "msnbc", "aljazeera",
]


def _parse_url(raw_url: str) -> tuple[str, str, str]:
    """Parse a URL or bare domain, returning (scheme, domain, full_url)."""
    url = raw_url.strip()
    if not url.startswith(("http://", "https://")):
        url = "https://" + url

    parsed = urlparse(url)
    domain = parsed.netloc.lower() or parsed.path.split("/")[0].lower()

    # Strip www prefix
    if domain.startswith("www."):
        domain = domain[4:]

    return parsed.scheme, domain, url


def _check_suspicious_tld(domain: str) -> tuple[int, str | None]:
    """Check for suspicious TLDs. Risk: +20"""
    for tld in SUSPICIOUS_TLDS:
        if domain.endswith(tld):
            return 20, f"Uses suspicious top-level domain '{tld}'"
    return 0, None


def _check_https(scheme: str) -> tuple[int, str | None]:
    """Check for missing HTTPS. Risk: +15"""
    if scheme == "http":
        return 15, "Site does not use HTTPS encryption"
    return 0, None


def _check_domain_spoofing(domain: str) -> tuple[int, str | None]:
    """
    Detect domain spoofing patterns like 'cnn.com.updates.net'.
    Risk: +20
    """
    parts = domain.split(".")
    if len(parts) >= 3:
        # Check if a well-known brand appears as a subdomain (not the actual domain)
        registered_domain = ".".join(parts[-2:])
        subdomains = ".".join(parts[:-2])
        for brand in _LEGIT_BRANDS:
            if brand in subdomains and brand not in registered_domain:
                return 20, f"Domain appears to impersonate '{brand}' through subdomain spoofing"
    return 0, None


def _check_numeric_subdomain(domain: str) -> tuple[int, str | None]:
    """Check for numeric subdomains (e.g. 192.168.1.1.example.com). Risk: +10"""
    parts = domain.split(".")
    if len(parts) >= 3:
        for part in parts[:-2]:
            if part.isdigit():
                return 10, "Contains numeric subdomain segments"
    return 0, None


def _check_excessive_hyphens(domain: str) -> tuple[int, str | None]:
    """Check for excessive hyphens (≥ 3). Risk: +10"""
    hyphen_count = domain.count("-")
    if hyphen_count >= 3:
        return 10, f"Domain contains {hyphen_count} hyphens — often used in spoofed domains"
    return 0, None


def _check_url_length(full_url: str) -> tuple[int, str | None]:
    """Check for excessively long URLs (> 120 chars). Risk: +10"""
    if len(full_url) > 120:
        return 10, f"URL is unusually long ({len(full_url)} characters)"
    return 0, None


def _check_blocklist(domain: str) -> tuple[int, str | None]:
    """Check against local disinformation domains blocklist. Risk: +20"""
    if domain in _BLOCKLIST:
        return 20, "Domain is on known disinformation sources list"

    # Also check if any blocklist entry is a substring
    for blocked in _BLOCKLIST:
        if blocked in domain or domain in blocked:
            return 20, "Domain matches a known disinformation pattern"
    return 0, None


def _check_brand_in_domain(domain: str) -> tuple[int, str | None]:
    """
    Detect brand names embedded in base domain with suspicious TLD.
    Catches 'cnn-breaking.xyz', 'bbc-news-live.tk', etc.
    Risk: +20
    """
    parts = domain.split(".")
    base = parts[0].lower()
    tld = "." + parts[-1] if len(parts) >= 2 else ""

    for brand in _LEGIT_BRANDS:
        if brand in base and tld in SUSPICIOUS_TLDS:
            return 20, f"Domain name contains '{brand}' with a suspicious TLD — possible impersonation"
        if brand in base and base != brand:
            # Brand embedded with extra text even on normal TLD
            return 10, f"Domain name contains '{brand}' combined with other text"
    return 0, None


def _check_new_domain_pattern(domain: str) -> tuple[int, str | None]:
    """
    Detect patterns common in newly-registered throwaway domains.
    Risk: +15
    """
    # Very long random-looking domain names
    base = domain.split(".")[0]
    if len(base) > 20:
        return 15, "Domain name is unusually long — common in auto-generated domains"

    # Mix of numbers and letters that look random
    if len(base) > 8 and sum(c.isdigit() for c in base) > len(base) * 0.3:
        return 15, "Domain contains a suspicious mix of numbers and letters"

    return 0, None


def analyze_url(url: str) -> dict:
    """
    Analyze a URL for credibility signals using heuristic scoring.
    Returns a standardized response dict.
    """
    scheme, domain, full_url = _parse_url(url)

    checks = [
        _check_suspicious_tld(domain),
        _check_https(scheme),
        _check_domain_spoofing(domain),
        _check_brand_in_domain(domain),
        _check_numeric_subdomain(domain),
        _check_excessive_hyphens(domain),
        _check_url_length(full_url),
        _check_blocklist(domain),
        _check_new_domain_pattern(domain),
    ]

    risk_score = 0
    signals = []
    red_flags = []

    for score, signal in checks:
        risk_score += score
        if signal:
            signals.append(signal)
            if score >= 15:
                red_flags.append(signal)

    # Clamp risk score
    risk_score = min(100, risk_score)
    trust_score = 100 - risk_score

    # Determine verdict
    if risk_score > 60:
        verdict = "FAKE"
        confidence = min(98, 60 + risk_score // 3)
    elif risk_score < 30:
        verdict = "REAL"
        confidence = min(98, 60 + (100 - risk_score) // 3)
    else:
        verdict = "UNCERTAIN"
        confidence = 55

    # If no signals found, add a neutral one
    if not signals:
        signals = [
            "No suspicious domain patterns detected",
            "Standard domain structure observed",
            "No blocklist matches found",
        ]

    # Build reasoning
    if verdict == "FAKE":
        reasoning = (
            f"The domain '{domain}' exhibits multiple credibility concerns. "
            f"It scored {risk_score}/100 on our risk assessment, with {len(red_flags)} significant red flag(s) detected. "
            f"Exercise caution when consuming content from this source."
        )
        recommendation = "Cross-reference any claims from this source with established news outlets before sharing."
    elif verdict == "REAL":
        reasoning = (
            f"The domain '{domain}' shows no significant credibility concerns. "
            f"It scored {trust_score}/100 on our trust assessment with standard domain characteristics. "
            f"No known risk patterns were detected."
        )
        recommendation = "While no red flags were found, always verify individual claims regardless of source reputation."
    else:
        reasoning = (
            f"The domain '{domain}' shows some mixed signals that prevent a definitive assessment. "
            f"It scored {risk_score}/100 on our risk assessment. "
            f"Manual verification is recommended."
        )
        recommendation = "Look up this domain's reputation on independent fact-checking sites before trusting its content."

    return build_url_response(
        verdict=verdict,
        confidence=confidence,
        trust_score=trust_score,
        risk_score=risk_score,
        reasoning=reasoning,
        signals=signals,
        recommendation=recommendation,
        red_flags=red_flags if red_flags else None,
    )
