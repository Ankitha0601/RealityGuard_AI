/**
* RealityGuard AI — API client
* Fetch wrappers for all backend endpoints.
* Handles BUG 1 (media type normalization), BUG 2 (JSON fence stripping),
* BUG 3 (error surfacing), BUG 4 (file size validation).
*/

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── BUG 1 Fix: Normalize media type ────────────────────────
function normalizeMediaType(file) {
  const raw = (file.type || "").toLowerCase();
  if (raw === "image/jpeg" || raw === "image/jpg" || /\.jpe?g$/i.test(file.name))
    return "image/jpeg";
  if (raw === "image/png" || /\.png$/i.test(file.name)) return "image/png";
  if (raw === "image/webp" || /\.webp$/i.test(file.name)) return "image/webp";
  if (raw === "image/gif" || /\.gif$/i.test(file.name)) return "image/gif";
  return "image/jpeg"; // safe default
}

// ── BUG 2 Fix: Strip markdown fences ───────────────────────
function parseJSON(raw) {
  try {
    return JSON.parse(raw.replace(/```json|```/g, "").trim());
  } catch {
    return null;
  }
}

// ── BUG 3 Fix: Surface API errors ──────────────────────────
async function handleResponse(res) {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Server error (${res.status}): ${text || "Unknown error"}`);
  }
  const data = await res.json();
  if (data.error) {
    throw new Error(data.error.message || "API error");
  }
  return data;
}

// ═══════════════════════════════════════════════════════════
// API Methods
// ═══════════════════════════════════════════════════════════

/**
 * Analyze an image for deepfake/manipulation indicators.
 * @param {File} file - Image file to analyze
 * @returns {Promise<Object>} Analysis result
 */
export async function analyzeImage(file) {
  // BUG 4 Fix: Validate file size before processing
  if (file.size > 5 * 1024 * 1024) {
    throw new Error(
      "Image must be under 5 MB. Please compress and try again."
    );
  }

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/analyze/image`, {
    method: "POST",
    body: formData,
  });

  return handleResponse(res);
}

/**
 * Analyze text content for misinformation signals.
 * @param {string} text - Text content to analyze
 * @returns {Promise<Object>} Analysis result
 */
export async function analyzeText(text) {
  const res = await fetch(`${API_BASE}/api/analyze/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  return handleResponse(res);
}

/**
 * Analyze a URL or domain for credibility signals.
* @param {string} url - URL or domain to verify
* @returns {Promise<Object>} Analysis result
*/
export async function analyzeUrl(url) {
  const res = await fetch(`${API_BASE}/api/analyze/url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  return handleResponse(res);
}

export { normalizeMediaType, parseJSON };
