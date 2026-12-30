import { buildWhatsAppUrl } from "../utils/loanUtils";

function RemindersPanel({ reminders, reminderSearch, setReminderSearch, money, formatDate, markReminderSent }) {
  return (
    <details className="card collapsible-card" open>
      <summary className="collapsible-summary">Recordatorios de cobro</summary>

      <div className="collapsible-body">
        <div className="section-head stack-mobile">
          <div className="muted">Muestra cuotas vencidas o que vencen en los próximos 3 días.</div>
          <input
            placeholder="Buscar por cliente, documento o teléfono"
            value={reminderSearch}
            onChange={(e) => setReminderSearch(e.target.value)}
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID Cliente</th>
                <th>Préstamo</th>
                <th>Cliente</th>
                <th>Teléfono</th>
                <th>Cuota</th>
                <th>Vence</th>
                <th>Pendiente</th>
                <th>Recordatorio</th>
              </tr>
            </thead>

            <tbody>
              {reminders.length ? (
                reminders.map(({ loan, cuota }) => (
                  <tr key={cuota.id}>
                    <td>{loan.clienteId}</td>
                    <td>{loan.prestamoId}</td>
                    <td>{loan.cliente}</td>
                    <td>{loan.telefono || "-"}</td>
                    <td>{cuota.numero}</td>
                    <td>{formatDate(cuota.fechaVencimiento)}</td>
                    <td>{money(cuota.valorProgramado - cuota.valorPagado)}</td>
                    <td className="actions-cell">
                      {loan.telefono ? (
                        <a
                          className="btn-link"
                          href={buildWhatsAppUrl(loan, cuota)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => markReminderSent(loan.id, cuota.id)}
                        >
                          WhatsApp
                        </a>
                      ) : (
                        <span className="muted">Sin teléfono</span>
                      )}

                      <span className={cuota.recordatorioEnviado ? "status ok" : "status"}>
                        {cuota.recordatorioEnviado ? "Enviado" : "Pendiente"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">No hay recordatorios pendientes.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}

export default RemindersPanel;
