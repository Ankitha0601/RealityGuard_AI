import { useState } from "react";
import ImageScanner from "./components/ImageScanner";
import TextScanner from "./components/TextScanner";
import UrlScanner from "./components/UrlScanner";
import ResultCard from "./components/ResultCard";
import HistoryLog from "./components/HistoryLog";
import "./index.css";

const TABS = [
  { id: "image", label: "Image", icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
    </svg>
  )},
  { id: "text", label: "Text", icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  )},
  { id: "url", label: "URL", icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
    </svg>
  )},
  { id: "history", label: "History", icon: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  )},
];

export default function App() {
  const [activeTab, setActiveTab] = useState("image");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [scanKey, setScanKey] = useState(0);

  function handleResult(r) {
    setResult(r);
    setHistory((prev) => [r, ...prev]);
  }

  function handleReset() {
    setResult(null);
    setScanKey((prev) => prev + 1);
  }

  function renderScanner() {
    if (activeTab === "history") return null;
    const scanners = {
      image: <ImageScanner onResult={handleResult} hasResult={!!result} />,
      text: <TextScanner onResult={handleResult} hasResult={!!result} />,
      url: <UrlScanner onResult={handleResult} hasResult={!!result} />,
    };
    return scanners[activeTab] || null;
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="logo-group">
          <div className="logo-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1"/>
                  <stop offset="100%" stopColor="#8b5cf6"/>
                </linearGradient>
              </defs>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <h1 className="app-title">RealityGuard <span className="title-ai">AI</span></h1>
            <p className="app-tagline">Media Authenticity Detection</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav className="tab-nav" id="main-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? "tab-active" : ""}`}
            onClick={() => { setActiveTab(tab.id); setResult(null); }}
            id={`tab-${tab.id}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.id === "history" && history.length > 0 && (
              <span className="tab-badge">{history.length}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="app-main">
        {activeTab === "history" ? (
          <div className="card-elevated" style={{ maxWidth: 700, margin: "0 auto" }}>
            <HistoryLog history={history} onClear={() => setHistory([])} />
          </div>
        ) : (
          <div className={result ? "two-column" : ""}>
            <div key={scanKey} className="card-elevated" style={!result ? { maxWidth: 700, margin: "0 auto" } : {}}>
              {renderScanner()}
            </div>
            {result && (
              <div className="card-elevated">
                <ResultCard result={result} onReset={handleReset} />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>Results are AI-generated estimates — always verify critical information independently.</p>
      </footer>

      <style>{`
        .app-header {
          padding: 32px 0 24px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .logo-group { display: flex; align-items: center; gap: 14px; }
        .logo-icon {
          width: 48px; height: 48px; display: flex; align-items: center; justify-content: center;
          background: var(--accent-indigo-dim); border-radius: var(--radius-md);
        }
        .app-title {
          font-size: 1.5rem; font-weight: 800; letter-spacing: -0.02em;
          background: var(--gradient-accent); -webkit-background-clip: text;
          -webkit-text-fill-color: transparent; background-clip: text;
        }
        .title-ai {
          font-weight: 400; opacity: 0.7;
        }
        .app-tagline { font-size: 0.8rem; color: var(--text-muted); margin-top: 2px; }
        .tab-nav {
          display: flex; gap: 4px; padding: 4px; background: var(--bg-card);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
          margin-bottom: 28px; overflow-x: auto;
        }
        .tab-btn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
          padding: 12px 20px; background: transparent; border: none;
          border-radius: var(--radius-md); color: var(--text-muted);
          font-size: 0.875rem; font-weight: 600; cursor: pointer;
          transition: all var(--transition-fast); white-space: nowrap;
        }
        .tab-btn:hover { color: var(--text-secondary); background: rgba(99,102,241,0.05); }
        .tab-active {
          background: var(--gradient-accent) !important; color: white !important;
          box-shadow: 0 2px 12px rgba(99,102,241,0.3);
        }
        .tab-badge {
          min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px;
          background: rgba(255,255,255,0.2); font-size: 0.7rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
        }
        .app-main { min-height: 400px; padding-bottom: 40px; }
        .app-footer {
          text-align: center; padding: 24px 0; border-top: 1px solid var(--border-subtle);
          margin-top: 40px;
        }
        .app-footer p { font-size: 0.75rem; color: var(--text-muted); }
        @media (max-width: 640px) {
          .tab-btn span { display: none; }
          .tab-btn { padding: 12px 16px; }
          .app-title { font-size: 1.2rem; }
        }
      `}</style>
    </div>
  );
}
