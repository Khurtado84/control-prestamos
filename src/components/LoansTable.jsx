function LoansTable({
  filteredLoans,
  loanSearch,
  setLoanSearch,
  loanStatusFilter,
  setLoanStatusFilter,
  money,
  formatDate,
  frecuencias,
  statusClass,
  setSelectedLoanId,
  setSelectedClientDocumento,
  setActiveTab,
  deleteLoan,
}) {
  return (
    <details className="card collapsible-card" open>
      <summary className="collapsible-summary">Préstamos registrados</summary>

      <div className="collapsible-body">
        <div className="section-head stack-mobile">
          <h2 style={{ margin: 0 }}>Cartera</h2>

          <div className="report-actions">
            <input
              placeholder="Buscar por préstamo, cliente, documento o teléfono"
              value={loanSearch}
              onChange={(e) => setLoanSearch(e.target.value)}
            />

            <select value={loanStatusFilter} onChange={(e) => setLoanStatusFilter(e.target.value)}>
              <option value="todos">Todos</option>
              <option value="Activo">Activo</option>
              <option value="En mora">En mora</option>
              <option value="Finalizado">Pagado</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Préstamo</th>
                <th>ID Cliente</th>
                <th>Cliente</th>
                <th>Fecha inicio</th>
                <th>Capital</th>
                <th>Total pagar</th>
                <th>Saldo</th>
                <th>Frecuencia</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filteredLoans.length ? (
                filteredLoans.map((loan) => (
                  <tr key={loan.id}>
                    <td>{loan.prestamoId}</td>
                    <td>{loan.clienteId}</td>
                    <td>{loan.cliente}</td>
                    <td>{formatDate(loan.fechaInicio)}</td>
                    <td>{money(loan.capital)}</td>
                    <td>{money(loan.totalPagar)}</td>
                    <td>{money(loan.saldoPendiente)}</td>
                    <td>{frecuencias[loan.frecuencia]?.label}</td>
                    <td>
                      <span className={statusClass(loan.estado)}>{loan.estado}</span>
                    </td>
                    <td className="actions-cell">
                      <button
                        className="btn small"
                        onClick={() => {
                          setSelectedLoanId(loan.id);
                          setActiveTab("principal");
                        }}
                      >
                        Ver
                      </button>

                      <button className="btn small" onClick={() => setSelectedClientDocumento(loan.documentoCliente)}>
                        Usuario
                      </button>

                      <button className="btn small danger" onClick={() => deleteLoan(loan.id)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10">No hay préstamos registrados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}

export default LoansTable;
