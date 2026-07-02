import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import ClientesPage from "./ClientesPage";
import CampanasPage from "./CampanasPage";
import ReportesPage from "./ReportesPage";

// ── Datos de demo ─────────────────────────────────────────────
const campaignData = [
  { mes: "Feb", emails: 240, sms: 180 },
  { mes: "Mar", emails: 380, sms: 290 },
  { mes: "Abr", emails: 510, sms: 340 },
  { mes: "May", emails: 420, sms: 310 },
  { mes: "Jun", emails: 680, sms: 490 },
  { mes: "Jul", emails: 820, sms: 610 },
];

const segmentData = [
  { name: "Zona Centro", value: 38 },
  { name: "Zona Regional", value: 42 },
  { name: "Prospecto", value: 20 },
];

const recentCampaigns = [
  { id: 1, nombre: "Campaña Andrea Torres", segmento: "Zona Regional", estado: "completada", emails: 1, fecha: "2026-07-02" },
  { id: 2, nombre: "Promo Curso IA – Bogotá", segmento: "Zona Centro", estado: "enviando", emails: 48, fecha: "2026-07-01" },
  { id: 3, nombre: "Reactivación clientes", segmento: "Zona Regional", estado: "borrador", emails: 0, fecha: "2026-06-30" },
];

const COLORS = ["#6366F1", "#10B981", "#F59E0B"];

// ── Hook contador animado ──────────────────────────────────────
function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

// ── Componentes compartidos ────────────────────────────────────
function StatCard({ label, value, sub, color, icon }) {
  const count = useCountUp(value);
  return (
    <div style={{
      background: "#fff", borderRadius: 14, padding: "22px 24px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
      display: "flex", flexDirection: "column", gap: 8,
      borderTop: `3px solid ${color}`
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#64748B", letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</span>
        <span style={{ fontSize: 20 }}>{icon}</span>
      </div>
      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 32, fontWeight: 700, color: "#0F172A", lineHeight: 1 }}>
        {count.toLocaleString()}
      </span>
      <span style={{ fontSize: 12, color: "#94A3B8" }}>{sub}</span>
    </div>
  );
}

function Badge({ estado }) {
  const map = {
    completada: { bg: "#D1FAE5", color: "#065F46" },
    enviando:   { bg: "#EDE9FE", color: "#4C1D95" },
    borrador:   { bg: "#F1F5F9", color: "#475569" },
    error:      { bg: "#FEE2E2", color: "#991B1B" },
  };
  const s = map[estado] || map.borrador;
  return (
    <span style={{
      background: s.bg, color: s.color, padding: "2px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 600
    }}>{s.label || estado}</span>
  );
}

