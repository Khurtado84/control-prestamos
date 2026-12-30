function SelectedLoanBox({ selectedLoan, frecuencias, formatDate }) {
  return (
    <div className="card">
      <h2>Préstamo seleccionado</h2>

      {selectedLoan ? (
        <div className="selected-client-box">
          <p><strong>Préstamo:</strong> {selectedLoan.prestamoId}</p>
          <p><strong>Cliente:</strong> {selectedLoan.cliente}</p>
          <p><strong>Documento:</strong> {selectedLoan.documentoCliente}</p>
          <p><strong>Fecha inicio:</strong> {formatDate(selectedLoan.fechaInicio)}</p>
          <p><strong>Estado:</strong> {selectedLoan.estado}</p>
          <p><strong>Frecuencia:</strong> {frecuencias[selectedLoan.frecuencia]?.label}</p>
        </div>
      ) : (
        <p className="muted">Selecciona un préstamo en la pestaña Cartera.</p>
      )}
    </div>
  );
}

export default SelectedLoanBox;
