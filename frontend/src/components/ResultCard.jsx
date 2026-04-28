import ScoreBar from "./ScoreBar";

const VERDICT_CONFIG = {
  REAL: { label: "Appears Authentic", icon: "✓", color: "var(--color-real)", bg: "var(--color-real-dim)" },
  FAKE: { label: "Likely Inauthentic", icon: "✕", color: "var(--color-fake)", bg: "var(--color-fake-dim)" },
  UNCERTAIN: { label: "Inconclusive", icon: "?", color: "var(--color-uncertain)", bg: "var(--color-uncertain-dim)" },
};

function getScoreBars(result) {
  const type = result._type;
  if (type === "image") return [
    { label: "Authenticity", value: result.authenticity_score, color: "var(--color-real)" },
    { label: "Manipulation Risk", value: result.manipulation_score, color: "var(--color-fake)" },
    { label: "Visual Consistency", value: result.consistency_score, color: "var(--accent-indigo)" },
  ];
  if (type === "text") return [
    { label: "Credibility", value: result.credibility_score, color: "var(--color-real)" },
    { label: "Bias Level", value: result.bias_score, color: "var(--color-uncertain)" },
    { label: "Manipulation Risk", value: result.manipulation_score, color: "var(--color-fake)" },
  ];
  return [
    { label: "Trust Level", value: result.trust_score, color: "var(--color-real)" },
    { label: "Risk Level", value: result.risk_score, color: "var(--color-fake)" },
  ];
}

export default function ResultCard({ result, onReset }) {
  const v = VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG.UNCERTAIN;
  const bars = getScoreBars(result);

  return (
    <div className="result-card animate-slide-up">
      {/* Verdict header */}
      <div className="verdict-header" style={{ background: v.bg }}>
        <div className="verdict-icon" style={{ background: v.color }}>{v.icon}</div>
        <div className="verdict-info">
          <div className="verdict-label" style={{ color: v.color }}>{v.label}</div>
          <div className="verdict-confidence">
            {result.confidence}% confidence
            {result.uncertainty_flag && <span className="verify-badge">· Verify manually</span>}
          </div>
        </div>
      </div>

      {/* Score bars */}
      <div className="result-section">
        <h3 className="section-title">Scores</h3>
        {bars.map((b, i) => (
          <ScoreBar key={b.label} label={b.label} value={b.value} color={b.color} delay={i * 150} />
        ))}
      </div>

      {/* Analysis */}
      <div className="result-section">
        <h3 className="section-title">Analysis</h3>
        <p className="reasoning-text">{result.reasoning}</p>
      </div>

      {/* Signals */}
      {result.signals?.length > 0 && (
        <div className="result-section">
          <h3 className="section-title">Findings</h3>
          <div className="pill-list">
            {result.signals.map((s, i) => <span key={i} className="pill">{s}</span>)}
          </div>
        </div>
      )}

      {/* Detected tactics (text only) */}
      {result.detected_tactics?.length > 0 && (
        <div className="result-section">
          <h3 className="section-title">Manipulation Tactics</h3>
          <div className="pill-list">
            {result.detected_tactics.map((t, i) => <span key={i} className="pill pill-warn">{t}</span>)}
          </div>
        </div>
      )}

      {/* Red flags (URL only) */}
      {result.red_flags?.length > 0 && (
        <div className="result-section">
          <h3 className="section-title">Red Flags</h3>
          <div className="pill-list">
            {result.red_flags.map((f, i) => <span key={i} className="pill pill-danger">{f}</span>)}
          </div>
        </div>
      )}

      {/* Claim checkability (text only) */}
      {result.claim_checkability && result._type === "text" && (
        <div className="result-section">
          <h3 className="section-title">Fact-Check Difficulty</h3>
          <span className={`checkability-badge checkability-${result.claim_checkability.toLowerCase()}`}>
            {result.claim_checkability}
          </span>
        </div>
      )}

      {/* Recommendation */}
      <div className="recommendation-box">
        <div className="rec-icon">💡</div>
        <p className="rec-text">{result.recommendation}</p>
      </div>

      {/* Reset */}
      <button className="btn btn-ghost btn-full" onClick={onReset} id="new-scan-btn" style={{ marginTop: 8 }}>
        Start New Scan
      </button>

      <style>{`
        .result-card { padding: 0; overflow: hidden; }
        .verdict-header {
          display: flex; align-items: center; gap: 16px;
          padding: 24px 28px; border-bottom: 1px solid var(--border-subtle);
        }
        .verdict-icon {
          width: 48px; height: 48px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem; font-weight: 700; color: white; flex-shrink: 0;
        }
        .verdict-label { font-size: 1.2rem; font-weight: 700; margin-bottom: 2px; }
        .verdict-confidence { font-size: 0.85rem; color: var(--text-secondary); }
        .verify-badge {
          color: var(--color-uncertain); font-weight: 600; margin-left: 6px;
        }
        .result-section { padding: 20px 28px 0; }
        .section-title {
          font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.05em; color: var(--text-muted); margin-bottom: 12px;
        }
        .reasoning-text { font-size: 0.9rem; color: var(--text-secondary); line-height: 1.7; }
        .pill-list { display: flex; flex-wrap: wrap; gap: 8px; }
        .pill {
          padding: 6px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 500;
          background: var(--accent-indigo-dim); color: var(--text-accent);
          border: 1px solid rgba(99,102,241,0.15);
        }
        .pill-warn {
          background: var(--color-uncertain-dim); color: var(--color-uncertain);
          border-color: rgba(245,158,11,0.2);
        }
        .pill-danger {
          background: var(--color-fake-dim); color: #fca5a5;
          border-color: rgba(239,68,68,0.2);
        }
        .checkability-badge {
          padding: 4px 14px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;
          display: inline-block;
        }
        .checkability-high { background: var(--color-real-dim); color: var(--color-real); }
        .checkability-medium { background: var(--color-uncertain-dim); color: var(--color-uncertain); }
        .checkability-low { background: var(--color-fake-dim); color: #fca5a5; }
        .recommendation-box {
          margin: 20px 28px; padding: 16px 20px; border-radius: var(--radius-md);
          background: var(--accent-indigo-dim); border: 1px solid rgba(99,102,241,0.15);
          display: flex; align-items: flex-start; gap: 12px;
        }
        .rec-icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }
        .rec-text { font-size: 0.875rem; color: var(--text-accent); line-height: 1.6; }
        .btn-full { width: calc(100% - 56px); margin: 0 28px 24px; }
      `}</style>
    </div>
  );
}