// ── Dashboard ──────────────────────────────────────────────────
function Dashboard() {
  return (
    <div style={{ padding: "32px 36px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Dashboard</h1>
          <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>Resumen en tiempo real · SmartFlow AI</p>
        </div>
        <button style={{
          background: "#6366F1", color: "#fff", border: "none",
          borderRadius: 8, padding: "10px 18px", fontSize: 13,
          fontWeight: 600, cursor: "pointer", fontFamily: "inherit"
        }}>⚡ Nueva campaña</button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Emails enviados"  value={1440} sub="↑ 18% vs mes anterior" color="#6366F1" icon="✉️" />
        <StatCard label="SMS enviados"     value={1050} sub="↑ 12% vs mes anterior" color="#10B981" icon="💬" />
        <StatCard label="Campañas activas" value={7}    sub="3 completadas este mes" color="#F59E0B" icon="📢" />
        <StatCard label="Clientes activos" value={3}    sub="2 prospectos nuevos"    color="#8B5CF6" icon="👥" />
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 28 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.07)" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Envíos por mes</h2>
          <p style={{ margin: "0 0 20px", fontSize: 12, color: "#94A3B8" }}>Emails y SMS — últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={campaignData} barSize={14} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: 12 }} />
              <Bar dataKey="emails" fill="#6366F1" radius={[4,4,0,0]} name="Emails" />
              <Bar dataKey="sms"    fill="#10B981" radius={[4,4,0,0]} name="SMS" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.07)" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Segmentos</h2>
          <p style={{ margin: "0 0 16px", fontSize: 12, color: "#94A3B8" }}>Distribución de clientes</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={segmentData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {segmentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, border: "none", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {segmentData.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i], flexShrink: 0 }} />
                <span style={{ color: "#64748B", flex: 1 }}>{s.name}</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, color: "#0F172A" }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Campañas recientes */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.07)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#0F172A" }}>Campañas recientes</h2>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94A3B8" }}>Generadas por IA</p>
          </div>
          <button style={{
            background: "transparent", border: "1px solid #E2E8F0",
            borderRadius: 6, padding: "6px 12px", fontSize: 12,
            color: "#64748B", cursor: "pointer", fontFamily: "inherit"
          }}>Ver todas →</button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Campaña", "Segmento", "Emails", "Fecha", "Estado"].map(h => (
                <th key={h} style={{
                  textAlign: "left", padding: "8px 12px", fontSize: 11,
                  fontWeight: 600, color: "#94A3B8", letterSpacing: "0.06em",
                  textTransform: "uppercase", borderBottom: "1px solid #F1F5F9"
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentCampaigns.map((c, i) => (
              <tr key={c.id} style={{ background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                <td style={{ padding: "12px", fontSize: 13, fontWeight: 600, color: "#1E293B" }}>{c.nombre}</td>
                <td style={{ padding: "12px", fontSize: 12, color: "#64748B" }}>{c.segmento}</td>
                <td style={{ padding: "12px", fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#6366F1", fontWeight: 600 }}>{c.emails}</td>
                <td style={{ padding: "12px", fontSize: 12, color: "#94A3B8" }}>{c.fecha}</td>
                <td style={{ padding: "12px" }}><Badge estado={c.estado} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Navegación ─────────────────────────────────────────────────
const navItems = [
  { icon: "⊞", label: "Dashboard" },
  { icon: "👥", label: "Clientes" },
  { icon: "📢", label: "Campañas" },
  { icon: "⚡", label: "Automatización" },
  { icon: "📊", label: "Reportes" },
  { icon: "🤖", label: "IA Chat" },
];

// ── App principal ──────────────────────────────────────────────
export default function App() {
  const [activeNav, setActiveNav] = useState("Dashboard");

  const renderPage = () => {
    switch (activeNav) {
      case "Dashboard":      return <Dashboard />;
      case "Clientes":       return <ClientesPage />;
      case "Campañas": return <CampanasPage />;
      case "Automatización": return <div style={{ padding: 40, color: "#94A3B8" }}>Automatización — próximamente</div>;
      case "Reportes": return <ReportesPage />;
      case "IA Chat":        return <div style={{ padding: 40, color: "#94A3B8" }}>IA Chat — próximamente</div>;
      default:               return <Dashboard />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Inter', sans-serif", background: "#F8F9FC" }}>

      {/* Sidebar */}
      <aside style={{
        width: 220, background: "#0F172A", display: "flex",
        flexDirection: "column", padding: "0 0 24px",
        position: "fixed", height: "100vh", zIndex: 10
      }}>
        {/* Logo */}
        <div style={{ padding: "28px 24px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, background: "#6366F1", borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
            }}>⚡</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>SmartFlow</div>
              <div style={{ color: "#6366F1", fontSize: 10, fontWeight: 600, letterSpacing: "0.1em" }}>AI PLATFORM</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {navItems.map(item => (
            <button key={item.label} onClick={() => setActiveNav(item.label)} style={{
              display: "flex", alignItems: "center", gap: 10,
              width: "100%", padding: "10px 12px", borderRadius: 8,
              background: activeNav === item.label ? "rgba(99,102,241,0.15)" : "transparent",
              border: "none", cursor: "pointer", marginBottom: 2,
              color: activeNav === item.label ? "#818CF8" : "#94A3B8",
              fontFamily: "inherit", fontSize: 13,
              fontWeight: activeNav === item.label ? 600 : 400,
              textAlign: "left", transition: "all 0.15s"
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
              {activeNav === item.label && (
                <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#6366F1" }} />
              )}
            </button>
          ))}
        </nav>

        {/* Usuario */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontSize: 13, fontWeight: 700
            }}>P</div>
            <div>
              <div style={{ color: "#E2E8F0", fontSize: 12, fontWeight: 600 }}>paola</div>
              <div style={{ color: "#475569", fontSize: 10 }}>Admin · Free</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Contenido */}
      <main style={{ marginLeft: 220, flex: 1 }}>
        {renderPage()}
      </main>
    </div>
  );
}
