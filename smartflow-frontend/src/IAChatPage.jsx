import { useState, useEffect, useRef } from "react";

const API = "http://localhost:3001";
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

// ── Sugerencias rápidas ────────────────────────────────────────
const sugerencias = [
  "¿Cuántos clientes tengo registrados?",
  "Muéstrame los clientes de Bogotá",
  "¿Cuántas campañas he creado?",
  "¿Qué clientes están activos?",
  "Muéstrame los prospectos",
  "¿Cuál fue la última campaña generada?",
];

// ── Función principal: IA interpreta y consulta ────────────────
async function procesarPregunta(pregunta, contextoData) {
  // Paso 1: IA decide qué consulta hacer
  const sistemaPrompt = `Eres un asistente de marketing digital que ayuda a consultar una base de datos MySQL.
Tienes acceso a estos datos del sistema SmartFlow AI:

CLIENTES (${contextoData.totalClientes} registrados):
${JSON.stringify(contextoData.clientes.slice(0, 10), null, 2)}

CAMPAÑAS (${contextoData.totalCampanas} registradas):
${JSON.stringify(contextoData.campanas.slice(0, 5), null, 2)}

MÉTRICAS:
- Total clientes: ${contextoData.totalClientes}
- Total campañas: ${contextoData.totalCampanas}
- Emails enviados: ${contextoData.emailsEnviados}
- SMS enviados: ${contextoData.smsEnviados}

Responde en español de forma clara y concisa. Si te piden una lista, muéstrala con viñetas.
Si te preguntan números, da el número exacto. Sé útil y profesional.
Máximo 150 palabras en tu respuesta.`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: sistemaPrompt },
        { role: "user", content: pregunta }
      ],
      max_tokens: 300
    })
  });

  const data = await res.json();
  return data.choices[0].message.content;
}

