const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const multer = require("multer");
const XLSX = require("xlsx");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

// ── Conexión MySQL ─────────────────────────────────────────────
const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",          // ← cambia si tienes contraseña
  database: "smartflow_ai",
  waitForConnections: true,
  connectionLimit: 10,
});

const EMPRESA_ID = 1; // tenant de demo

// ── CLIENTES ───────────────────────────────────────────────────

// GET /clientes — listar con filtros opcionales
app.get("/clientes", async (req, res) => {
  try {
    const { search, ciudad, estado } = req.query;
    let sql = "SELECT * FROM clientes WHERE empresa_id = ?";
    const params = [EMPRESA_ID];

    if (search) {
      sql += " AND (nombre LIKE ? OR email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (ciudad) { sql += " AND ciudad = ?"; params.push(ciudad); }
    if (estado) { sql += " AND estado = ?"; params.push(estado); }

    sql += " ORDER BY creado_en DESC";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /clientes/:id — obtener uno
app.get("/clientes/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM clientes WHERE id = ? AND empresa_id = ?",
      [req.params.id, EMPRESA_ID]
    );
    if (!rows.length) return res.status(404).json({ error: "Cliente no encontrado" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /clientes — crear
app.post("/clientes", async (req, res) => {
  try {
    const { nombre, empresa_cliente, email, telefono, ciudad, estado } = req.body;
    if (!nombre) return res.status(400).json({ error: "El nombre es obligatorio" });

    const [result] = await pool.query(
      `INSERT INTO clientes (empresa_id, nombre, empresa_cliente, email, telefono, ciudad, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [EMPRESA_ID, nombre, empresa_cliente || null, email || null,
       telefono || null, ciudad || null, estado || "prospecto"]
    );
    res.status(201).json({ id: result.insertId, mensaje: "Cliente creado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /clientes/:id — actualizar
app.put("/clientes/:id", async (req, res) => {
  try {
    const { nombre, empresa_cliente, email, telefono, ciudad, estado } = req.body;
    await pool.query(
      `UPDATE clientes SET nombre=?, empresa_cliente=?, email=?, telefono=?, ciudad=?, estado=?
       WHERE id=? AND empresa_id=?`,
      [nombre, empresa_cliente || null, email || null, telefono || null,
       ciudad || null, estado, req.params.id, EMPRESA_ID]
    );
    res.json({ mensaje: "Cliente actualizado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /clientes/:id — eliminar
app.delete("/clientes/:id", async (req, res) => {
  try {
    await pool.query(
      "DELETE FROM clientes WHERE id=? AND empresa_id=?",
      [req.params.id, EMPRESA_ID]
    );
    res.json({ mensaje: "Cliente eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /clientes/importar — importar desde Excel
app.post("/clientes/importar", upload.single("archivo"), async (req, res) => {
  try {
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    let insertados = 0;
    for (const row of rows) {
      if (!row.nombre) continue;
      await pool.query(
        `INSERT INTO clientes (empresa_id, nombre, empresa_cliente, email, telefono, ciudad, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [EMPRESA_ID, row.nombre, row.empresa_cliente || null,
         row.email || null, row.telefono?.toString() || null,
         row.ciudad || null, row.estado || "prospecto"]
      );
      insertados++;
    }
    res.json({ mensaje: `${insertados} clientes importados correctamente` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── CAMPAÑAS ───────────────────────────────────────────────────

// GET /campanas — listar
app.get("/campanas", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM campanas WHERE empresa_id = ? ORDER BY creado_en DESC",
      [EMPRESA_ID]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DASHBOARD ──────────────────────────────────────────────────

// GET /dashboard — métricas reales
app.get("/dashboard", async (req, res) => {
  try {
    const [[{ total_clientes }]] = await pool.query(
      "SELECT COUNT(*) as total_clientes FROM clientes WHERE empresa_id=?", [EMPRESA_ID]
    );
    const [[{ total_campanas }]] = await pool.query(
      "SELECT COUNT(*) as total_campanas FROM campanas WHERE empresa_id=?", [EMPRESA_ID]
    );
    const [[{ emails_enviados }]] = await pool.query(
      `SELECT COUNT(*) as emails_enviados FROM envios e
       JOIN campanas c ON e.campana_id = c.id
       WHERE c.empresa_id=? AND e.canal='email'`, [EMPRESA_ID]
    );
    const [[{ sms_enviados }]] = await pool.query(
      `SELECT COUNT(*) as sms_enviados FROM envios e
       JOIN campanas c ON e.campana_id = c.id
       WHERE c.empresa_id=? AND e.canal='sms'`, [EMPRESA_ID]
    );

    res.json({ total_clientes, total_campanas, emails_enviados, sms_enviados });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /campanas/crear
app.post("/campanas/crear", async (req, res) => {
  try {
    const { nombre, prompt_usuario, asunto_email, cuerpo_email, mensaje_sms, cta, tono } = req.body;
    const [result] = await pool.query(
      `INSERT INTO campanas (empresa_id, usuario_id, nombre, prompt_usuario, asunto_email, cuerpo_email, mensaje_sms, cta, tono, estado)
       VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 'borrador')`,
      [EMPRESA_ID, nombre, prompt_usuario, asunto_email, cuerpo_email, mensaje_sms, cta, tono]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// GET /reportes/pdf
app.get("/reportes/pdf", async (req, res) => {
  const [clientes] = await pool.query("SELECT * FROM clientes WHERE empresa_id=?", [EMPRESA_ID]);
  const [campanas] = await pool.query("SELECT * FROM campanas WHERE empresa_id=?", [EMPRESA_ID]);

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=smartflow-reporte.pdf");
  doc.pipe(res);

  doc.fontSize(24).font("Helvetica-Bold").text("SmartFlow AI", { align: "center" });
  doc.fontSize(12).font("Helvetica").fillColor("#666").text("Reporte de Marketing", { align: "center" });
  doc.moveDown(2);

  doc.fontSize(16).font("Helvetica-Bold").fillColor("#000").text("Resumen General");
  doc.moveDown(0.5);
  doc.fontSize(12).font("Helvetica").text(`Total clientes: ${clientes.length}`);
  doc.text(`Total campañas: ${campanas.length}`);
  doc.moveDown(2);

  doc.fontSize(16).font("Helvetica-Bold").text("Clientes");
  doc.moveDown(0.5);
  clientes.forEach(c => {
    doc.fontSize(11).font("Helvetica-Bold").text(c.nombre, { continued: true });
    doc.font("Helvetica").text(`  ·  ${c.email || "—"}  ·  ${c.ciudad || "—"}  ·  ${c.estado}`);
  });
  doc.moveDown(2);

  doc.fontSize(16).font("Helvetica-Bold").text("Campañas");
  doc.moveDown(0.5);
  campanas.forEach(c => {
    doc.fontSize(11).font("Helvetica-Bold").text(c.nombre, { continued: true });
    doc.font("Helvetica").text(`  ·  ${c.estado}  ·  ${c.creado_en?.toISOString().slice(0,10)}`);
    if (c.asunto_email) doc.fontSize(10).fillColor("#666").text(`   Asunto: ${c.asunto_email}`).fillColor("#000");
  });

  doc.end();
});

// GET /reportes/excel
app.get("/reportes/excel", async (req, res) => {
  const [clientes] = await pool.query("SELECT * FROM clientes WHERE empresa_id=?", [EMPRESA_ID]);
  const [campanas] = await pool.query("SELECT * FROM campanas WHERE empresa_id=?", [EMPRESA_ID]);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "SmartFlow AI";

  const sheetClientes = workbook.addWorksheet("Clientes");
  sheetClientes.columns = [
    { header: "Nombre", key: "nombre", width: 25 },
    { header: "Email", key: "email", width: 28 },
    { header: "Teléfono", key: "telefono", width: 15 },
    { header: "Ciudad", key: "ciudad", width: 15 },
    { header: "Estado", key: "estado", width: 12 },
  ];
  sheetClientes.getRow(1).font = { bold: true };
  sheetClientes.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF6366F1" } };
  sheetClientes.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  clientes.forEach(c => sheetClientes.addRow(c));

  const sheetCampanas = workbook.addWorksheet("Campañas");
  sheetCampanas.columns = [
    { header: "Nombre", key: "nombre", width: 30 },
    { header: "Asunto Email", key: "asunto_email", width: 40 },
    { header: "Tono", key: "tono", width: 12 },
    { header: "Estado", key: "estado", width: 12 },
    { header: "Fecha", key: "creado_en", width: 18 },
  ];
  sheetCampanas.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF6366F1" } };
  sheetCampanas.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  campanas.forEach(c => sheetCampanas.addRow(c));

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=smartflow-reporte.xlsx");
  await workbook.xlsx.write(res);
  res.end();
});

// ── Arrancar ───────────────────────────────────────────────────
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ SmartFlow API corriendo en http://localhost:${PORT}`);
});
