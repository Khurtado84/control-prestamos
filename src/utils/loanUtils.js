export const frecuencias = {
  semanal: { cuotasPorMes: 4, dias: 7, label: "Semanal" },
  quincenal: { cuotasPorMes: 2, dias: 15, label: "Quincenal" },
  mensual: { cuotasPorMes: 1, dias: 30, label: "Mensual" },
  solo_intereses: { cuotasPorMes: 1, dias: 30, label: "Solo intereses" },
};

export function money(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(dateString, days) {
  const date = new Date(dateString + "T00:00:00");
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString + "T00:00:00").toLocaleDateString("es-CO");
}

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function onlyDigits(text) {
  return String(text || "").replace(/\D/g, "");
}

export function clientIdFromCount(count) {
  return `CLI-${String(count + 1).padStart(4, "0")}`;
}

export function loanIdFromCount(count) {
  return `PRE-${String(count + 1).padStart(4, "0")}`;
}

export function getClientByDocument(clients, documento) {
  const clean = String(documento || "").trim();
  return clients.find((client) => String(client.documento).trim() === clean) || null;
}

export function statusClass(status) {
  if (status === "Pagada" || status === "Finalizado" || status === "Activo") return "status ok";
  if (status === "Vencida" || status === "En mora") return "status bad";
  if (status === "Abono") return "status warn";
  return "status";
}

export function buildWhatsAppUrl(loan, cuota) {
  const phone = onlyDigits(loan.telefono);
  const pending = Math.max(0, round2(Number(cuota.valorProgramado) - Number(cuota.valorPagado || 0)));

  const concepto =
    loan.frecuencia === "solo_intereses"
      ? "el pago de intereses del mes"
      : `el pago de la cuota ${cuota.numero}`;

  const text = `Hola ${loan.cliente}, te recordamos ${concepto} por valor de ${money(
    pending
  )} con vencimiento ${formatDate(cuota.fechaVencimiento)}. Gracias.`;

  return `https://wa.me/57${phone}?text=${encodeURIComponent(text)}`;
}

export function matchesPdfFilter(loan, filter) {
  if (filter === "todos") return true;
  if (filter === "activos") return loan.estado === "Activo";
  if (filter === "activos_pendientes") return loan.estado !== "Finalizado";
  if (filter === "pagados") return loan.estado === "Finalizado";
  return true;
}

export function buildLoan(data, existingLoans, client) {
  const capital = Number(data.capital || 0);
  const interesPct = Number(data.interesPct || 0);
  const plazoMeses = Number(data.plazoMeses || 0);
  const config = frecuencias[data.frecuencia] || frecuencias.mensual;

  if (!Number.isFinite(capital) || capital <= 0 || !Number.isFinite(interesPct) || interesPct <= 0 || !data.fechaInicio || !client?.documento || !client?.nombre) {
    return null;
  }

  const internalId = Date.now().toString();
  const prestamoId = loanIdFromCount(existingLoans.length);

  if (data.frecuencia === "solo_intereses") {
    const interesMensual = capital * (interesPct / 100);

    const cuotas = [
      {
        id: `${internalId}-1`,
        numero: 1,
        fechaVencimiento: data.fechaInicio,
        valorProgramado: round2(interesMensual),
        capitalProgramado: 0,
        interesProgramado: round2(interesMensual),
        valorPagado: 0,
        fechaPago: "",
        recordatorioEnviado: false,
        estado: "Pendiente",
      },
    ];

    return recalculateLoan({
      id: internalId,
      prestamoId,
      clienteId: client.clienteId,
      documentoCliente: client.documento,
      cliente: client.nombre,
      documento: client.documento,
      telefono: client.telefono,
      direccion: client.direccion,
      capital,
      capitalPendiente: capital,
      interesPct,
      plazoMeses: 0,
      frecuencia: "solo_intereses",
      fechaInicio: data.fechaInicio,
      interesTotal: round2(interesMensual),
      totalPagar: round2(capital + interesMensual),
      valorCuota: round2(interesMensual),
      cuotas,
      paymentHistory: [],
      estado: "Activo",
      createdAt: new Date().toISOString(),
    });
  }

  const numeroCuotas = plazoMeses * config.cuotasPorMes;

  if (!Number.isInteger(plazoMeses) || plazoMeses <= 0 || numeroCuotas > 1200) {
    return null;
  }

  const interesTotal = capital * (interesPct / 100) * plazoMeses;
  const totalPagar = capital + interesTotal;
  const valorCuota = totalPagar / numeroCuotas;
  const capitalPorCuota = capital / numeroCuotas;
  const interesPorCuota = interesTotal / numeroCuotas;

  const cuotas = Array.from({ length: numeroCuotas }, (_, index) => ({
    id: `${internalId}-${index + 1}`,
    numero: index + 1,
    fechaVencimiento: addDays(data.fechaInicio, config.dias * index),
    valorProgramado: round2(round2(capitalPorCuota*(index+1))-round2(capitalPorCuota*index)+round2(interesPorCuota*(index+1))-round2(interesPorCuota*index)),
    capitalProgramado: round2(round2(capitalPorCuota*(index+1))-round2(capitalPorCuota*index)),
    interesProgramado: round2(round2(interesPorCuota*(index+1))-round2(interesPorCuota*index)),
    valorPagado: 0,
    fechaPago: "",
    recordatorioEnviado: false,
    estado: "Pendiente",
  }));

  return recalculateLoan({
    id: internalId,
    prestamoId,
    clienteId: client.clienteId,
    documentoCliente: client.documento,
    cliente: client.nombre,
    documento: client.documento,
    telefono: client.telefono,
    direccion: client.direccion,
    capital,
    capitalPendiente: capital,
    interesPct,
    plazoMeses,
    frecuencia: data.frecuencia,
    fechaInicio: data.fechaInicio,
    interesTotal: round2(interesTotal),
    totalPagar: round2(totalPagar),
    valorCuota: round2(valorCuota),
    cuotas,
    paymentHistory: [],
    estado: "Activo",
    createdAt: new Date().toISOString(),
  });
}

