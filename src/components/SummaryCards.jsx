import { useState } from "react";

const metrics = [
  ["clientes", "Clientes", "◎", false],
  ["totalPrestado", "Total prestado", "$", true],
  ["totalCobrado", "Total cobrado", "↗", true],
  ["totalInteres", "Interés esperado", "%", true],
  ["enMora", "Préstamos en mora", "!", false],
  ["recordatorios", "Recordatorios", "◷", false],
];
const storageKey = "control-prestamos-summary-hidden-v1";
function Eye({ hidden }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>{hidden && <path d="M3 3l18 18"/>}</svg>;
}
function SummaryCards({ summary, money }) {
  const [hidden, setHidden] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(saved) ? saved.filter(key => metrics.some(m => m[0] === key)) : [];
    } catch { return []; }
  });
  function update(next) {
    setHidden(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* visual preference remains in memory */ }
  }
  return (
    <section aria-label="Visibilidad del resumen financiero">
      <div className="metric-privacy-toolbar">
        <span>Privacidad de indicadores</span>
        <button type="button" onClick={() => update(metrics.map(m => m[0]))}><Eye hidden /> Ocultar todo</button>
        <button type="button" onClick={() => update([])}><Eye /> Mostrar todo</button>
      </div>
      <div className="summary-grid summary-grid-6">
        {metrics.map(([key, label, icon, currency]) => {
          const concealed = hidden.includes(key);
          return <div className="card summary-card" key={key}>
            <div className="metric-card-top">
              <div className="metric-icon" aria-hidden="true">{icon}</div>
              <button type="button" className="metric-eye" aria-label={`${concealed ? "Mostrar" : "Ocultar"} ${label}`} title={`${concealed ? "Mostrar" : "Ocultar"} ${label}`} onClick={() => update(concealed ? hidden.filter(k => k !== key) : [...hidden, key])}><Eye hidden={concealed} /></button>
            </div>
            <span>{label}</span>
            <strong>{concealed ? <span className="metric-mask" aria-label="Valor oculto">{currency ? "$ ••••••" : "••••"}</span> : currency ? money(summary[key]) : summary[key]}</strong>
          </div>;
        })}
      </div>
    </section>
  );
}
export default SummaryCards;
