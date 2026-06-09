import { useState, useMemo } from "react";

// ── helpers ──────────────────────────────────────────────────────────────────
const fmt = (n, dec = 0) =>
  new Intl.NumberFormat("es-MX", { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
const fmtM = (n) => `$${fmt(n)}`;
const pct = (n) => `${fmt(n, 1)}%`;

function InputField({ label, value, onChange, prefix, suffix, step = 1, min = 0, hint }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", color: "#8a8f9a", textTransform: "uppercase", marginBottom: 5 }}>
        {label}
        {hint && <span style={{ fontWeight: 400, textTransform: "none", marginLeft: 6, color: "#b0b5c0" }}>({hint})</span>}
      </label>
      <div style={{ display: "flex", alignItems: "center", background: "#1c2130", border: "1px solid #2d3348", borderRadius: 8, overflow: "hidden" }}>
        {prefix && <span style={{ padding: "0 10px", color: "#5a6070", fontSize: 13, borderRight: "1px solid #2d3348", height: 40, display: "flex", alignItems: "center", background: "#171c28" }}>{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          step={step}
          min={min}
          style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "#e8eaf0", fontSize: 14, padding: "0 12px", height: 40, fontFamily: "inherit" }}
        />
        {suffix && <span style={{ padding: "0 10px", color: "#5a6070", fontSize: 13, borderLeft: "1px solid #2d3348", height: 40, display: "flex", alignItems: "center", background: "#171c28" }}>{suffix}</span>}
      </div>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div style={{ background: "#161b28", border: "1px solid #252b3b", borderRadius: 12, padding: 22, marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#5b8dff" }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function KPI({ label, value, color = "#e8eaf0", sub, alert }) {
  return (
    <div style={{ background: "#1c2130", border: `1px solid ${alert === "good" ? "#1a3a2a" : alert === "bad" ? "#3a1a1a" : "#252b3b"}`, borderRadius: 10, padding: "16px 18px" }}>
      <div style={{ fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6, fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: "-0.02em", lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#505868", marginTop: 5 }}>{sub}</div>}
    </div>
  );
}

function BarGauge({ label, value, max, color }) {
  const w = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#8a8f9a", marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ color: "#c0c5d0" }}>{pct(value)}</span>
      </div>
      <div style={{ background: "#252b3b", borderRadius: 4, height: 8, overflow: "hidden" }}>
        <div style={{ width: `${w}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function CashflowRow({ year, ingreso, egreso, flujo, acumulado }) {
  const pos = flujo >= 0;
  return (
    <tr style={{ borderBottom: "1px solid #1e2333" }}>
      <td style={{ padding: "9px 12px", color: "#8a8f9a", fontSize: 12 }}>Año {year}</td>
      <td style={{ padding: "9px 12px", color: "#a0f0b0", fontSize: 12, textAlign: "right" }}>{fmtM(ingreso)}</td>
      <td style={{ padding: "9px 12px", color: "#f0a0a0", fontSize: 12, textAlign: "right" }}>{fmtM(egreso)}</td>
      <td style={{ padding: "9px 12px", color: pos ? "#a0f0b0" : "#f0a0a0", fontSize: 12, textAlign: "right", fontWeight: 600 }}>{pos ? "+" : ""}{fmtM(flujo)}</td>
      <td style={{ padding: "9px 12px", color: acumulado >= 0 ? "#5b8dff" : "#f08080", fontSize: 12, textAlign: "right" }}>{fmtM(acumulado)}</td>
    </tr>
  );
}

// ── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("input");

  // Terreno & Proyecto
  const [precioTerreno, setPrecioTerreno] = useState(5000000);
  const [costoConstruccion, setCostoConstruccion] = useState(8000000);
  const [costosIndirectos, setCostosIndirectos] = useState(12); // % de construcción
  const [gastosVenta, setGastosVenta] = useState(4); // % del precio de venta
  const [otrosGastos, setOtrosGastos] = useState(300000);

  // Ingresos
  const [precioVenta, setPrecioVenta] = useState(18000000);
  const [unidades, setUnidades] = useState(1);
  const [absorcion, setAbsorcion] = useState(80); // % vendido

  // Financiamiento
  const [tasaCredito, setTasaCredito] = useState(13.5);
  const [plazoCredito, setPlazoCredito] = useState(24); // meses
  const [creditoTerreno, setCreditoTerreno] = useState(70); // % del terreno financiado

  // Flujo
  const [plazoProyecto, setPlazoProyecto] = useState(3); // años
  const [tasaDescuento, setTasaDescuento] = useState(15); // WACC / tasa mínima

  // ── cálculos ────────────────────────────────────────────────────────────────
  const calc = useMemo(() => {
    const ingresosBrutos = precioVenta * unidades * (absorcion / 100);
    const gastosPorVenta = ingresosBrutos * (gastosVenta / 100);
    const ingresosNetos = ingresosBrutos - gastosPorVenta;

    const indirectos = costoConstruccion * (costosIndirectos / 100);
    const costoTotal = precioTerreno + costoConstruccion + indirectos + otrosGastos;

    const utilidadBruta = ingresosBrutos - costoTotal;
    const utilidadNeta = ingresosNetos - costoTotal;

    // ROI
    const roi = costoTotal > 0 ? (utilidadNeta / costoTotal) * 100 : 0;
    const roiAnual = plazoProyecto > 0 ? roi / plazoProyecto : 0;

    // Margen
    const margenBruto = ingresosBrutos > 0 ? (utilidadBruta / ingresosBrutos) * 100 : 0;
    const margenNeto = ingresosBrutos > 0 ? (utilidadNeta / ingresosBrutos) * 100 : 0;

    // Financiamiento
    const montoCredito = precioTerreno * (creditoTerreno / 100);
    const interesTotal = montoCredito * (tasaCredito / 100) * (plazoCredito / 12);
    const inversionPropia = costoTotal - montoCredito + interesTotal;

    // ROE (sobre capital propio)
    const roe = inversionPropia > 0 ? (utilidadNeta / inversionPropia) * 100 : 0;

    // VPN & TIR (simplificado con flujos anuales)
    const years = Array.from({ length: plazoProyecto }, (_, i) => i + 1);
    const r = tasaDescuento / 100;

    // Distribuir inversión en primeros 2 años, ingresos en últimos
    const flujos = years.map((yr) => {
      const fracInv = yr <= 2 ? costoTotal / 2 : 0;
      const fracIng = yr >= 2 ? ingresosNetos / (plazoProyecto - 1) : 0;
      return fracIng - fracInv;
    });

    const vpn = flujos.reduce((acc, f, i) => acc + f / Math.pow(1 + r, i + 1), 0);

    // TIR: iterativa simple
    let tir = null;
    for (let t = -0.5; t < 5; t += 0.001) {
      const v = flujos.reduce((acc, f, i) => acc + f / Math.pow(1 + t, i + 1), 0);
      if (Math.abs(v) < costoTotal * 0.01) { tir = t * 100; break; }
    }

    // Punto de equilibrio
    const peUnidades = Math.ceil(costoTotal / (precioVenta * (1 - gastosVenta / 100)));
    const peAbsorcion = unidades > 0 ? (peUnidades / unidades) * 100 : 100;

    // PRS (periodo de recuperación simple)
    let acum = 0;
    let prs = plazoProyecto;
    for (let i = 0; i < flujos.length; i++) {
      acum += flujos[i];
      if (acum >= 0) { prs = i + 1; break; }
    }

    // Cashflow table
    let acumulado = 0;
    const cashflow = years.map((yr, i) => {
      const ingreso = yr >= 2 ? ingresosNetos / (plazoProyecto - 1) : 0;
      const egreso = yr <= 2 ? costoTotal / 2 : 0;
      const flujo = ingreso - egreso;
      acumulado += flujo;
      return { year: yr, ingreso, egreso, flujo, acumulado };
    });

    // Estructura de costos
    const costos = [
      { label: "Terreno", val: precioTerreno, color: "#5b8dff" },
      { label: "Construcción", val: costoConstruccion, color: "#a78bfa" },
      { label: "Indirectos", val: indirectos, color: "#34d399" },
      { label: "Otros", val: otrosGastos, color: "#fbbf24" },
    ];

    return {
      ingresosBrutos, ingresosNetos, costoTotal, utilidadBruta, utilidadNeta,
      roi, roiAnual, roe, margenBruto, margenNeto,
      montoCredito, interesTotal, inversionPropia,
      vpn, tir, prs, peUnidades, peAbsorcion,
      cashflow, costos, flujos, years,
    };
  }, [precioTerreno, costoConstruccion, costosIndirectos, gastosVenta, otrosGastos,
    precioVenta, unidades, absorcion, tasaCredito, plazoCredito, creditoTerreno,
    plazoProyecto, tasaDescuento]);

  const verde = "#4ade80";
  const rojo = "#f87171";
  const azul = "#5b8dff";
  const violeta = "#a78bfa";

  const tabStyle = (t) => ({
    padding: "8px 18px", borderRadius: 7, fontSize: 12, fontWeight: 600,
    letterSpacing: "0.05em", cursor: "pointer", border: "none",
    background: tab === t ? "#5b8dff" : "transparent",
    color: tab === t ? "#fff" : "#6b7280",
    transition: "all 0.2s",
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0f1420", color: "#e8eaf0", fontFamily: "'Inter', system-ui, sans-serif", padding: "28px 20px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", color: "#5b8dff", textTransform: "uppercase", marginBottom: 6 }}>Desarrollo Inmobiliario</div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", color: "#f0f2f8" }}>Estudio de Factibilidad Económica</h1>
          <p style={{ margin: 0, color: "#505868", fontSize: 13 }}>Análisis de ROI · VPN · TIR · PRS · Punto de Equilibrio</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, background: "#161b28", border: "1px solid #252b3b", borderRadius: 10, padding: 4, marginBottom: 24, width: "fit-content" }}>
          {[["input", "📋 Parámetros"], ["results", "📊 Resultados"], ["cashflow", "💹 Flujo de Caja"]].map(([t, l]) => (
            <button key={t} style={tabStyle(t)} onClick={() => setTab(t)}>{l}</button>
          ))}
        </div>

        {/* ── TAB: INPUT ────────────────────────────────────────────────────────── */}
        {tab === "input" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <Section title="Inversión del Proyecto" icon="🏗️">
                <InputField label="Precio del Terreno" value={precioTerreno} onChange={setPrecioTerreno} prefix="$" step={100000} />
                <InputField label="Costo de Construcción" value={costoConstruccion} onChange={setCostoConstruccion} prefix="$" step={100000} />
                <InputField label="Costos Indirectos" value={costosIndirectos} onChange={setCostosIndirectos} suffix="% de Const." step={0.5} hint="licencias, honorarios, etc." />
                <InputField label="Otros Gastos" value={otrosGastos} onChange={setOtrosGastos} prefix="$" step={10000} hint="estudios, permisos" />
              </Section>

              <Section title="Ingresos" icon="💰">
                <InputField label="Precio de Venta Total" value={precioVenta} onChange={setPrecioVenta} prefix="$" step={100000} />
                <InputField label="Número de Unidades" value={unidades} onChange={setUnidades} step={1} min={1} />
                <InputField label="Absorción Esperada" value={absorcion} onChange={setAbsorcion} suffix="%" step={5} hint="% del total vendido" />
                <InputField label="Gastos de Venta" value={gastosVenta} onChange={setGastosVenta} suffix="%" step={0.5} hint="comisiones, marketing" />
              </Section>
            </div>

            <div>
              <Section title="Financiamiento" icon="🏦">
                <InputField label="Financiamiento del Terreno" value={creditoTerreno} onChange={setCreditoTerreno} suffix="%" step={5} hint="% que se financia" />
                <InputField label="Tasa de Interés Anual" value={tasaCredito} onChange={setTasaCredito} suffix="%" step={0.25} />
                <InputField label="Plazo del Crédito" value={plazoCredito} onChange={setPlazoCredito} suffix="meses" step={6} />
              </Section>

              <Section title="Evaluación Temporal" icon="⏱️">
                <InputField label="Plazo del Proyecto" value={plazoProyecto} onChange={setPlazoProyecto} suffix="años" step={1} min={1} hint="horizonte total" />
                <InputField label="Tasa de Descuento (WACC)" value={tasaDescuento} onChange={setTasaDescuento} suffix="%" step={0.5} hint="rendimiento mínimo esperado" />
              </Section>

              {/* Resumen rápido */}
              <div style={{ background: "#0f1420", border: "1px solid #2d3348", borderRadius: 12, padding: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#5b8dff", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Vista Rápida</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <KPI label="Costo Total" value={fmtM(calc.costoTotal)} color={azul} />
                  <KPI label="Ingresos Netos" value={fmtM(calc.ingresosNetos)} color={verde} />
                  <KPI label="ROI" value={pct(calc.roi)} color={calc.roi > 20 ? verde : calc.roi > 0 ? "#fbbf24" : rojo} alert={calc.roi > 20 ? "good" : calc.roi < 0 ? "bad" : null} />
                  <KPI label="Utilidad Neta" value={fmtM(calc.utilidadNeta)} color={calc.utilidadNeta >= 0 ? verde : rojo} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: RESULTS ──────────────────────────────────────────────────────── */}
        {tab === "results" && (
          <div>
            {/* KPIs principales */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
              <KPI label="ROI Total" value={pct(calc.roi)} color={calc.roi > 20 ? verde : calc.roi > 0 ? "#fbbf24" : rojo} sub={`${pct(calc.roiAnual)} / año`} alert={calc.roi > 20 ? "good" : calc.roi < 0 ? "bad" : null} />
              <KPI label="ROE (s/ capital)" value={pct(calc.roe)} color={calc.roe > 30 ? verde : calc.roe > 0 ? "#fbbf24" : rojo} sub="Retorno sobre inv. propia" alert={calc.roe > 30 ? "good" : calc.roe < 0 ? "bad" : null} />
              <KPI label="VPN" value={fmtM(calc.vpn)} color={calc.vpn > 0 ? verde : rojo} sub={`Tasa ${tasaDescuento}%`} alert={calc.vpn > 0 ? "good" : "bad"} />
              <KPI label="TIR" value={calc.tir !== null ? pct(calc.tir) : "—"} color={calc.tir > tasaDescuento ? verde : rojo} sub={`Min. aceptable: ${pct(tasaDescuento)}`} alert={calc.tir > tasaDescuento ? "good" : "bad"} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <Section title="Rentabilidad" icon="📈">
                  <KPI label="Utilidad Bruta" value={fmtM(calc.utilidadBruta)} color={calc.utilidadBruta >= 0 ? verde : rojo} />
                  <div style={{ height: 10 }} />
                  <KPI label="Utilidad Neta" value={fmtM(calc.utilidadNeta)} color={calc.utilidadNeta >= 0 ? verde : rojo} sub="Después de gastos de venta" />
                  <div style={{ height: 16 }} />
                  <BarGauge label="Margen Bruto" value={calc.margenBruto} max={50} color="#5b8dff" />
                  <BarGauge label="Margen Neto" value={calc.margenNeto} max={50} color="#a78bfa" />
                  <BarGauge label="ROI Anualizado" value={calc.roiAnual} max={40} color="#34d399" />
                </Section>

                <Section title="Punto de Equilibrio" icon="⚖️">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <KPI label="Unidades mínimas" value={fmt(calc.peUnidades)} color={azul} />
                    <KPI label="Absorción mínima" value={pct(calc.peAbsorcion)} color={calc.peAbsorcion < 80 ? verde : "#fbbf24"} sub="para recuperar inversión" />
                  </div>
                </Section>
              </div>

              <div>
                <Section title="Financiamiento" icon="🏦">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <KPI label="Crédito Obtenido" value={fmtM(calc.montoCredito)} color={azul} />
                    <KPI label="Costo Financiero" value={fmtM(calc.interesTotal)} color="#fbbf24" />
                    <KPI label="Inversión Propia" value={fmtM(calc.inversionPropia)} color={violeta} />
                    <KPI label="PRS" value={`${calc.prs} año${calc.prs !== 1 ? "s" : ""}`} color={calc.prs <= 2 ? verde : calc.prs <= 3 ? "#fbbf24" : rojo} sub="Periodo de recuperación" />
                  </div>
                </Section>

                <Section title="Estructura de Costos" icon="🧱">
                  {calc.costos.map(({ label, val, color }) => (
                    <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #1e2333" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
                        <span style={{ fontSize: 13, color: "#a0a8b8" }}>{label}</span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 13, color: "#e0e2ea", fontWeight: 600 }}>{fmtM(val)}</span>
                        <span style={{ fontSize: 11, color: "#505868", marginLeft: 6 }}>{pct(calc.costoTotal > 0 ? (val / calc.costoTotal) * 100 : 0)}</span>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#c0c5d0" }}>Total Inversión</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#5b8dff" }}>{fmtM(calc.costoTotal)}</span>
                  </div>
                </Section>

                {/* Semáforo de viabilidad */}
                <Section title="Diagnóstico de Viabilidad" icon="🚦">
                  {[
                    { label: "ROI > 20%", ok: calc.roi > 20 },
                    { label: "VPN positivo", ok: calc.vpn > 0 },
                    { label: "TIR > Tasa mínima", ok: calc.tir !== null && calc.tir > tasaDescuento },
                    { label: "Absorción viable (PE < 80%)", ok: calc.peAbsorcion < 80 },
                    { label: "PRS ≤ horizonte del proyecto", ok: calc.prs <= plazoProyecto },
                    { label: "Margen neto > 15%", ok: calc.margenNeto > 15 },
                  ].map(({ label, ok }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderBottom: "1px solid #1a1f2e" }}>
                      <span style={{ fontSize: 16 }}>{ok ? "✅" : "❌"}</span>
                      <span style={{ fontSize: 13, color: ok ? "#a0f0b0" : "#f0a0a0" }}>{label}</span>
                    </div>
                  ))}
                </Section>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB: CASHFLOW ─────────────────────────────────────────────────────── */}
        {tab === "cashflow" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 18 }}>
              <KPI label="Total Ingresos" value={fmtM(calc.ingresosNetos)} color={verde} />
              <KPI label="Total Egresos" value={fmtM(calc.costoTotal)} color={rojo} />
              <KPI label="Flujo Neto" value={fmtM(calc.ingresosNetos - calc.costoTotal)} color={calc.ingresosNetos > calc.costoTotal ? verde : rojo} />
            </div>

            <Section title="Flujo de Caja por Año" icon="💹">
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #2d3348" }}>
                      {["Período", "Ingresos", "Egresos", "Flujo Neto", "Acumulado"].map(h => (
                        <th key={h} style={{ padding: "8px 12px", textAlign: h === "Período" ? "left" : "right", fontSize: 10, fontWeight: 700, color: "#5b8dff", textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {calc.cashflow.map((r) => <CashflowRow key={r.year} {...r} />)}
                  </tbody>
                </table>
              </div>
            </Section>

            {/* Gráfico de barras manual */}
            <Section title="Visualización del Flujo" icon="📊">
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140, padding: "10px 0" }}>
                {calc.cashflow.map(({ year, flujo }) => {
                  const maxAbs = Math.max(...calc.cashflow.map(f => Math.abs(f.flujo)));
                  const h = maxAbs > 0 ? Math.abs(flujo) / maxAbs * 110 : 0;
                  const pos = flujo >= 0;
                  return (
                    <div key={year} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      {pos && <div style={{ height: h, width: "100%", background: "linear-gradient(180deg, #4ade80, #166534)", borderRadius: "4px 4px 0 0", minHeight: 4 }} />}
                      {!pos && <div style={{ height: h, width: "100%", background: "linear-gradient(0deg, #f87171, #7f1d1d)", borderRadius: "0 0 4px 4px", minHeight: 4 }} />}
                      <div style={{ fontSize: 10, color: "#6b7280" }}>Año {year}</div>
                      <div style={{ fontSize: 10, color: pos ? verde : rojo, fontWeight: 600 }}>{pos ? "+" : ""}{fmtM(flujo / 1000)}k</div>
                    </div>
                  );
                })}
              </div>
            </Section>

            <div style={{ background: "#1c2130", border: "1px solid #252b3b", borderRadius: 10, padding: 16, marginTop: 4 }}>
              <div style={{ fontSize: 11, color: "#5b8dff", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>⚠️ Supuestos del Modelo</div>
              <p style={{ margin: 0, fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
                La inversión se distribuye en los primeros 2 años. Los ingresos se reconocen a partir del año 2 de forma lineal. El VPN y TIR se calculan con flujos anuales simplificados. Para proyectos con mayor complejidad, se recomienda un modelo mensual con curvas S de construcción y ventas escalonadas.
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
