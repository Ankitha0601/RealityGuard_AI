import { useState } from "react";
import { analyzeUrl } from "../api/realityguard";

export default function UrlScanner({ onResult }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit() {
    if (!url.trim()) {
      setError("Please enter a URL or domain to verify.");
      return;
    }
    if (!url.includes(".")) {
      setError("Please enter a valid URL or domain name (e.g. example.com).");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await analyzeUrl(url);
      const label = url.length > 50 ? url.substring(0, 50) + "…" : url;
      onResult({ ...result, _type: "url", _label: label, _timestamp: new Date().toISOString() });
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && url.trim()) handleSubmit();
  }

  return (
    <div className="scanner-panel animate-fade-in">
      <div className="scanner-header">
        <div className="scanner-icon" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#10b981" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="2" y1="12" x2="22" y2="12"/>
            <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
          </svg>
        </div>
        <div>
          <h2 className="scanner-title">Source Credibility Checker</h2>
          <p className="scanner-subtitle">Evaluate the trustworthiness of news websites and domains</p>
        </div>
      </div>

      {/* URL input */}
      <div className="url-input-wrap" style={{ marginBottom: 16 }}>
        <div className="url-prefix">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
          </svg>
        </div>
        <input
          className="input url-input"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(""); }}
          onKeyDown={handleKeyDown}
          placeholder="Enter a URL or domain (e.g. example.com)"
          id="url-input"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="error-box animate-fade-in" id="url-error">
          <span className="error-icon">⚠</span> {error}
        </div>
      )}

      {/* Submit */}
      <button
        className="btn btn-primary btn-full"
        disabled={!url.trim() || loading}
        onClick={handleSubmit}
        id="verify-url-btn"
      >
        {loading ? (
          <>
            <span className="spinner" /> Running analysis…
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            Verify Source
          </>
        )}
      </button>

      <style>{`
        .url-input-wrap {
          position: relative;
        }
        .url-prefix {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          z-index: 1;
          pointer-events: none;
        }
        .url-input {
          padding-left: 42px !important;
        }
      `}</style>
    </div>
  );
}
