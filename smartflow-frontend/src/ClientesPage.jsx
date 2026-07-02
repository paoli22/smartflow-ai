import { useState, useEffect, useRef } from "react";

const API = "http://localhost:3001";

// ── Estilos base ───────────────────────────────────────────────
const card = {
  background: "#fff", borderRadius: 14, padding: "24px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.07)"
};

const btnPrimary = {
  background: "#6366F1", color: "#fff", border: "none",
  borderRadius: 8, padding: "9px 16px", fontSize: 13,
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
  width: "100%", padding: "9px 12px", borderRadius: 8,
  border: "1px solid #E2E8F0", fontSize: 13, fontFamily: "inherit",
  outline: "none", color: "#1E293B", boxSizing: "border-box"
};

function Badge({ estado }) {
  const map = {
    activo:     { bg: "#D1FAE5", color: "#065F46" },
    inactivo:   { bg: "#FEE2E2", color: "#991B1B" },
    prospecto:  { bg: "#EDE9FE", color: "#4C1D95" },
  };
  const s = map[estado] || map.prospecto;
  return (
    <span style={{
      background: s.bg, color: s.color, padding: "3px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 600,
      textTransform: "capitalize"
    }}>{estado}</span>
  );
}

function Modal({ cliente, onClose, onSave }) {
  const [form, setForm] = useState(cliente || {
    nombre: "", empresa_cliente: "", email: "",
    telefono: "", ciudad: "", estado: "prospecto"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nombre.trim()) { setError("El nombre es obligatorio"); return; }
    setLoading(true); setError("");
    try {
      const method = cliente?.id ? "PUT" : "POST";
      const url = cliente?.id ? `${API}/clientes/${cliente.id}` : `${API}/clientes`;
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error("Error al guardar");
      onSave();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
    }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: 32, width: 480, maxWidth: "90vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0F172A" }}>
            {cliente?.id ? "Editar cliente" : "Nuevo cliente"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#94A3B8" }}>×</button>
        </div>

        {error && (
          <div style={{ background: "#FEE2E2", color: "#991B1B", padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {[
            { label: "Nombre *", name: "nombre", placeholder: "Nombre completo" },
            { label: "Empresa", name: "empresa_cliente", placeholder: "Empresa del cliente" },
            { label: "Email", name: "email", placeholder: "correo@ejemplo.com" },
            { label: "Teléfono", name: "telefono", placeholder: "3001234567" },
            { label: "Ciudad", name: "ciudad", placeholder: "Bogotá, Medellín..." },
          ].map(f => (
            <div key={f.name} style={{ gridColumn: f.name === "nombre" ? "1 / -1" : "auto" }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 6 }}>
                {f.label}
              </label>
              <input
                name={f.name} value={form[f.name] || ""} onChange={handleChange}
                placeholder={f.placeholder} style={inputStyle}
              />
            </div>
          ))}
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 6 }}>Estado</label>
            <select name="estado" value={form.estado} onChange={handleChange} style={{ ...inputStyle, background: "#fff" }}>
              <option value="prospecto">Prospecto</option>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={btnSecondary}>Cancelar</button>
          <button onClick={handleSubmit} disabled={loading} style={{ ...btnPrimary, opacity: loading ? 0.7 : 1 }}>
            {loading ? "Guardando..." : "Guardar cliente"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Página principal ───────────────────────────────────────────
export default function ClientesPage() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [modal, setModal] = useState(null); // null | {} | {cliente}
  const [toast, setToast] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const fileRef = useRef();

  const fetchClientes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filtroEstado) params.set("estado", filtroEstado);
      if (filtroCiudad) params.set("ciudad", filtroCiudad);
      const res = await fetch(`${API}/clientes?${params}`);
      setClientes(await res.json());
    } catch {
      showToast("Error conectando con la API", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClientes(); }, [search, filtroEstado, filtroCiudad]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar a ${nombre}?`)) return;
    await fetch(`${API}/clientes/${id}`, { method: "DELETE" });
    showToast("Cliente eliminado");
    fetchClientes();
  };

  const handleSave = () => {
    setModal(null);
    showToast(modal?.id ? "Cliente actualizado" : "Cliente creado");
    fetchClientes();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImportLoading(true);
    const fd = new FormData();
    fd.append("archivo", file);
    try {
      const res = await fetch(`${API}/clientes/importar`, { method: "POST", body: fd });
      const data = await res.json();
      showToast(data.mensaje || "Importación completada");
      fetchClientes();
    } catch {
      showToast("Error al importar el archivo", "error");
    } finally {
      setImportLoading(false);
      fileRef.current.value = "";
    }
  };

  const ciudades = [...new Set(clientes.map(c => c.ciudad).filter(Boolean))];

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

      {modal !== null && (
        <Modal cliente={modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A" }}>Clientes</h1>
          <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>
            {clientes.length} cliente{clientes.length !== 1 ? "s" : ""} registrado{clientes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{ display: "none" }} onChange={handleImport} />
          <button onClick={() => fileRef.current.click()} style={btnSecondary} disabled={importLoading}>
            📥 {importLoading ? "Importando..." : "Importar Excel"}
          </button>
          <button onClick={() => setModal({})} style={btnPrimary}>
            + Nuevo cliente
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ ...card, marginBottom: 20, padding: "16px 20px" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94A3B8" }}>🔍</span>
            <input
              placeholder="Buscar por nombre o email..."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inputStyle, paddingLeft: 32 }}
            />
          </div>
          <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}
            style={{ ...inputStyle, width: 140 }}>
            <option value="">Todos los estados</option>
            <option value="activo">Activo</option>
            <option value="prospecto">Prospecto</option>
            <option value="inactivo">Inactivo</option>
          </select>
          <select value={filtroCiudad} onChange={e => setFiltroCiudad(e.target.value)}
            style={{ ...inputStyle, width: 140 }}>
            <option value="">Todas las ciudades</option>
            {ciudades.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {(search || filtroEstado || filtroCiudad) && (
            <button onClick={() => { setSearch(""); setFiltroEstado(""); setFiltroCiudad(""); }}
              style={{ ...btnSecondary, whiteSpace: "nowrap" }}>
              × Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Tabla */}
      <div style={card}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 48, color: "#94A3B8", fontSize: 14 }}>
            Cargando clientes...
          </div>
        ) : clientes.length === 0 ? (
          <div style={{ textAlign: "center", padding: 48 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
            <p style={{ color: "#94A3B8", fontSize: 14, margin: 0 }}>
              {search || filtroEstado || filtroCiudad
                ? "No hay clientes con esos filtros"
                : "Aún no hay clientes registrados"}
            </p>
            {!search && !filtroEstado && !filtroCiudad && (
              <button onClick={() => setModal({})} style={{ ...btnPrimary, margin: "16px auto 0" }}>
                + Registrar primer cliente
              </button>
            )}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Cliente", "Empresa", "Email", "Teléfono", "Ciudad", "Estado", "Acciones"].map(h => (
                  <th key={h} style={{
                    textAlign: "left", padding: "10px 14px", fontSize: 11,
                    fontWeight: 600, color: "#94A3B8", letterSpacing: "0.06em",
                    textTransform: "uppercase", borderBottom: "1px solid #F1F5F9",
                    whiteSpace: "nowrap"
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clientes.map((c, i) => (
                <tr key={c.id} style={{
                  background: i % 2 === 0 ? "#fff" : "#FAFAFA",
                  transition: "background 0.1s"
                }}>
                  <td style={{ padding: "13px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#fff", fontSize: 12, fontWeight: 700
                      }}>{c.nombre.charAt(0).toUpperCase()}</div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#1E293B" }}>{c.nombre}</span>
                    </div>
                  </td>
                  <td style={{ padding: "13px 14px", fontSize: 12, color: "#64748B" }}>{c.empresa_cliente || "—"}</td>
                  <td style={{ padding: "13px 14px", fontSize: 12, color: "#6366F1" }}>{c.email || "—"}</td>
                  <td style={{ padding: "13px 14px", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#475569" }}>{c.telefono || "—"}</td>
                  <td style={{ padding: "13px 14px", fontSize: 12, color: "#64748B" }}>{c.ciudad || "—"}</td>
                  <td style={{ padding: "13px 14px" }}><Badge estado={c.estado} /></td>
                  <td style={{ padding: "13px 14px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={() => setModal(c)} style={{
                        background: "#EDE9FE", color: "#6366F1", border: "none",
                        borderRadius: 6, padding: "5px 10px", fontSize: 12,
                        fontWeight: 600, cursor: "pointer"
                      }}>Editar</button>
                      <button onClick={() => handleDelete(c.id, c.nombre)} style={{
                        background: "#FEE2E2", color: "#EF4444", border: "none",
                        borderRadius: 6, padding: "5px 10px", fontSize: 12,
                        fontWeight: 600, cursor: "pointer"
                      }}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
