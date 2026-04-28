const VERDICT_ICONS = { REAL: "✓", FAKE: "✕", UNCERTAIN: "?" };
const VERDICT_COLORS = { REAL: "var(--color-real)", FAKE: "var(--color-fake)", UNCERTAIN: "var(--color-uncertain)" };
const MODE_LABELS = { image: "Image", text: "Text", url: "URL" };

export default function HistoryLog({ history, onClear }) {
  if (!history.length) {
    return (
      <div className="history-empty animate-fade-in">
        <div style={{ fontSize: "2.5rem", marginBottom: 12, opacity: 0.3 }}>📋</div>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>No scans yet</p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.825rem", marginTop: 4 }}>
          Your scan history will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="history-panel animate-fade-in">
      <div className="history-header">
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Scan History</h2>
        <button className="btn btn-danger" style={{ padding: "8px 16px", fontSize: "0.8rem" }} onClick={onClear} id="clear-history-btn">
          Clear All
        </button>
      </div>
      <div className="history-list">
        {history.map((item, idx) => (
          <div key={idx} className="history-row" style={{ animationDelay: `${idx * 50}ms` }}>
            <div className="history-verdict" style={{ background: VERDICT_COLORS[item.verdict], color: "white" }}>
              {VERDICT_ICONS[item.verdict] || "?"}
            </div>
            <div className="history-info">
              <div className="history-label">{item._label || "Untitled"}</div>
              <div className="history-meta">
                <span className="history-badge">{MODE_LABELS[item._type] || item._type}</span>
                <span>{item.confidence}% confidence</span>
                <span>{new Date(item._timestamp).toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <style>{`
        .history-panel { padding: 28px; }
        .history-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .history-list { display: flex; flex-direction: column; gap: 8px; max-height: 60vh; overflow-y: auto; }
        .history-row {
          display: flex; align-items: center; gap: 14px; padding: 14px 16px;
          background: var(--bg-input); border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md); animation: fadeIn 0.3s var(--ease-out) both;
          transition: border-color var(--transition-fast);
        }
        .history-row:hover { border-color: var(--border-active); }
        .history-verdict {
          width: 32px; height: 32px; border-radius: 50%; display: flex;
          align-items: center; justify-content: center; font-weight: 700;
          font-size: 0.85rem; flex-shrink: 0;
        }
        .history-info { flex: 1; min-width: 0; }
        .history-label {
          font-size: 0.875rem; font-weight: 600; color: var(--text-primary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .history-meta {
          display: flex; gap: 10px; font-size: 0.75rem; color: var(--text-muted); margin-top: 3px;
        }
        .history-badge {
          padding: 1px 8px; background: var(--accent-indigo-dim); color: var(--accent-indigo);
          border-radius: 10px; font-weight: 600; font-size: 0.7rem; text-transform: uppercase;
        }
        .history-empty {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 80px 28px; text-align: center;
        }
      `}</style>
    </div>
  );
}
