function LoanSimulation({ simulation, money, formatDate }) {
  return (
    <div className="card">
      <h2>Simulación</h2>

      <div className="mini-grid">
        <div className="mini-box">
          <span>Cuotas</span>
          <strong>{simulation?.cuotas?.length || 0}</strong>
        </div>
        <div className="mini-box">
          <span>Valor cuota</span>
          <strong>{money(simulation?.valorCuota || 0)}</strong>
        </div>
        <div className="mini-box">
          <span>Interés total</span>
          <strong>{money(simulation?.interesTotal || 0)}</strong>
        </div>
        <div className="mini-box">
          <span>Total pagar</span>
          <strong>{money(simulation?.totalPagar || 0)}</strong>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Vence</th>
              <th>Capital</th>
              <th>Interés</th>
              <th>Cuota</th>
            </tr>
          </thead>

          <tbody>
            {simulation?.cuotas?.length ? (
              simulation.cuotas.map((cuota) => (
                <tr key={cuota.id}>
                  <td>{cuota.numero}</td>
                  <td>{formatDate(cuota.fechaVencimiento)}</td>
                  <td>{money(cuota.capitalProgramado)}</td>
                  <td>{money(cuota.interesProgramado)}</td>
                  <td>{money(cuota.valorProgramado)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">Ingresa datos para ver la simulación.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LoanSimulation;
