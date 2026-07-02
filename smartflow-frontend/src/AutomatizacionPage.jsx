import { useState, useEffect } from "react";

const pasos = [
  {
    id: 1,
    icono: "🌐",
    titulo: "Webhook",
    descripcion: "Recibe datos del cliente desde cualquier formulario o sistema externo",
    color: "#6366F1",
    tag: "Trigger",
    detalle: "POST http://localhost:5678/webhook/nuevo-cliente",
  },
  {
    id: 2,
    icono: "🗄️",
    titulo: "Guardar en MySQL",
    descripcion: "Inserta el cliente en la base de datos multi-tenant con empresa_id",
    color: "#3B82F6",
    tag: "Database",
    detalle: "INSERT INTO clientes (empresa_id, nombre, email, telefono, ciudad)",
  },
  {
    id: 3,
    icono: "🎯",
    titulo: "Clasificar cliente",
    descripcion: "Asigna segmento automáticamente según ciudad e intereses",
    color: "#8B5CF6",
    tag: "Logic",
    detalle: "ciudad === 'Bogotá' ? 'Zona Centro' : 'Zona Regional'",
  },
  {
    id: 4,
    icono: "🤖",
    titulo: "Groq IA genera mensaje",
    descripcion: "LLaMA 3.3 70B genera asunto, email, SMS y CTA personalizados",
    color: "#EC4899",
    tag: "AI",
    detalle: "Model: llama-3.3-70b-versatile · Compatible con OpenAI API",
  },
  {
    id: 5,
    icono: "✉️",
    titulo: "Mailgun envía email",
    descripcion: "Envía el email personalizado al cliente con el contenido generado por IA",
    color: "#F59E0B",
    tag: "Email",
    detalle: "POST api.mailgun.net/v3/{domain}/messages",
  },
  {
    id: 6,
    icono: "💬",
    titulo: "SMS vía Infobip",
    descripcion: "Envía el SMS de seguimiento al número telefónico del cliente",
    color: "#10B981",
    tag: "SMS",
    detalle: "POST api.infobip.com/sms/2/text/advanced",
  },
  {
    id: 7,
    icono: "📊",
    titulo: "Guardar resultado",
    descripcion: "Registra el envío en la tabla campanas y actualiza el dashboard",
    color: "#06B6D4",
    tag: "Database",
    detalle: "INSERT INTO campanas + UPDATE envios SET estado='enviado'",
  },
];

const stats = [
  { label: "Nodos en el flujo", value: "7", icon: "⚡" },
  { label: "Tiempo promedio", value: "~3s", icon: "⏱️" },
  { label: "APIs integradas", value: "4", icon: "🔌" },
  { label: "Tasa de éxito", value: "98%", icon: "✅" },
];

