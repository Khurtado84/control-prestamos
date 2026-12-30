function PaymentPanel({ selectedLoan, frecuencias, money, formatDate, payment, setPayment, registerPayment }) {
  return (
    <div className="card">
      <h2>Registrar pago</h2>

      {selectedLoan ? (
        <>
          <p><strong>Préstamo:</strong> {selectedLoan.prestamoId}</p>
          <p><strong>ID Cliente:</strong> {selectedLoan.clienteId}</p>
          <p><strong>Cliente:</strong> {selectedLoan.cliente}</p>
          <p><strong>Fecha inicio:</strong> {formatDate(selectedLoan.fechaInicio)}</p>
          <p><strong>Tipo:</strong> {frecuencias[selectedLoan.frecuencia]?.label || selectedLoan.frecuencia}</p>
          <p><strong>Capital pendiente:</strong> {money(selectedLoan.capitalPendiente ?? selectedLoan.capital)}</p>
          <p><strong>Saldo pendiente:</strong> {money(selectedLoan.saldoPendiente)}</p>
          <p><strong>Cuota normal:</strong> {money(selectedLoan.valorCuota)}</p>

          <div className="form-grid single-gap">
            <div>
              <label>Modalidad</label>
              <select value={payment.tipo || "cuota"} onChange={e => setPayment(prev => ({...prev, tipo:e.target.value, cuotaId:"", valor:""}))}>
                <option value="cuota">Pago o abono a cuota</option>
                {selectedLoan.frecuencia === "solo_intereses" && <option value="capital">Abono directo a capital</option>}
              </select>
            </div>
            {payment.tipo === "capital" && <p>Reduce intereses de cuotas futuras no pagadas. No modifica intereses causados.</p>}
            {payment.tipo !== "capital" && <div>
              <label>Cuota</label>
              <select
                value={payment.cuotaId}
                onChange={(e) => setPayment((prev) => ({ ...prev, cuotaId: e.target.value }))}
              >
                <option value="">Selecciona una cuota</option>
                {selectedLoan.cuotas
                  .filter((cuota) => cuota.estado !== "Pagada")
                  .map((cuota) => (
                    <option key={cuota.id} value={cuota.id}>
                      Cuota {cuota.numero} - pendiente {money(cuota.valorProgramado - cuota.valorPagado)}
                    </option>
                  ))}
              </select>
            </div>}

            <div>
              <label>Valor pagado o abono</label>
              <input
                type="number"
                value={payment.valor}
                onChange={(e) => setPayment((prev) => ({ ...prev, valor: e.target.value }))}
              />
            </div>

            <div>
              <label>Fecha de pago o abono</label>
              <input
                type="date"
                value={payment.fechaPago}
                onChange={(e) => setPayment((prev) => ({ ...prev, fechaPago: e.target.value }))}
              />
            </div>
          </div>

          <button className="btn" onClick={registerPayment}>
            Registrar pago
          </button>
        </>
      ) : (
        <p>No hay préstamo seleccionado.</p>
      )}
    </div>
  );
}

export default PaymentPanel;
