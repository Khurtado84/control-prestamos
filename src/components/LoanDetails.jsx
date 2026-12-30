function LoanDetails({ selectedLoan, money, formatDate, statusClass }) {
  return (
    <div className="card">
      <h2>Detalle de cuotas</h2>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Vence</th>
              <th>Programado</th>
              <th>Pagado</th>
              <th>Fecha pago</th>
              <th>Falta</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {selectedLoan?.cuotas?.length ? (
              selectedLoan.cuotas.map((cuota) => (
                <tr key={cuota.id}>
                  <td>{cuota.numero}</td>
                  <td>{formatDate(cuota.fechaVencimiento)}</td>
                  <td>{money(cuota.valorProgramado)}</td>
                  <td>{money(cuota.valorPagado)}</td>
                  <td>{formatDate(cuota.fechaPago)}</td>
                  <td>{money(Math.max(0, cuota.valorProgramado - cuota.valorPagado))}</td>
                  <td>
                    <span className={statusClass(cuota.estado)}>{cuota.estado}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">Selecciona un préstamo para ver las cuotas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LoanDetails;
