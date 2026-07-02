import { useState, useEffect } from "react";

const API = "http://localhost:3001";

const card = {
  background: "#fff", borderRadius: 14, padding: "24px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
};

export default function ReportesPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [descargando, setDescargando] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch(`${API}/dashboard`)
      .then(r => r.json())
      .then(data => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const descargar = async (tipo) => {
    setDescargando(tipo);
    try {
      const res = await fetch(`${API}/reportes/${tipo}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `smartflow-reporte.${tipo === "pdf" ? "pdf" : "xlsx"}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Reporte ${tipo.toUpperCase()} descargado correctamente`);
    } catch {
      showToast(`Error generando el reporte ${tipo.toUpperCase()}`, "error");
    } finally {
      setDescargando(null);
    }
  };

  return (
    <div style={{ padding: "32px 36px", fontFamily: "'Inter', sans-serif", background: "#F8F9FC", minHeight: "100vh" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 200,
          background: toast.type === "error" ? "#EF4444" : "#10B981",
          color: "#fff", padding: "12px 20px", borderRadius: 10,
          fontSize: 13, fontWeight: 600, boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
        }}>{toast.msg}</div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Reportes</h1>
        <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>
          Exporta tus datos de campañas y clientes
        </p>
      </div>

      {/* Botones de exportación */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>

        {/* PDF */}
        <div style={{
          ...card, display: "flex", flexDirection: "column", alignItems: "center",
          padding: "36px 24px", gap: 16, border: "2px solid transparent",
          cursor: "pointer", transition: "border-color 0.2s",
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: "linear-gradient(135deg, #EF4444, #F87171)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28
          }}>📄</div>
          <div style={{ textAlign: "center" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
              Exportar PDF
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: "#94A3B8", lineHeight: 1.5 }}>
              Reporte completo con resumen de clientes y campañas, listo para presentar
            </p>
          </div>
          <button
            onClick={() => descargar("pdf")}
            disabled={descargando === "pdf"}
            style={{
              background: descargando === "pdf" ? "#FEE2E2" : "#EF4444",
              color: descargando === "pdf" ? "#EF4444" : "#fff",
              border: "none", borderRadius: 8, padding: "10px 24px",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit", transition: "all 0.15s"
            }}
          >
            {descargando === "pdf" ? "Generando..." : "⬇ Descargar PDF"}
          </button>
        </div>

        {/* Excel */}
        <div style={{
          ...card, display: "flex", flexDirection: "column", alignItems: "center",
          padding: "36px 24px", gap: 16
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: "linear-gradient(135deg, #10B981, #34D399)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28
          }}>📊</div>
          <div style={{ textAlign: "center" }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
              Exportar Excel
            </h3>
            <p style={{ margin: 0, fontSize: 12, color: "#94A3B8", lineHeight: 1.5 }}>
              Dos hojas de cálculo: clientes y campañas con todos sus datos, listas para analizar
            </p>
          </div>
          <button
            onClick={() => descargar("excel")}
            disabled={descargando === "excel"}
            style={{
              background: descargando === "excel" ? "#D1FAE5" : "#10B981",
              color: descargando === "excel" ? "#10B981" : "#fff",
              border: "none", borderRadius: 8, padding: "10px 24px",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit", transition: "all 0.15s"
            }}
          >
            {descargando === "excel" ? "Generando..." : "⬇ Descargar Excel"}
          </button>
        </div>
      </div>

      {/* Métricas */}
      {!loading && stats && (
        <div style={card}>
          <h2 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
            Resumen actual
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {[
              { label: "Clientes", value: stats.total_clientes, icon: "👥", color: "#6366F1" },
              { label: "Campañas", value: stats.total_campanas, icon: "📢", color: "#F59E0B" },
              { label: "Emails enviados", value: stats.emails_enviados, icon: "✉️", color: "#10B981" },
              { label: "SMS enviados", value: stats.sms_enviados, icon: "💬", color: "#8B5CF6" },
            ].map(s => (
              <div key={s.label} style={{
                background: "#F8F9FC", borderRadius: 12, padding: "20px",
                borderLeft: `3px solid ${s.color}`, textAlign: "center"
              }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 28,
                  fontWeight: 700, color: "#0F172A", lineHeight: 1
                }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
