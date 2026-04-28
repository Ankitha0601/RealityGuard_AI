import { useState } from "react";
import { analyzeText } from "../api/realityguard";

export default function TextScanner({ onResult }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;

  async function handleSubmit() {
    if (!text.trim() || wordCount < 10) {
      setError("Please enter at least 10 words for meaningful analysis.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await analyzeText(text);
      const label = text.substring(0, 60) + (text.length > 60 ? "…" : "");
      onResult({ ...result, _type: "text", _label: label, _timestamp: new Date().toISOString() });
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="scanner-panel animate-fade-in">
      <div className="scanner-header">
        <div className="scanner-icon" style={{ background: "rgba(139, 92, 246, 0.15)", color: "#8b5cf6" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
        </div>
        <div>
          <h2 className="scanner-title">Content Authenticity Scanner</h2>
          <p className="scanner-subtitle">Detect misinformation, bias, and manipulation in text</p>
        </div>
      </div>

      {/* Text area */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <textarea
          className="input"
          value={text}
          onChange={(e) => { setText(e.target.value); setError(""); }}
          placeholder="Paste a news article, social media post, or any text you want to verify for authenticity…"
          rows={8}
          id="text-input"
          style={{ paddingBottom: 40 }}
        />
        <div className="text-counters">
          <span className={wordCount < 10 && text.length > 0 ? "counter-warn" : ""}>
            {wordCount} word{wordCount !== 1 ? "s" : ""}
          </span>
          <span className="counter-sep">·</span>
          <span>{charCount} char{charCount !== 1 ? "s" : ""}</span>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="error-box animate-fade-in" id="text-error">
          <span className="error-icon">⚠</span> {error}
        </div>
      )}

      {/* Submit */}
      <button
        className="btn btn-primary btn-full"
        disabled={!text.trim() || loading}
        onClick={handleSubmit}
        id="analyze-text-btn"
      >
        {loading ? (
          <>
            <span className="spinner" /> Running analysis…
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Analyze Content
          </>
        )}
      </button>

      <style>{`
        .text-counters {
          position: absolute;
          bottom: 10px;
          right: 14px;
          font-size: 0.75rem;
          color: var(--text-muted);
          display: flex;
          gap: 6px;
          pointer-events: none;
        }
        .counter-warn {
          color: var(--color-uncertain);
        }
        .counter-sep {
          opacity: 0.4;
        }
      `}</style>
    </div>
  );
}