// ── Componente de mensaje ──────────────────────────────────────
function Mensaje({ msg }) {
  const esUsuario = msg.rol === "usuario";
  return (
    <div style={{
      display: "flex",
      justifyContent: esUsuario ? "flex-end" : "flex-start",
      marginBottom: 16,
      animation: "fadeIn 0.3s ease"
    }}>
      {!esUsuario && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, marginRight: 10, alignSelf: "flex-end"
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: "70%",
        background: esUsuario ? "#6366F1" : "#fff",
        color: esUsuario ? "#fff" : "#1E293B",
        borderRadius: esUsuario ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
        padding: "12px 16px",
        fontSize: 13,
        lineHeight: 1.6,
        boxShadow: esUsuario ? "none" : "0 1px 3px rgba(0,0,0,0.07)",
        whiteSpace: "pre-wrap"
      }}>
        {msg.texto}
        {msg.tiempo && (
          <div style={{
            fontSize: 10, marginTop: 6, opacity: 0.6,
            textAlign: esUsuario ? "right" : "left"
          }}>{msg.tiempo}</div>
        )}
      </div>
      {esUsuario && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #10B981, #059669)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, marginLeft: 10, alignSelf: "flex-end",
          color: "#fff", fontWeight: 700, fontSize: 12
        }}>P</div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <div style={{
        width: 32, height: 32, borderRadius: "50%",
        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
      }}>🤖</div>
      <div style={{
        background: "#fff", borderRadius: "16px 16px 16px 4px",
        padding: "12px 16px", boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
        display: "flex", gap: 4, alignItems: "center"
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%", background: "#94A3B8",
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Página principal ───────────────────────────────────────────
export default function IAChatPage() {
  const [mensajes, setMensajes] = useState([
    {
      rol: "asistente",
      texto: "¡Hola! Soy tu asistente de SmartFlow AI 🤖\n\nPuedo consultarte información sobre tus clientes, campañas y métricas en tiempo real. ¿Qué quieres saber?",
      tiempo: "Ahora"
    }
  ]);
  const [input, setInput] = useState("");
  const [cargando, setCargando] = useState(false);
  const [contexto, setContexto] = useState(null);
  const bottomRef = useRef(null);

  // Cargar datos de contexto al inicio
  useEffect(() => {
    const cargarContexto = async () => {
      try {
        const [clientes, campanas, dashboard] = await Promise.all([
          fetch(`${API}/clientes`).then(r => r.json()),
          fetch(`${API}/campanas`).then(r => r.json()),
          fetch(`${API}/dashboard`).then(r => r.json()),
        ]);
        setContexto({
          clientes,
          campanas,
          totalClientes: dashboard.total_clientes,
          totalCampanas: dashboard.total_campanas,
          emailsEnviados: dashboard.emails_enviados,
          smsEnviados: dashboard.sms_enviados,
        });
      } catch {
        console.error("Error cargando contexto");
      }
    };
    cargarContexto();
  }, []);

  // Auto-scroll al último mensaje
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, cargando]);

  const ahora = () => new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });

  const enviar = async (texto) => {
    const pregunta = texto || input.trim();
    if (!pregunta || cargando) return;
    setInput("");

    const msgUsuario = { rol: "usuario", texto: pregunta, tiempo: ahora() };
    setMensajes(prev => [...prev, msgUsuario]);
    setCargando(true);

    try {
      if (!contexto) throw new Error("Cargando datos...");
      const respuesta = await procesarPregunta(pregunta, contexto);
      setMensajes(prev => [...prev, {
        rol: "asistente",
        texto: respuesta,
        tiempo: ahora()
      }]);
    } catch (e) {
      setMensajes(prev => [...prev, {
        rol: "asistente",
        texto: "Lo siento, hubo un error al procesar tu pregunta. Verifica que el API esté corriendo.",
        tiempo: ahora()
      }]);
    } finally {
      setCargando(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  };

  return (
    <div style={{
      padding: "32px 36px", fontFamily: "'Inter', sans-serif",
      background: "#F8F9FC", minHeight: "100vh",
      display: "flex", flexDirection: "column"
    }}>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>IA Chat</h1>
          {contexto && (
            <span style={{
              background: "#D1FAE5", color: "#065F46", padding: "3px 10px",
              borderRadius: 20, fontSize: 11, fontWeight: 600
            }}>● Conectado</span>
          )}
        </div>
        <p style={{ margin: 0, color: "#94A3B8", fontSize: 13 }}>
          Consulta tus datos en lenguaje natural — clientes, campañas y métricas en tiempo real
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 20, flex: 1 }}>

        {/* Chat */}
        <div style={{
          background: "#fff", borderRadius: 14,
          boxShadow: "0 1px 3px rgba(0,0,0,0.07)",
          display: "flex", flexDirection: "column", height: "calc(100vh - 220px)"
        }}>

          {/* Mensajes */}
          <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
            {mensajes.map((msg, i) => <Mensaje key={i} msg={msg} />)}
            {cargando && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: "16px 24px", borderTop: "1px solid #F1F5F9",
            display: "flex", gap: 10, alignItems: "flex-end"
          }}>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Escribe tu pregunta... (Enter para enviar)"
              rows={1}
              style={{
                flex: 1, padding: "10px 14px", borderRadius: 10,
                border: "1px solid #E2E8F0", fontSize: 13,
                fontFamily: "inherit", resize: "none", outline: "none",
                color: "#1E293B", lineHeight: 1.5,
                transition: "border-color 0.15s"
              }}
            />
            <button
              onClick={() => enviar()}
              disabled={!input.trim() || cargando}
              style={{
                background: input.trim() && !cargando ? "#6366F1" : "#E2E8F0",
                color: input.trim() && !cargando ? "#fff" : "#94A3B8",
                border: "none", borderRadius: 10, width: 42, height: 42,
                cursor: input.trim() && !cargando ? "pointer" : "not-allowed",
                fontSize: 18, transition: "all 0.15s", flexShrink: 0
              }}
            >➤</button>
          </div>
        </div>

        {/* Panel lateral */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Sugerencias */}
          <div style={{
            background: "#fff", borderRadius: 14, padding: "20px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
          }}>
            <p style={{
              margin: "0 0 12px", fontSize: 11, fontWeight: 600,
              color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.08em"
            }}>💡 Preguntas rápidas</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {sugerencias.map((s, i) => (
                <button key={i} onClick={() => enviar(s)} disabled={cargando} style={{
                  background: "#F8F9FC", border: "1px solid #E2E8F0",
                  borderRadius: 8, padding: "8px 12px", fontSize: 12,
                  color: "#475569", cursor: cargando ? "not-allowed" : "pointer",
                  textAlign: "left", fontFamily: "inherit", lineHeight: 1.4,
                  transition: "all 0.15s", opacity: cargando ? 0.6 : 1
                }}>{s}</button>
              ))}
            </div>
          </div>

          {/* Contexto cargado */}
          {contexto && (
            <div style={{
              background: "#fff", borderRadius: 14, padding: "20px",
              boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
            }}>
              <p style={{
                margin: "0 0 12px", fontSize: 11, fontWeight: 600,
                color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.08em"
              }}>📊 Datos cargados</p>
              {[
                { label: "Clientes", value: contexto.totalClientes, color: "#6366F1" },
                { label: "Campañas", value: contexto.totalCampanas, color: "#F59E0B" },
                { label: "Emails", value: contexto.emailsEnviados, color: "#10B981" },
                { label: "SMS", value: contexto.smsEnviados, color: "#8B5CF6" },
              ].map(item => (
                <div key={item.label} style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", padding: "8px 0",
                  borderBottom: "1px solid #F1F5F9"
                }}>
                  <span style={{ fontSize: 12, color: "#64748B" }}>{item.label}</span>
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 14,
                    fontWeight: 700, color: item.color
                  }}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
      `}</style>
    </div>
  );
}
