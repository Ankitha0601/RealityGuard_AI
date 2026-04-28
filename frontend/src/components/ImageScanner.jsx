import { useState, useRef } from "react";
import { analyzeImage } from "../api/realityguard";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const ACCEPTED_EXT = [".jpg", ".jpeg", ".png", ".webp"];
const MAX_SIZE = 5 * 1024 * 1024;

export default function ImageScanner({ onResult, hasResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  function validateFile(f) {
    const ext = f.name.substring(f.name.lastIndexOf(".")).toLowerCase();
    if (!ACCEPTED_EXT.includes(ext)) {
      return "Unsupported file type. Please upload JPG, PNG, or WEBP images.";
    }
    if (f.size > MAX_SIZE) {
      return `Image is ${(f.size / 1024 / 1024).toFixed(1)} MB — maximum is 5 MB. Please compress and try again.`;
    }
    return null;
  }

  function handleFile(f) {
    setError("");
    const err = validateFile(f);
    if (err) {
      setError(err);
      return;
    }
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }

  function handleDragOver(e) {
    e.preventDefault();
    setDragActive(true);
  }

  function handleDragLeave() {
    setDragActive(false);
  }

  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const result = await analyzeImage(file);
      onResult({ ...result, _type: "image", _label: file.name, _timestamp: new Date().toISOString() });
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="scanner-panel animate-fade-in">
      <div className="scanner-header">
        <div className="scanner-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
        </div>
        <div>
          <h2 className="scanner-title">Image Authenticity Scanner</h2>
          <p className="scanner-subtitle">Detect AI-generated images, deepfakes, and digital manipulation</p>
        </div>
      </div>

      {/* Drop zone */}
      <div
        className={`drop-zone ${dragActive ? "drop-zone-active" : ""} ${preview ? "drop-zone-has-file" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !preview && !hasResult && inputRef.current?.click()}
        id="image-drop-zone"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          style={{ display: "none" }}
          id="image-file-input"
        />

        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Selected" className="preview-image" />
            <div className="file-info">
              <span className="file-check">✓</span>
              <span className="file-name">{file.name}</span>
              <span className="file-size">({(file.size / 1024).toFixed(0)} KB)</span>
              {!hasResult && (
                <button className="btn-remove" onClick={(e) => { e.stopPropagation(); reset(); }}>✕</button>
              )}
            </div>
          </div>
        ) : (
          <div className="drop-content">
            <div className="drop-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <p className="drop-text">Drag & drop an image here</p>
            <p className="drop-subtext">or click to browse</p>
            <p className="drop-formats">JPG, PNG, WEBP — Max 5 MB</p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="error-box animate-fade-in" id="image-error">
          <span className="error-icon">⚠</span> {error}
        </div>
      )}

      {/* Submit */}
      {!hasResult && (
        <button
          className="btn btn-primary btn-full"
          disabled={!file || loading}
          onClick={handleSubmit}
          id="analyze-image-btn"
        >
          {loading ? (
            <>
              <span className="spinner" /> Running analysis…
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              Analyze Image
            </>
          )}
        </button>
      )}

      <style>{`
        .scanner-panel {
          padding: 28px;
        }
        .scanner-header {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 24px;
        }
        .scanner-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          background: var(--accent-indigo-dim);
          color: var(--accent-indigo);
          flex-shrink: 0;
        }
        .scanner-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        .scanner-subtitle {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }
        .drop-zone {
          border: 2px dashed var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 40px 24px;
          text-align: center;
          cursor: pointer;
          transition: all var(--transition-normal);
          margin-bottom: 16px;
        }
        .drop-zone:hover,
        .drop-zone-active {
          border-color: var(--accent-indigo);
          background: var(--accent-indigo-dim);
        }
        .drop-zone-has-file {
          cursor: default;
          border-style: solid;
          border-color: var(--border-active);
          padding: 16px;
        }
        .drop-icon {
          color: var(--text-muted);
          margin-bottom: 12px;
        }
        .drop-text {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 4px;
        }
        .drop-subtext {
          font-size: 0.85rem;
          color: var(--text-muted);
          margin-bottom: 12px;
        }
        .drop-formats {
          font-size: 0.75rem;
          color: var(--text-muted);
          padding: 4px 12px;
          background: rgba(100, 116, 139, 0.1);
          border-radius: 20px;
          display: inline-block;
        }
        .preview-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .preview-image {
          max-height: 240px;
          max-width: 100%;
          border-radius: var(--radius-md);
          object-fit: contain;
        }
        .file-info {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .file-check {
          color: var(--color-real);
          font-weight: bold;
        }
        .file-name {
          color: var(--text-primary);
          font-weight: 500;
        }
        .btn-remove {
          background: rgba(239, 68, 68, 0.15);
          border: none;
          color: #ef4444;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background var(--transition-fast);
        }
        .btn-remove:hover {
          background: rgba(239, 68, 68, 0.3);
        }
        .error-box {
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid var(--border-error);
          border-radius: var(--radius-md);
          padding: 12px 16px;
          color: #fca5a5;
          font-size: 0.875rem;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .error-icon {
          color: #ef4444;
          flex-shrink: 0;
        }
        .btn-full {
          width: 100%;
          padding: 14px 24px;
          font-size: 1rem;
        }
        .spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
      `}</style>
    </div>
  );
}
