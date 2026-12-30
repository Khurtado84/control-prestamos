function TabsBar({ activeTab, setActiveTab }) {
  return (
    <section className="tabs-bar">
      <button className={`tab-btn ${activeTab === "principal" ? "active" : ""}`} onClick={() => setActiveTab("principal")}>
        Principal
      </button>
      <button className={`tab-btn ${activeTab === "cartera" ? "active" : ""}`} onClick={() => setActiveTab("cartera")}>
        Cartera
      </button>
      <button className={`tab-btn ${activeTab === "reportes" ? "active" : ""}`} onClick={() => setActiveTab("reportes")}>
        Reportes
      </button>
      <button className={`tab-btn ${activeTab === "configuracion" ? "active" : ""}`} onClick={() => setActiveTab("configuracion")}>Configuración</button>
    </section>
  );
}

export default TabsBar;
