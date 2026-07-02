import { useState, useEffect } from "react";

const API = "http://localhost:3001";
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
// ── Estilos base ───────────────────────────────────────────────
const card = {
  background: "#fff", borderRadius: 14, padding: "24px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
};

const btnPrimary = {
  background: "#6366F1", color: "#fff", border: "none",
  borderRadius: 8, padding: "10px 18px", fontSize: 13,
  fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
  display: "flex", alignItems: "center", gap: 6
};

const btnSecondary = {
  background: "#fff", color: "#64748B",
  border: "1px solid #E2E8F0", borderRadius: 8,
  padding: "9px 16px", fontSize: 13, fontWeight: 500,
  cursor: "pointer", fontFamily: "inherit",
  display: "flex", alignItems: "center", gap: 6
};

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 8,
  border: "1px solid #E2E8F0", fontSize: 13, fontFamily: "inherit",
  outline: "none", color: "#1E293B", boxSizing: "border-box",
  transition: "border-color 0.15s"
};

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
      background: s.bg, color: s.color, padding: "3px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 600,
      textTransform: "capitalize"
    }}>{estado}</span>
  );
}

// ── Generador IA ───────────────────────────────────────────────
function GeneradorIA({ onGuardar }) {
  const [prompt, setPrompt] = useState("");
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const ejemplos = [
    "Quiero enviar una campaña para promocionar nuestro nuevo curso de IA a clientes de Bogotá",
    "Campaña de reactivación para clientes que no han comprado en 30 días",
    "Promoción de fin de año para todos nuestros clientes activos",
  ];

  const generar = async () => {
    if (!prompt.trim()) { setError("Escribe una descripción de tu campaña"); return; }
    setLoading(true); setError(""); setResultado(null); setGuardado(false);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{
            role: "user",
            content: `Eres un experto en marketing digital latinoamericano. 
El usuario quiere crear una campaña con esta descripción: "${prompt}"

Genera contenido de campaña profesional y devuelve SOLO un JSON válido con exactamente estos campos:
{
  "asunto_email": "asunto atractivo de máximo 60 caracteres",
  "cuerpo_email": "cuerpo del email en HTML simple con saltos de línea, máximo 200 palabras",
  "mensaje_sms": "mensaje SMS de máximo 160 caracteres",
  "cta": "texto del botón de llamada a la acción",
  "tono": "formal|cercano|urgente|inspiracional"
}

No incluyas markdown, no incluyas backticks, solo el JSON puro.`
          }]
        })
      });

      const data = await res.json();
      const content = data.choices[0].message.content;
      const clean = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const campaign = JSON.parse(clean);
      setResultado(campaign);
    } catch (e) {
      setError("Error generando la campaña. Verifica tu API key de Groq.");
    } finally {
      setLoading(false);
    }
  };

  const guardarCampana = async () => {
    if (!resultado) return;
    setGuardando(true);
    try {
      await fetch(`${API}/campanas/crear`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: prompt.slice(0, 80),
          prompt_usuario: prompt,
          ...resultado
        })
      });
      setGuardado(true);
      onGuardar?.();
    } catch {
      setError("Error guardando la campaña");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

      {/* Panel izquierdo — Prompt */}
      <div style={card}>
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>
            ⚡ Generador con IA
          </h2>
          <p style={{ margin: 0, fontSize: 12, color: "#94A3B8" }}>
            Describe tu campaña y la IA genera todo el contenido
          </p>
        </div>

        {/* Ejemplos */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", margin: "0 0 8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Ejemplos rápidos
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {ejemplos.map((e, i) => (
              <button key={i} onClick={() => setPrompt(e)} style={{
                background: "#F8F9FC", border: "1px solid #E2E8F0",
                borderRadius: 8, padding: "8px 12px", fontSize: 12,
                color: "#475569", cursor: "pointer", textAlign: "left",
                fontFamily: "inherit", lineHeight: 1.4,
                transition: "all 0.15s"
              }}>💡 {e}</button>
            ))}
          </div>
        </div>

        {/* Textarea */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 6 }}>
            Describe tu campaña
          </label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ej: Quiero enviar una campaña para promocionar nuestro nuevo servicio de automatización a clientes de Bogotá que no han comprado en el último mes..."
            rows={5}
            style={{
              ...inputStyle, resize: "vertical", lineHeight: 1.6,
              fontFamily: "inherit"
            }}
          />
        </div>

        {error && (
          <div style={{
            background: "#FEE2E2", color: "#991B1B", padding: "10px 14px",
            borderRadius: 8, fontSize: 12, marginBottom: 16
          }}>{error}</div>
        )}

        <button onClick={generar} disabled={loading} style={{
          ...btnPrimary, width: "100%", justifyContent: "center",
          opacity: loading ? 0.8 : 1, fontSize: 14
        }}>
          {loading ? (
            <>
              <span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>⟳</span>
              Generando con IA...
            </>
          ) : "✨ Generar campaña"}
        </button>
      </div>

      {/* Panel derecho — Resultado */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {!resultado && !loading && (
          <div style={{
            ...card, flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", minHeight: 300,
            border: "2px dashed #E2E8F0"
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🤖</div>
            <p style={{ color: "#94A3B8", fontSize: 14, margin: 0, textAlign: "center" }}>
              El contenido de tu campaña<br />aparecerá aquí
            </p>
          </div>
        )}

        {loading && (
          <div style={{
            ...card, flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", minHeight: 300
          }}>
            <div style={{ fontSize: 40, marginBottom: 16, animation: "pulse 1.5s ease-in-out infinite" }}>⚡</div>
            <p style={{ color: "#6366F1", fontSize: 14, fontWeight: 600, margin: 0 }}>
              Generando con Groq AI...
            </p>
            <p style={{ color: "#94A3B8", fontSize: 12, margin: "8px 0 0" }}>
              Llama 3.3 · 70B parámetros
            </p>
          </div>
        )}

        {resultado && (
          <>
            {/* Asunto */}
            <div style={card}>
              <p style={{ margin: "0 0 6px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                ✉️ Asunto del email
              </p>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0F172A" }}>{resultado.asunto_email}</p>
            </div>

            {/* Cuerpo */}
            <div style={card}>
              <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                📄 Cuerpo del email
              </p>
              <div style={{
                fontSize: 13, color: "#475569", lineHeight: 1.7,
                background: "#F8F9FC", borderRadius: 8, padding: 14,
                maxHeight: 160, overflowY: "auto"
              }}
                dangerouslySetInnerHTML={{ __html: resultado.cuerpo_email }}
              />
            </div>

            {/* SMS + CTA + Tono */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={card}>
                <p style={{ margin: "0 0 6px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>💬 SMS</p>
                <p style={{ margin: 0, fontSize: 12, color: "#475569", lineHeight: 1.5 }}>{resultado.mensaje_sms}</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={card}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>🎯 CTA</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#6366F1" }}>{resultado.cta}</p>
                </div>
                <div style={card}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>🎭 Tono</p>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#10B981", textTransform: "capitalize" }}>{resultado.tono}</p>
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setResultado(null); setGuardado(false); }} style={{ ...btnSecondary, flex: 1, justifyContent: "center" }}>
                🔄 Regenerar
              </button>
              <button onClick={guardarCampana} disabled={guardando || guardado} style={{
                ...btnPrimary, flex: 1, justifyContent: "center",
                background: guardado ? "#10B981" : "#6366F1",
                opacity: guardando ? 0.8 : 1
              }}>
                {guardado ? "✅ Guardada" : guardando ? "Guardando..." : "💾 Guardar campaña"}
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
      `}</style>
    </div>
  );
}

// ── Lista de campañas ──────────────────────────────────────────
function ListaCampanas({ refresh }) {
  const [campanas, setCampanas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandida, setExpandida] = useState(null);

  useEffect(() => {
    fetch(`${API}/campanas`)
      .then(r => r.json())
      .then(data => { setCampanas(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [refresh]);

  if (loading) return (
    <div style={{ ...card, textAlign: "center", padding: 32, color: "#94A3B8" }}>Cargando campañas...</div>
  );

  if (!campanas.length) return (
    <div style={{ ...card, textAlign: "center", padding: 48 }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>📢</div>
      <p style={{ color: "#94A3B8", fontSize: 14, margin: 0 }}>Aún no hay campañas — genera tu primera arriba</p>
    </div>
  );

  return (
    <div style={card}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#0F172A" }}>Historial de campañas</h2>
        <p style={{ margin: 0, fontSize: 12, color: "#94A3B8" }}>{campanas.length} campaña{campanas.length !== 1 ? "s" : ""} generada{campanas.length !== 1 ? "s" : ""}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {campanas.map((c) => (
          <div key={c.id}>
            <div
              onClick={() => setExpandida(expandida === c.id ? null : c.id)}
              style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 12px", borderRadius: 8, cursor: "pointer",
                background: expandida === c.id ? "#F8F9FC" : "transparent",
                transition: "background 0.15s"
              }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 16
              }}>📢</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#1E293B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.nombre}</p>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: "#94A3B8" }}>{c.creado_en?.slice(0, 10)} · Tono: {c.tono || "—"}</p>
              </div>
              <Badge estado={c.estado} />
              <span style={{ color: "#94A3B8", fontSize: 12 }}>{expandida === c.id ? "▲" : "▼"}</span>
            </div>

            {expandida === c.id && (
              <div style={{ padding: "0 12px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ background: "#F8F9FC", borderRadius: 8, padding: 12 }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase" }}>Asunto</p>
                  <p style={{ margin: 0, fontSize: 13, color: "#1E293B", fontWeight: 500 }}>{c.asunto_email || "—"}</p>
                </div>
                <div style={{ background: "#F8F9FC", borderRadius: 8, padding: 12 }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase" }}>SMS</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#475569" }}>{c.mensaje_sms || "—"}</p>
                </div>
                <div style={{ background: "#F8F9FC", borderRadius: 8, padding: 12, gridColumn: "1 / -1" }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, fontWeight: 600, color: "#94A3B8", textTransform: "uppercase" }}>Prompt original</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#475569", fontStyle: "italic" }}>"{c.prompt_usuario}"</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Página principal ───────────────────────────────────────────
export default function CampanasPage() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div style={{ padding: "32px 36px", fontFamily: "'Inter', sans-serif", background: "#F8F9FC", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Campañas</h1>
        <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>
          Genera contenido personalizado con inteligencia artificial
        </p>
      </div>

      {/* Generador */}
      <div style={{ marginBottom: 24 }}>
        <GeneradorIA onGuardar={() => setRefresh(r => r + 1)} />
      </div>

      {/* Lista */}
      <ListaCampanas refresh={refresh} />
    </div>
  );
}
