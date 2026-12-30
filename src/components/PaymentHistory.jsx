function PaymentHistory({ selectedLoan, money, formatDate }) {
  return (
    <div className="card">
      <h2>Historial de pagos y abonos</h2>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cuota</th>
              <th>Tipo</th>
              <th>Valor</th>
            </tr>
          </thead>

          <tbody>
            {selectedLoan?.paymentHistory?.length ? (
              [...selectedLoan.paymentHistory]
                .sort((a, b) => new Date(b.fechaPago) - new Date(a.fechaPago))
                .map((paymentItem) => (
                  <tr key={paymentItem.id}>
                    <td>{formatDate(paymentItem.fechaPago)}</td>
                    <td>{paymentItem.cuotaNumero}</td>
                    <td>{paymentItem.tipo}</td>
                    <td>{money(paymentItem.valor)}</td>
                  </tr>
                ))
            ) : (
              <tr>
                <td colSpan="4">No hay pagos o abonos registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PaymentHistory;