export default function AutomatizacionPage() {
  const [pasoActivo, setPasoActivo] = useState(null);
  const [animando, setAnimando] = useState(false);
  const [pasoAnimado, setPasoAnimado] = useState(0);

  const iniciarDemo = () => {
    setAnimando(true);
    setPasoAnimado(0);
    let i = 0;
    const intervalo = setInterval(() => {
      i++;
      setPasoAnimado(i);
      if (i >= pasos.length) {
        clearInterval(intervalo);
        setTimeout(() => {
          setAnimando(false);
          setPasoAnimado(0);
        }, 1500);
      }
    }, 600);
  };

  return (
    <div style={{ padding: "32px 36px", fontFamily: "'Inter', sans-serif", background: "#F8F9FC", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Automatización</h1>
          <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>
            Flujo completo de marketing automatizado con n8n e IA
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={iniciarDemo}
            disabled={animando}
            style={{
              background: animando ? "#EDE9FE" : "#6366F1",
              color: animando ? "#6366F1" : "#fff",
              border: "none", borderRadius: 8, padding: "10px 18px",
              fontSize: 13, fontWeight: 600, cursor: animando ? "not-allowed" : "pointer",
              fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6,
              transition: "all 0.2s"
            }}
          >
            {animando ? "▶ Ejecutando..." : "▶ Simular flujo"}
          </button>
          <a
            href="http://localhost:5678"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: "#fff", color: "#64748B",
              border: "1px solid #E2E8F0", borderRadius: 8,
              padding: "10px 18px", fontSize: 13, fontWeight: 500,
              textDecoration: "none", display: "flex", alignItems: "center", gap: 6
            }}
          >
            🔗 Abrir n8n
          </a>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} style={{
            background: "#fff", borderRadius: 12, padding: "16px 20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
            display: "flex", alignItems: "center", gap: 14
          }}>
            <span style={{ fontSize: 24 }}>{s.icon}</span>
            <div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: "#0F172A" }}>
                {s.value}
              </div>
              <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Diagrama del flujo */}
      <div style={{
        background: "#fff", borderRadius: 14, padding: "32px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.07)", marginBottom: 24
      }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
            Flujo de automatización
          </h2>
          <p style={{ margin: 0, fontSize: 12, color: "#94A3B8" }}>
            Haz clic en un nodo para ver sus detalles · Usa "Simular flujo" para ver la ejecución
          </p>
        </div>

        {/* Nodos */}
        <div style={{ display: "flex", alignItems: "center", gap: 0, overflowX: "auto", paddingBottom: 8 }}>
          {pasos.map((paso, i) => (
            <div key={paso.id} style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>

              {/* Nodo */}
              <div
                onClick={() => setPasoActivo(pasoActivo?.id === paso.id ? null : paso)}
                style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  gap: 10, cursor: "pointer", padding: "8px 4px",
                  transition: "transform 0.2s",
                  transform: pasoActivo?.id === paso.id ? "translateY(-4px)" : "none"
                }}
              >
                {/* Círculo del nodo */}
                <div style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: animando && pasoAnimado >= paso.id
                    ? paso.color
                    : pasoActivo?.id === paso.id
                      ? paso.color
                      : "#F1F5F9",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, transition: "all 0.4s",
                  boxShadow: animando && pasoAnimado >= paso.id
                    ? `0 0 20px ${paso.color}60`
                    : pasoActivo?.id === paso.id
                      ? `0 0 16px ${paso.color}50`
                      : "none",
                  border: `2px solid ${pasoActivo?.id === paso.id || (animando && pasoAnimado >= paso.id) ? paso.color : "#E2E8F0"}`
                }}>
                  {paso.icono}
                </div>

                {/* Tag */}
                <span style={{
                  fontSize: 9, fontWeight: 700, letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: pasoActivo?.id === paso.id || (animando && pasoAnimado >= paso.id) ? paso.color : "#94A3B8",
                  transition: "color 0.4s"
                }}>{paso.tag}</span>

                {/* Título */}
                <span style={{
                  fontSize: 11, fontWeight: 600, color: "#1E293B",
                  textAlign: "center", maxWidth: 80, lineHeight: 1.3
                }}>{paso.titulo}</span>
              </div>

              {/* Flecha conectora */}
              {i < pasos.length - 1 && (
                <div style={{
                  display: "flex", alignItems: "center",
                  padding: "0 4px", marginBottom: 28
                }}>
                  <div style={{
                    width: 32, height: 2,
                    background: animando && pasoAnimado > paso.id
                      ? pasos[i].color
                      : "#E2E8F0",
                    transition: "background 0.4s",
                    position: "relative"
                  }}>
                    <div style={{
                      position: "absolute", right: -4, top: -4,
                      width: 0, height: 0,
                      borderTop: "5px solid transparent",
                      borderBottom: "5px solid transparent",
                      borderLeft: `6px solid ${animando && pasoAnimado > paso.id ? pasos[i].color : "#E2E8F0"}`,
                      transition: "border-color 0.4s"
                    }} />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Detalle del nodo seleccionado */}
      {pasoActivo && (
        <div style={{
          background: "#fff", borderRadius: 14, padding: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
          borderLeft: `4px solid ${pasoActivo.color}`,
          marginBottom: 24, animation: "fadeIn 0.2s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: `${pasoActivo.color}15`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22
            }}>{pasoActivo.icono}</div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
                {pasoActivo.titulo}
              </h3>
              <span style={{
                fontSize: 11, fontWeight: 600, color: pasoActivo.color,
                textTransform: "uppercase", letterSpacing: "0.08em"
              }}>{pasoActivo.tag}</span>
            </div>
          </div>
          <p style={{ margin: "0 0 12px", fontSize: 13, color: "#475569", lineHeight: 1.6 }}>
            {pasoActivo.descripcion}
          </p>
          <div style={{
            background: "#0F172A", borderRadius: 8, padding: "12px 16px",
            fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#818CF8"
          }}>
            {pasoActivo.detalle}
          </div>
        </div>
      )}

      {/* Código del flujo */}
      <div style={{
        background: "#0F172A", borderRadius: 14, padding: "28px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#E2E8F0" }}>
              Resumen del flujo
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: "#475569" }}>
              Configurado y ejecutándose en n8n self-hosted (Docker)
            </p>
          </div>
          <div style={{
            background: "#10B981", color: "#fff", padding: "4px 12px",
            borderRadius: 20, fontSize: 11, fontWeight: 600,
            display: "flex", alignItems: "center", gap: 6
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff", animation: "pulse 2s infinite" }} />
            Activo
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Trigger", value: "Webhook POST /nuevo-cliente", color: "#6366F1" },
            { label: "Base de datos", value: "MySQL 8 · smartflow_ai", color: "#3B82F6" },
            { label: "IA", value: "Groq · LLaMA 3.3 70B", color: "#EC4899" },
            { label: "Email", value: "Mailgun sandbox", color: "#F59E0B" },
          ].map(item => (
            <div key={item.label} style={{
              background: "rgba(255,255,255,0.04)", borderRadius: 8,
              padding: "14px 16px", borderLeft: `3px solid ${item.color}`
            }}>
              <p style={{ margin: "0 0 4px", fontSize: 10, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {item.label}
              </p>
              <p style={{ margin: 0, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#E2E8F0" }}>
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}
