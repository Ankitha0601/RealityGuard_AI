import { useEffect, useRef } from "react";

export default function ScoreBar({ label, value, color, delay = 0 }) {
  const fillRef = useRef(null);
  const numRef = useRef(null);

  useEffect(() => {
    const fill = fillRef.current;
    const num = numRef.current;
    if (!fill || !num) return;
    fill.style.transition = "none";
    fill.style.width = "0%";
    const t = setTimeout(() => {
      fill.style.transition = "width 0.8s cubic-bezier(0.16,1,0.3,1)";
      fill.style.width = `${Math.min(100, Math.max(0, value))}%`;
    }, delay);
    let startTime = performance.now() + delay;
    const end = Math.min(100, Math.max(0, value));
    function animate(now) {
      const elapsed = now - startTime;
      if (elapsed < 0) { requestAnimationFrame(animate); return; }
      const p = Math.min(elapsed / 800, 1);
      num.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
    return () => clearTimeout(t);
  }, [value, delay]);

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "baseline", marginBottom: 6 }}>
        <span style={{ flex: 1, fontSize: "0.825rem", color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
        <span ref={numRef} style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}>0</span>
        <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginLeft: 2 }}>/100</span>
      </div>
      <div style={{ height: 6, background: "rgba(100,116,139,0.15)", borderRadius: 3, overflow: "hidden" }}>
        <div ref={fillRef} style={{ height: "100%", borderRadius: 3, width: "0%", background: color || "var(--gradient-accent)" }} />
      </div>
    </div>
  );
}
