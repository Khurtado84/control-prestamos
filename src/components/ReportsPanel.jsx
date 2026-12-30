function ReportsPanel({ clients, selectedClientDocumento, setSelectedClientDocumento, pdfFilter, setPdfFilter, generateUserPdf, selectedClient, pdfLoans }) {
  return (
    <section className="card">
      <div className="section-head stack-mobile">
        <h2>Reporte PDF por usuario</h2>

        <div className="report-actions">
          <select value={selectedClientDocumento} onChange={(e) => setSelectedClientDocumento(e.target.value)}>
            <option value="">Selecciona un usuario</option>
            {clients.map((client) => (
              <option key={client.documento} value={client.documento}>
                {client.nombre} - {client.documento}
              </option>
            ))}
          </select>

          <select value={pdfFilter} onChange={(e) => setPdfFilter(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="activos">Activos</option>
            <option value="activos_pendientes">Activos pendientes</option>
            <option value="pagados">Pagados</option>
          </select>

          <button className="btn" onClick={generateUserPdf}>
            Generar PDF
          </button>
        </div>
      </div>

      {selectedClient ? (
        <div className="selected-client-box">
          <p><strong>Cliente:</strong> {selectedClient.nombre}</p>
          <p><strong>Documento:</strong> {selectedClient.documento}</p>
          <p><strong>Teléfono:</strong> {selectedClient.telefono || "-"}</p>
          <p><strong>Préstamos encontrados:</strong> {pdfLoans.length}</p>
        </div>
      ) : (
        <p className="muted">Selecciona un usuario para generar el PDF.</p>
      )}
    </section>
  );
}

export default ReportsPanel;