export function recalculateLoan(loan) {
  const today = todayISO();
  const isSoloIntereses = loan.frecuencia === "solo_intereses";

  let cuotas = (loan.cuotas || []).map((cuota) => {
    const valorPagado = Number(cuota.valorPagado || 0);
    const valorProgramado = Number(cuota.valorProgramado || 0);
    let estado = "Pendiente";

    if (valorPagado >= valorProgramado) estado = "Pagada";
    else if (cuota.fechaVencimiento < today) estado = "Vencida";
    else if (valorPagado > 0) estado = "Abono";

    return { ...cuota, estado };
  });

  cuotas = cuotas.map((cuota) => {
    const valorPagado = Number(cuota.valorPagado || 0);
    const valorProgramado = Number(cuota.valorProgramado || 0);
    let estado = "Pendiente";

    if (valorPagado >= valorProgramado) estado = "Pagada";
    else if (cuota.fechaVencimiento < today) estado = "Vencida";
    else if (valorPagado > 0) estado = "Abono";

    return { ...cuota, estado };
  });

  const totalPagado = round2(
    (loan.paymentHistory || []).reduce((sum, payment) => sum + Number(payment.valor || 0), 0)
  );

  const capitalPendiente = round2(Number(loan.capitalPendiente ?? loan.capital ?? 0));

  const totalInteresPendiente = round2(
    cuotas.reduce((sum, cuota) => {
      return sum + Math.max(0, Number(cuota.valorProgramado || 0) - Number(cuota.valorPagado || 0));
    }, 0)
  );

  let saldoPendiente = 0;

  if (isSoloIntereses) {
    saldoPendiente = round2(capitalPendiente + totalInteresPendiente);
  } else {
    saldoPendiente = Math.max(0, round2(Number(loan.totalPagar || 0) - totalPagado));
  }

  const pagadas = cuotas.filter((c) => c.estado === "Pagada").length;
  const vencidas = cuotas.filter((c) => c.estado === "Vencida").length;
  const pendientes = cuotas.filter((c) => c.estado !== "Pagada").length;

  let estado = "Activo";

  if (!isSoloIntereses && saldoPendiente <= 0) {
    estado = "Finalizado";
  } else if (vencidas > 0) {
    estado = "En mora";
  }

  return {
    ...loan,
    cuotas,
    totalPagado,
    saldoPendiente,
    capitalPendiente,
    resumenCuotas: { pagadas, vencidas, pendientes },
    estado,
  };
}

export function dbLoanToLocal(loan) {
  return recalculateLoan({
    id: loan.id,
    prestamoId: loan.prestamo_id,
    clienteId: loan.cliente_id,
    documentoCliente: loan.documento,
    cliente: loan.cliente,
    documento: loan.documento,
    telefono: loan.telefono,
    direccion: loan.direccion,
    capital: Number(loan.capital || 0),
    capitalPendiente: Number(loan.capital_pendiente || 0),
    interesPct: Number(loan.interes_pct || 0),
    plazoMeses: Number(loan.plazo_meses || 0),
    frecuencia: loan.frecuencia,
    fechaInicio: loan.fecha_inicio,
    interesTotal: Number(loan.interes_total || 0),
    totalPagar: Number(loan.total_pagar || 0),
    valorCuota: Number(loan.valor_cuota || 0),
    estado: loan.estado,
    createdAt: loan.created_at,
    cuotas: (loan.installments || []).slice().sort((a,b) => a.numero-b.numero).map((cuota) => ({
      id: cuota.id,
      numero: cuota.numero,
      fechaVencimiento: cuota.fecha_vencimiento,
      valorProgramado: Number(cuota.valor_programado || 0),
      capitalProgramado: Number(cuota.capital_programado || 0),
      interesProgramado: Number(cuota.interes_programado || 0),
      valorPagado: Number(cuota.valor_pagado || 0),
      fechaPago: cuota.fecha_pago || "",
      recordatorioEnviado: cuota.recordatorio_enviado || false,
      estado: cuota.estado || "Pendiente",
    })),
    paymentHistory: (loan.payments || []).map((pago) => ({
      id: pago.id,
      cuotaNumero: pago.cuota_numero,
      valor: Number(pago.valor || 0),
      fechaPago: pago.fecha_pago,
      tipo: pago.tipo,
      createdAt: pago.created_at,
    })),
  });
}
