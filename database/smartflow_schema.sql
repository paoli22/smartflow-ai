-- ============================================================
-- SmartFlow AI – Esquema de Base de Datos (MySQL)
-- Arquitectura: Multi-tenant (varias empresas en una sola BD,
-- aisladas mediante la columna empresa_id)
-- ============================================================

CREATE DATABASE IF NOT EXISTS smartflow_ai
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE smartflow_ai;

-- ------------------------------------------------------------
-- 1. EMPRESAS (tenants)
-- Cada fila es un cliente de SmartFlow AI (la agencia/empresa
-- que usa la plataforma para gestionar SUS propios clientes).
-- ------------------------------------------------------------
CREATE TABLE empresas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  plan ENUM('free', 'pro', 'enterprise') DEFAULT 'free',
  estado ENUM('activa', 'suspendida') DEFAULT 'activa',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- 2. USUARIOS
-- Personas que inician sesión en la plataforma. Cada usuario
-- pertenece a UNA empresa (tenant).
-- ------------------------------------------------------------
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empresa_id INT NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('admin', 'operador') DEFAULT 'operador',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 3. CLIENTES
-- Los clientes finales de cada empresa (a quienes se les
-- envían las campañas). Aislados por empresa_id.
-- ------------------------------------------------------------
CREATE TABLE clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empresa_id INT NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  empresa_cliente VARCHAR(150),         -- empresa para la que trabaja el cliente
  email VARCHAR(150),
  telefono VARCHAR(30),
  ciudad VARCHAR(100),
  estado ENUM('activo', 'inactivo', 'prospecto') DEFAULT 'prospecto',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  INDEX idx_clientes_empresa (empresa_id),
  INDEX idx_clientes_ciudad (ciudad)
);

-- ------------------------------------------------------------
-- 4. INTERESES (catálogo) + relación muchos-a-muchos
-- Un cliente puede tener varios intereses (ej: "Tecnología",
-- "Educación"). El catálogo es compartido, pero la relación
-- se filtra siempre vía clientes.empresa_id.
-- ------------------------------------------------------------
CREATE TABLE intereses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE cliente_intereses (
  cliente_id INT NOT NULL,
  interes_id INT NOT NULL,
  PRIMARY KEY (cliente_id, interes_id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
  FOREIGN KEY (interes_id) REFERENCES intereses(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- 5. SEGMENTOS
-- Reglas de segmentación guardadas. Las reglas se guardan en
-- JSON para no tener que crear una tabla rígida por cada
-- combinación posible de filtros (ciudad, interés, fecha, etc).
-- ------------------------------------------------------------
CREATE TABLE segmentos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empresa_id INT NOT NULL,
  nombre VARCHAR(150) NOT NULL,
  reglas JSON NOT NULL,        -- ej: {"ciudad":"Bogotá","interes":"Tecnología","sin_compra_dias":30}
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  INDEX idx_segmentos_empresa (empresa_id)
);

-- ------------------------------------------------------------
-- 6. CAMPAÑAS
-- Cada campaña generada (manual o por IA). Guarda el prompt
-- original del usuario y el contenido generado.
-- ------------------------------------------------------------
CREATE TABLE campanas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empresa_id INT NOT NULL,
  usuario_id INT NOT NULL,           -- quién la creó
  segmento_id INT NULL,              -- a qué segmento se dirige (opcional)
  nombre VARCHAR(150) NOT NULL,
  prompt_usuario TEXT NOT NULL,      -- lo que el usuario escribió ("Quiero promocionar...")
  asunto_email VARCHAR(255),
  cuerpo_email TEXT,
  mensaje_sms VARCHAR(320),
  cta VARCHAR(150),                  -- llamada a la acción
  tono VARCHAR(50),                  -- ej: "formal", "cercano", "urgente"
  costo_estimado DECIMAL(10,4) DEFAULT 0,
  estado ENUM('borrador', 'enviando', 'completada', 'error') DEFAULT 'borrador',
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (segmento_id) REFERENCES segmentos(id) ON DELETE SET NULL,
  INDEX idx_campanas_empresa (empresa_id)
);

-- ------------------------------------------------------------
-- 7. ENVIOS
-- Un registro por cada envío individual (campaña → cliente →
-- canal). Aquí se guarda el resultado real: entregado, abierto,
-- error. Es la tabla que alimenta el dashboard.
-- ------------------------------------------------------------
CREATE TABLE envios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  campana_id INT NOT NULL,
  cliente_id INT NOT NULL,
  canal ENUM('email', 'sms') NOT NULL,
  proveedor_id VARCHAR(150),         -- id que devuelve Mailgun/Infobip
  estado ENUM('pendiente', 'enviado', 'entregado', 'abierto', 'error') DEFAULT 'pendiente',
  detalle_error TEXT NULL,
  enviado_en DATETIME NULL,
  abierto_en DATETIME NULL,
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE CASCADE,
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
  INDEX idx_envios_campana (campana_id),
  INDEX idx_envios_estado (estado)
);

-- ------------------------------------------------------------
-- 8. HISTORIAL_ACCIONES
-- Bitácora simple para auditoría: quién hizo qué y cuándo.
-- Útil para el "historial" que pide el proyecto (usuario,
-- mensaje IA, costo, estado, tiempo).
-- ------------------------------------------------------------
CREATE TABLE historial_acciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empresa_id INT NOT NULL,
  usuario_id INT NOT NULL,
  campana_id INT NULL,
  accion VARCHAR(100) NOT NULL,      -- ej: "creo_campana", "envio_completado"
  detalle JSON NULL,
  creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE SET NULL
);

-- ============================================================
-- Datos de ejemplo (seed) para poder probar el sistema
-- ============================================================
INSERT INTO empresas (nombre, plan) VALUES ('Academia TechFuturo', 'pro');

INSERT INTO usuarios (empresa_id, nombre, email, password_hash, rol)
VALUES (1, 'Paola Admin', 'admin@techfuturo.com', 'CAMBIAR_HASH', 'admin');

INSERT INTO intereses (nombre) VALUES ('Tecnología'), ('Educación'), ('Marketing');

INSERT INTO clientes (empresa_id, nombre, email, telefono, ciudad, estado)
VALUES
  (1, 'Carlos Restrepo', 'carlos@example.com', '3001112233', 'Bogotá', 'activo'),
  (1, 'Laura Gómez', 'laura@example.com', '3002223344', 'Medellín', 'prospecto');
