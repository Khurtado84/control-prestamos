function LoanForm({
  form,
  handleChange,
  clientSearch,
  setClientSearch,
  filteredClientResults,
  applyClientToForm,
  simulationClient,
  clientExists,
  setClientExists,
  setForm,
  saveLoan,
}) {
  return (
    <div className="card">
      <h2>Nuevo préstamo</h2>

      <div className="form-grid single-gap" style={{ marginBottom: 16 }}>
        <div>
          <label>Buscar cliente existente</label>
          <input
            type="text"
            placeholder="Escribe nombre, documento o teléfono"
            value={clientSearch}
            onChange={(e) => setClientSearch(e.target.value)}
          />
        </div>

        {filteredClientResults.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Documento</th>
                  <th>Teléfono</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filteredClientResults.map((client) => (
                  <tr key={client.documento}>
                    <td>{client.nombre}</td>
                    <td>{client.documento}</td>
                    <td>{client.telefono || "-"}</td>
                    <td>
                      <button type="button" className="btn small" onClick={() => applyClientToForm(client)}>
                        Seleccionar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="form-grid">
        <div>
          <label>Documento</label>
          <input name="documento" value={form.documento} onChange={handleChange} />
        </div>

        <div>
          <label>ID cliente</label>
          <input value={simulationClient?.clienteId || "-"} disabled />
        </div>

        <div>
          <label>Cliente</label>
          <input name="cliente" value={form.cliente} onChange={handleChange} disabled={clientExists} />
        </div>

        <div>
          <label>Teléfono</label>
          <input name="telefono" value={form.telefono} onChange={handleChange} disabled={clientExists} />
        </div>

        <div>
          <label>Dirección</label>
          <input name="direccion" value={form.direccion} onChange={handleChange} disabled={clientExists} />
        </div>

        <div>
          <label>Estado del cliente</label>
          <input value={clientExists ? "Cliente existente" : "Cliente nuevo"} disabled />
        </div>

        <div>
          <label>Capital</label>
          <input name="capital" type="number" value={form.capital} onChange={handleChange} />
        </div>

        <div>
          <label>Interés mensual (%)</label>
          <input name="interesPct" type="number" value={form.interesPct} onChange={handleChange} />
        </div>

        <div>
          <label>Plazo (meses)</label>
          <input
            name="plazoMeses"
            type="number"
            value={form.plazoMeses}
            onChange={handleChange}
            disabled={form.frecuencia === "solo_intereses"}
          />
        </div>

        <div>
          <label>Frecuencia</label>
          <select name="frecuencia" value={form.frecuencia} onChange={handleChange}>
            <option value="semanal">Semanal</option>
            <option value="quincenal">Quincenal</option>
            <option value="mensual">Mensual</option>
            <option value="solo_intereses">Solo intereses</option>
          </select>
        </div>

        <div>
          <label>Fecha de inicio</label>
          <input name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} />
        </div>

        <div>
          <label>&nbsp;</label>
          <button
            type="button"
            className="btn small"
            onClick={() => {
              setClientExists(false);
              setClientSearch("");
              setForm((prev) => ({
                ...prev,
                cliente: "",
                documento: "",
                telefono: "",
                direccion: "",
              }));
            }}
          >
            Nuevo cliente
          </button>
        </div>
      </div>

      <button className="btn" onClick={saveLoan}>
        Guardar préstamo
      </button>
    </div>
  );
}

export default LoanForm;
