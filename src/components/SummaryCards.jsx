function SummaryCards({ summary, money }) {
  return (
    <section className="summary-grid summary-grid-6">
      <div className="card summary-card">
        <span>Clientes</span>
        <strong>{summary.clientes}</strong>
      </div>

      <div className="card summary-card">
        <span>Total prestado</span>
        <strong>{money(summary.totalPrestado)}</strong>
      </div>

      <div className="card summary-card">
        <span>Total cobrado</span>
        <strong>{money(summary.totalCobrado)}</strong>
      </div>

      <div className="card summary-card">
        <span>Interés esperado</span>
        <strong>{money(summary.totalInteres)}</strong>
      </div>

      <div className="card summary-card">
        <span>Préstamos en mora</span>
        <strong>{summary.enMora}</strong>
      </div>

      <div className="card summary-card">
        <span>Recordatorios</span>
        <strong>{summary.recordatorios}</strong>
      </div>
    </section>
  );
}

export default SummaryCards;
