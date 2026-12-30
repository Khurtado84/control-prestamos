import { useEffect, useMemo, useState, useRef } from "react";
import { supabase } from "./lib/supabase";
import "./App.css";

import SettingsPanel from "./components/SettingsPanel";
import Header from "./components/Header";
import TabsBar from "./components/TabsBar";
import SummaryCards from "./components/SummaryCards";
import LoginScreen from "./components/LoginScreen";
import LoanForm from "./components/LoanForm";
import LoanSimulation from "./components/LoanSimulation";
import PaymentPanel from "./components/PaymentPanel";
import LoanDetails from "./components/LoanDetails";
import PaymentHistory from "./components/PaymentHistory";
import SelectedLoanBox from "./components/SelectedLoanBox";
import RemindersPanel from "./components/RemindersPanel";
import LoansTable from "./components/LoansTable";
import ReportsPanel from "./components/ReportsPanel";

import {
  frecuencias,
  money,
  todayISO,
  addDays,
  formatDate,
  round2,
  normalizeText,
  clientIdFromCount,
  getClientByDocument,
  buildLoan,
  recalculateLoan,
  statusClass,
  matchesPdfFilter,
  dbLoanToLocal,
} from "./utils/loanUtils";

function App() {
  const busy = useRef(false);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [clients, setClients] = useState([]);
  const [loans, setLoans] = useState([]);

  const [form, setForm] = useState({
    cliente: "",
    documento: "",
    telefono: "",
    direccion: "",
    capital: "",
    interesPct: "",
    plazoMeses: "",
    frecuencia: "semanal",
    fechaInicio: todayISO(),
  });

  const [clientExists, setClientExists] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [loanSearch, setLoanSearch] = useState("");
  const [loanStatusFilter, setLoanStatusFilter] = useState("todos");
  const [reminderSearch, setReminderSearch] = useState("");
  const [selectedLoanId, setSelectedLoanId] = useState("");
  const [selectedClientDocumento, setSelectedClientDocumento] = useState("");
  const [pdfFilter, setPdfFilter] = useState("todos");
  const [activeTab, setActiveTab] = useState("principal");

  const [payment, setPayment] = useState({
    cuotaId: "",
    valor: "",
    fechaPago: todayISO(),
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthReady(true);
    }).catch((error) => { alert("Error de sesión: " + error.message); setAuthReady(true); });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        setClients([]);
        setLoans([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user?.id) loadSupabaseData(session);
  }, [session?.user?.id]);

  async function loadSupabaseData(currentSession = session) {
    if (!currentSession?.user?.id) return;

    const userId = currentSession.user.id;

    const { data: clientsData, error: clientsError } = await supabase
      .from("clients")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (clientsError) {
      alert("Error cargando clientes: " + clientsError.message);
      return;
    }

    const { data: loansData, error: loansError } = await supabase
      .from("loans")
      .select(`
        *,
        installments (*),
        payments (*)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (loansError) {
      alert("Error cargando préstamos: " + loansError.message);
      return;
    }

    const mappedClients = (clientsData || []).map((client) => ({
      id: client.id,
      clienteId: client.cliente_id,
      documento: client.documento,
      nombre: client.nombre,
      telefono: client.telefono,
      direccion: client.direccion,
      createdAt: client.created_at,
    }));

    setClients(mappedClients);
    setLoans((loansData || []).map(dbLoanToLocal));
  }

  const filteredClientResults = useMemo(() => {
    const q = normalizeText(clientSearch);
    if (!q) return [];
    return clients
      .filter((client) => {
        const haystack = normalizeText(`${client.nombre} ${client.documento} ${client.telefono || ""}`);
        return haystack.includes(q);
      })
      .slice(0, 8);
  }, [clients, clientSearch]);

  const simulationClient = useMemo(() => {
    const doc = String(form.documento || "").trim();
    return getClientByDocument(clients, doc) || {
      clienteId: clientIdFromCount(clients.length),
      nombre: form.cliente,
      documento: doc,
      telefono: form.telefono,
      direccion: form.direccion,
    };
  }, [clients, form]);

  const simulation = useMemo(() => buildLoan(form, loans, simulationClient), [form, loans, simulationClient]);

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const text = normalizeText(
        `${loan.prestamoId} ${loan.clienteId} ${loan.cliente} ${loan.documento} ${loan.telefono}`
      );
      const searchMatch = text.includes(normalizeText(loanSearch));
      const statusMatch =
        loanStatusFilter === "todos"
          ? true
          : normalizeText(loan.estado) === normalizeText(loanStatusFilter);

      return searchMatch && statusMatch;
    });
  }, [loans, loanSearch, loanStatusFilter]);

  const selectedLoan = useMemo(() => {
    return loans.find((loan) => loan.id === selectedLoanId) || filteredLoans[0] || null;
  }, [loans, selectedLoanId, filteredLoans]);

  useEffect(() => { setPayment({ cuotaId: "", valor: "", fechaPago: todayISO() }); }, [selectedLoan?.id]);

  const selectedClientLoans = useMemo(() => {
    if (!selectedClientDocumento) return [];
    return loans
      .filter((loan) => String(loan.documentoCliente) === String(selectedClientDocumento))
      .sort((a, b) => new Date(b.fechaInicio) - new Date(a.fechaInicio));
  }, [loans, selectedClientDocumento]);

  const selectedClient = useMemo(() => {
    return clients.find((c) => String(c.documento) === String(selectedClientDocumento)) || null;
  }, [clients, selectedClientDocumento]);

  const pdfLoans = useMemo(() => {
    return selectedClientLoans.filter((loan) => matchesPdfFilter(loan, pdfFilter));
  }, [selectedClientLoans, pdfFilter]);

  const reminders = useMemo(() => {
    const today = todayISO();
    const next3 = addDays(today, 3);
    const items = [];

    loans.forEach((loan) => {
      loan.cuotas.forEach((cuota) => {
        if (cuota.estado === "Pagada") return;
        if (cuota.fechaVencimiento <= next3) items.push({ loan, cuota });
      });
    });

    return items
      .filter(({ loan }) => {
        const haystack = normalizeText(`${loan.cliente} ${loan.documentoCliente} ${loan.telefono || ""}`);
        return haystack.includes(normalizeText(reminderSearch));
      })
      .sort((a, b) => a.cuota.fechaVencimiento.localeCompare(b.cuota.fechaVencimiento));
  }, [loans, reminderSearch]);

  const summary = useMemo(() => {
    return {
      totalPrestado: loans.reduce((sum, loan) => sum + Number(loan.capital || 0), 0),
      totalCobrado: loans.reduce((sum, loan) => sum + Number(loan.totalPagado || 0), 0),
      totalInteres: loans.reduce((sum, loan) => sum + Number(loan.interesTotal || 0), 0),
      enMora: loans.filter((loan) => loan.estado === "En mora").length,
      recordatorios: reminders.length,
      clientes: clients.length,
    };
  }, [loans, reminders, clients]);

  function applyClientToForm(client) {
    if (!client) return;
    setClientExists(true);
    setForm((prev) => ({
      ...prev,
      cliente: client.nombre || "",
      documento: client.documento || "",
      telefono: client.telefono || "",
      direccion: client.direccion || "",
    }));
    setSelectedClientDocumento(client.documento || "");
    setClientSearch("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    if (name === "documento") {
      const documentoLimpio = String(value || "").trim();
      const existingClient = getClientByDocument(clients, documentoLimpio);

      if (existingClient) {
        applyClientToForm(existingClient);
        return;
      }

      setClientExists(false);
      setForm((prev) => ({
        ...prev,
        documento: documentoLimpio,
        cliente: "",
        telefono: "",
        direccion: "",
      }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function saveLoan() {
    if (busy.current) return;
    busy.current = true;
    try {
    if (!session?.user?.id) {
      alert("Debes iniciar sesión.");
      return;
    }

    const documento = String(form.documento || "").trim();

    if (!documento) {
      alert("Debes ingresar el número de documento.");
      return;
    }

    const clientToUse = getClientByDocument(clients, documento) || {clienteId: "", documento, nombre: form.cliente.trim(), telefono: form.telefono, direccion: form.direccion};
    const loan = buildLoan(form, loans, clientToUse);

    if (!loan) {
      alert("Completa los datos obligatorios del préstamo.");
      return;
    }

    const loanRow = {
      user_id: session.user.id,
      prestamo_id: loan.prestamoId,
      cliente_id: loan.clienteId,
      documento: loan.documentoCliente,
      cliente: loan.cliente,
      telefono: loan.telefono,
      direccion: loan.direccion,
      capital: loan.capital,
      capital_pendiente: loan.capitalPendiente,
      interes_pct: loan.interesPct,
      plazo_meses: loan.plazoMeses,
      frecuencia: loan.frecuencia,
      fecha_inicio: loan.fechaInicio,
      interes_total: loan.interesTotal,
      total_pagar: loan.totalPagar,
      valor_cuota: loan.valorCuota,
      estado: loan.estado,
    };

    const cuotasRows = loan.cuotas.map((cuota) => ({
      numero: cuota.numero,
      fecha_vencimiento: cuota.fechaVencimiento,
      valor_programado: cuota.valorProgramado,
      capital_programado: cuota.capitalProgramado,
      interes_programado: cuota.interesProgramado,
      valor_pagado: cuota.valorPagado,
      fecha_pago: cuota.fechaPago || null,
      estado: cuota.estado,
    }));

    const { data: savedId, error } = await supabase.rpc("cp_create_loan", {c: clientToUse, l: loanRow, q: cuotasRows});
    if (error) { alert(error.message); return; }
    await loadSupabaseData();
    setSelectedLoanId(savedId);
    setSelectedClientDocumento(clientToUse.documento);

    setForm({
      cliente: clientToUse.nombre || "",
      documento: clientToUse.documento || "",
      telefono: clientToUse.telefono || "",
      direccion: clientToUse.direccion || "",
      capital: "",
      interesPct: "",
      plazoMeses: "",
      frecuencia: "semanal",
      fechaInicio: todayISO(),
    });

    setClientExists(true);
    alert("Préstamo guardado en Supabase.");
    } catch (error) { alert(error.message); } finally { busy.current = false; }
  }

  async function registerPayment() {
    if (busy.current) return;
    busy.current = true;
    try {
    if (!selectedLoan || (payment.tipo !== "capital" && !payment.cuotaId) || !payment.valor || !payment.fechaPago) {
      alert("Selecciona una cuota, valor y fecha del pago.");
      return;
    }

    const valor = Number(payment.valor || 0);
    if (!Number.isFinite(valor) || valor <= 0) {
      alert("El valor del pago debe ser mayor que cero.");
      return;
    }

    if (payment.tipo === "capital") {
      if (!window.confirm("¿Confirmar abono directo a capital?")) return;
      const { error } = await supabase.rpc("cp_capital", {lid: selectedLoan.id, amount: valor, paid_on: payment.fechaPago});
      if (error) throw error;
      await loadSupabaseData();
      setPayment({ cuotaId: "", valor: "", fechaPago: todayISO() });
      alert("Abono a capital registrado.");
      return;
    }
    const cuotaObjetivo = selectedLoan.cuotas.find((c) => c.id === payment.cuotaId);
    if (!cuotaObjetivo) return;

    const { error } = await supabase.rpc("cp_pay", {lid: selectedLoan.id, qid: payment.cuotaId, amount: valor, paid_on: payment.fechaPago});
    if (error) { alert(error.message); return; }
    await loadSupabaseData();
    setPayment({ cuotaId: "", valor: "", fechaPago: todayISO() });
    alert("Pago registrado en Supabase.");
    } catch (error) { alert(error.message); } finally { busy.current = false; }
  }

  async function deleteLoan(id) {
    if (!window.confirm("¿Deseas eliminar este préstamo?")) return;

    const { error } = await supabase.rpc("cp_delete", {lid: id});

    if (error) {
      alert("Error eliminando préstamo: " + error.message);
      return;
    }

    await loadSupabaseData();
    if (selectedLoanId === id) setSelectedLoanId("");
  }

  async function markReminderSent(loanId, cuotaId) {
    const { error } = await supabase
      .from("installments")
      .update({ recordatorio_enviado: true })
      .eq("id", cuotaId);

    if (error) {
      alert("Error marcando recordatorio: " + error.message);
      return;
    }

    await loadSupabaseData();
  }

  function generateUserPdf() {
    const esc = v => String(v ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    if (!selectedClient || !pdfLoans.length) {
      alert("Selecciona un usuario con préstamos para generar el PDF.");
      return;
    }

    const reportTitleMap = {
      todos: "Todos los préstamos",
      activos: "Préstamos activos",
      activos_pendientes: "Préstamos activos pendientes",
      pagados: "Préstamos pagados",
    };

    const loansHtml = pdfLoans
      .map((loan) => {
        const cuotasHtml = (loan.cuotas || [])
          .map(
            (cuota) => `
            <tr>
              <td>${cuota.numero}</td>
              <td>${formatDate(cuota.fechaVencimiento)}</td>
              <td>${money(cuota.valorProgramado)}</td>
              <td>${money(cuota.valorPagado)}</td>
              <td>${formatDate(cuota.fechaPago)}</td>
              <td>${esc(cuota.estado)}</td>
            </tr>
          `
          )
          .join("");

        const pagosHtml =
          loan.paymentHistory && loan.paymentHistory.length
            ? loan.paymentHistory
                .map(
                  (pago) => `
                <tr>
                  <td>${pago.cuotaNumero}</td>
                  <td>${esc(pago.tipo)}</td>
                  <td>${money(pago.valor)}</td>
                  <td>${formatDate(pago.fechaPago)}</td>
                </tr>
              `
                )
                .join("")
            : `<tr><td colspan="4">Sin pagos registrados</td></tr>`;

        return `
          <div class="loan-block">
            <h3>Préstamo ${loan.prestamoId}</h3>
            <p><strong>Fecha inicio:</strong> ${formatDate(loan.fechaInicio)}</p>
            <p><strong>Frecuencia:</strong> ${esc(frecuencias[loan.frecuencia]?.label || loan.frecuencia)}</p>
            <p><strong>Estado:</strong> ${esc(loan.estado)}</p>
            <p><strong>Capital:</strong> ${money(loan.capital)}</p>
            <p><strong>Capital pendiente:</strong> ${money(loan.capitalPendiente ?? loan.capital)}</p>
            <p><strong>Total pagado:</strong> ${money(loan.totalPagado)}</p>
            <p><strong>Saldo pendiente:</strong> ${money(loan.saldoPendiente)}</p>

            <h4>Detalle de cuotas</h4>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Vence</th>
                  <th>Programado</th>
                  <th>Pagado</th>
                  <th>Fecha pago</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>${cuotasHtml}</tbody>
            </table>

            <h4>Historial de pagos y abonos</h4>
            <table>
              <thead>
                <tr>
                  <th>Cuota</th>
                  <th>Tipo</th>
                  <th>Valor</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>${pagosHtml}</tbody>
            </table>
          </div>
        `;
      })
      .join("");

    const totalCapital = pdfLoans.reduce((sum, loan) => sum + Number(loan.capital || 0), 0);
    const totalPagado = pdfLoans.reduce((sum, loan) => sum + Number(loan.totalPagado || 0), 0);
    const totalSaldo = pdfLoans.reduce((sum, loan) => sum + Number(loan.saldoPendiente || 0), 0);

    const html = `
      <html>
        <head>
          <title>Reporte de préstamos - ${esc(selectedClient.nombre)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
            p { margin: 4px 0; }
            .header-box, .summary-box, .loan-block {
              border: 1px solid #ccc; border-radius: 12px; padding: 16px; margin-bottom: 18px;
            }
            .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
            .summary-item { border: 1px solid #ddd; border-radius: 10px; padding: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 14px; font-size: 12px; }
            th, td { border: 1px solid #ccc; padding: 6px; text-align: left; }
            th { background: #f2f2f2; }
            @media print { body { padding: 0; } .loan-block { page-break-inside: avoid; } }
          </style>
        </head>
        <body>
          <div class="header-box">
            <h1>Reporte de préstamos del usuario</h1>
            <p><strong>Cliente:</strong> ${esc(selectedClient.nombre)}</p>
            <p><strong>ID Cliente:</strong> ${esc(selectedClient.clienteId)}</p>
            <p><strong>Documento:</strong> ${esc(selectedClient.documento)}</p>
            <p><strong>Teléfono:</strong> ${esc(selectedClient.telefono || "-")}</p>
            <p><strong>Dirección:</strong> ${esc(selectedClient.direccion || "-")}</p>
            <p><strong>Filtro:</strong> ${reportTitleMap[pdfFilter]}</p>
            <p><strong>Fecha del reporte:</strong> ${new Date().toLocaleString("es-CO")}</p>
          </div>

          <div class="summary-box">
            <h2>Resumen</h2>
            <div class="summary-grid">
              <div class="summary-item"><strong>Total préstamos</strong><div>${pdfLoans.length}</div></div>
              <div class="summary-item"><strong>Total capital</strong><div>${money(totalCapital)}</div></div>
              <div class="summary-item"><strong>Total pagado</strong><div>${money(totalPagado)}</div></div>
              <div class="summary-item"><strong>Saldo pendiente</strong><div>${money(totalSaldo)}</div></div>
            </div>
          </div>

          ${loansHtml}
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=1000,height=800");
    if (!printWindow) {
      alert("El navegador bloqueó la ventana emergente. Permite ventanas emergentes para generar el PDF.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 400);
  }

  if (!authReady) {
    return <div className="app-shell"><div className="container"><p>Cargando...</p></div></div>;
  }

  if (!session) {
    return <LoginScreen />;
  }

  return (
    <div className="app-shell">
      <div className="container">
        <Header />
        <div className="dashboard-heading"><div><h2>Resumen financiero</h2><p>Indicadores de tu cartera de préstamos</p></div><button className="btn small" onClick={() => loadSupabaseData()}>Actualizar datos</button></div>

        <SummaryCards summary={summary} money={money} />

        <TabsBar activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === "principal" && (
          <>
            <section className="grid-2">
              <LoanForm
                form={form}
                handleChange={handleChange}
                clientSearch={clientSearch}
                setClientSearch={setClientSearch}
                filteredClientResults={filteredClientResults}
                applyClientToForm={applyClientToForm}
                simulationClient={simulationClient}
                clientExists={clientExists}
                setClientExists={setClientExists}
                setForm={setForm}
                saveLoan={saveLoan}
              />

              <LoanSimulation simulation={simulation} money={money} formatDate={formatDate} />
            </section>

            <section className="grid-2 payments-grid">
              <PaymentPanel
                selectedLoan={selectedLoan}
                frecuencias={frecuencias}
                money={money}
                formatDate={formatDate}
                payment={payment}
                setPayment={setPayment}
                registerPayment={registerPayment}
              />

              <LoanDetails
                selectedLoan={selectedLoan}
                money={money}
                formatDate={formatDate}
                statusClass={statusClass}
              />
            </section>

            <section className="grid-2">
              <PaymentHistory selectedLoan={selectedLoan} money={money} formatDate={formatDate} />

              <SelectedLoanBox
                selectedLoan={selectedLoan}
                frecuencias={frecuencias}
                formatDate={formatDate}
              />
            </section>
          </>
        )}

        {activeTab === "cartera" && (
          <>
            <RemindersPanel
              reminders={reminders}
              reminderSearch={reminderSearch}
              setReminderSearch={setReminderSearch}
              money={money}
              formatDate={formatDate}
              markReminderSent={markReminderSent}
            />

            <LoansTable
              filteredLoans={filteredLoans}
              loanSearch={loanSearch}
              setLoanSearch={setLoanSearch}
              loanStatusFilter={loanStatusFilter}
              setLoanStatusFilter={setLoanStatusFilter}
              money={money}
              formatDate={formatDate}
              frecuencias={frecuencias}
              statusClass={statusClass}
              setSelectedLoanId={setSelectedLoanId}
              setSelectedClientDocumento={setSelectedClientDocumento}
              setActiveTab={setActiveTab}
              deleteLoan={deleteLoan}
            />
          </>
        )}

        {activeTab === "configuracion" && <SettingsPanel session={session} />}

        {activeTab === "reportes" && (
          <ReportsPanel
            clients={clients}
            selectedClientDocumento={selectedClientDocumento}
            setSelectedClientDocumento={setSelectedClientDocumento}
            pdfFilter={pdfFilter}
            setPdfFilter={setPdfFilter}
            generateUserPdf={generateUserPdf}
            selectedClient={selectedClient}
            pdfLoans={pdfLoans}
          />
        )}
      </div>

      <footer className="footer">
        <div className="footer-container">
          <p>© {new Date().getFullYear()} ING. LUIS CARLOS HURTADO CASTAÑEDA</p>
          <p className="footer-sub">Sistema de Control de Préstamos</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
