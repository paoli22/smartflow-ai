# ⚡ SmartFlow AI — Plataforma Inteligente de Automatización de Marketing

![SmartFlow AI](https://img.shields.io/badge/SmartFlow-AI%20Platform-6366F1?style=for-the-badge&logo=lightning&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-Automation-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

> Plataforma multi-tenant de automatización de marketing que combina flujos de trabajo en n8n, generación de contenido con IA (Groq/LLaMA), envío de emails vía Mailgun y un dashboard interactivo en React. Desarrollada como demostración de arquitectura real para clientes de agencias digitales.

---

## 🎯 ¿Qué hace SmartFlow AI?

SmartFlow AI permite a cualquier agencia o empresa gestionar sus campañas de marketing de forma completamente automatizada:

1. **Registra un cliente** → se guarda en MySQL automáticamente vía webhook
2. **Lo clasifica** → por zona geográfica, intereses o comportamiento de compra
3. **La IA genera el contenido** → asunto, cuerpo del email, SMS y CTA personalizados
4. **Lo envía** → vía Mailgun (email) e Infobip/Twilio (SMS)
5. **Reporta los resultados** → en un dashboard en tiempo real con gráficos

Todo el flujo es visible, editable y completamente automatizado con n8n.

---

## 🛠️ Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| **Automatización** | n8n (self-hosted, Docker) |
| **IA generativa** | Groq API · LLaMA 3.3 70B (compatible con OpenAI API) |
| **Backend API** | Node.js · Express |
| **Base de datos** | MySQL 8 (arquitectura multi-tenant) |
| **Frontend** | React 18 · TailwindCSS · Recharts |
| **Email** | Mailgun |
| **SMS** | Infobip / Twilio |
| **Reportes** | PDFKit · ExcelJS |

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (React)                    │
│  Dashboard · Clientes · Campañas IA · Reportes PDF/XLS  │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP REST
┌──────────────────────▼──────────────────────────────────┐
│                   API REST (Node.js)                    │
│         Express · CRUD · Reportes · Auth básica         │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────▼──────────────┐
        │        MySQL 8              │
        │   9 tablas · Multi-tenant   │
        │   empresa_id en todas       │
        └──────────────┬──────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│                  n8n (Docker)                           │
│                                                         │
│  Webhook → MySQL → Clasificar → Groq IA → Mailgun       │
│                                    ↓                    │
│                              Guardar resultado          │
└──────────────────────────────────────────────────────────┘
```

---

## 🗄️ Modelo de base de datos

Arquitectura **multi-tenant** — cada tabla lleva `empresa_id` para aislar los datos de cada cliente del sistema:

```
empresas          → tenants del sistema
usuarios          → acceso por empresa (admin / operador)
clientes          → contactos de cada empresa
intereses         → catálogo de intereses
cliente_intereses → relación muchos-a-muchos
segmentos         → reglas de segmentación (JSON flexible)
campanas          → campañas generadas por IA
envios            → registro individual por canal (email / SMS)
historial_acciones→ auditoría completa
```

---

## ✨ Funcionalidades principales

### 👥 Gestión de clientes
- Registro, edición y eliminación de clientes
- Importación masiva desde Excel (.xlsx)
- Búsqueda y filtros por ciudad, estado e intereses
- Avatares automáticos con inicial del nombre

### 🤖 Generador de campañas con IA
- El usuario describe su campaña en lenguaje natural
- La IA genera automáticamente: asunto del email, cuerpo HTML, SMS, CTA y tono
- Ejemplos rápidos clickeables para inspirarse
- Historial de campañas con vista expandible

### ⚡ Automatización con n8n
- Flujo completo visible y editable
- Webhook de entrada → MySQL → Clasificación → IA → Email → Registro
- Arquitectura preparada para SMS via Infobip/Twilio

### 📊 Dashboard
- Métricas en tiempo real con contadores animados
- Gráfico de barras: emails y SMS por mes
- Gráfico de dona: distribución por segmentos
- Tabla de campañas recientes con badges de estado

### 📄 Reportes
- Exportar PDF: reporte ejecutivo con clientes y campañas
- Exportar Excel: dos hojas de cálculo con datos completos
- Métricas de resumen integradas

---

## 🚀 Instalación y uso local

### Requisitos previos
- Node.js 20+
- Docker Desktop
- MySQL 8 (XAMPP o nativo)
- Git

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/smartflow-ai.git
cd smartflow-ai
```

### 2. Base de datos
```bash
# Importar el esquema en MySQL
mysql -u root -p < database/smartflow_schema.sql
```

### 3. API REST
```bash
cd smartflow-api
npm install
# Configura tu conexión MySQL en index.js
node index.js
# ✅ API corriendo en http://localhost:3001
```

### 4. n8n
```bash
docker run -it --rm --name n8n -p 5678:5678 \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
# ✅ n8n corriendo en http://localhost:5678
```

### 5. Frontend
```bash
cd smartflow-frontend
npm install
npm run dev
# ✅ Frontend corriendo en http://localhost:5173
```

### 6. Variables de entorno necesarias
```env
# En CampanasPage.jsx
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx

# En el nodo HTTP Request de n8n
MAILGUN_API_KEY=key-xxxxxxxxxxxxxxxx
MAILGUN_DOMAIN=sandbox.mailgun.org
```

---

## 📁 Estructura del proyecto

```
smartflow-ai/
├── database/
│   └── smartflow_schema.sql      # Esquema MySQL completo
├── smartflow-api/
│   ├── index.js                  # API REST (Express)
│   └── package.json
├── smartflow-frontend/
│   └── src/
│       ├── App.jsx               # Layout principal + navegación
│       ├── ClientesPage.jsx      # CRUD de clientes
│       ├── CampanasPage.jsx      # Generador IA + historial
│       └── ReportesPage.jsx      # Exportar PDF y Excel
└── README.md
```

---

## 🔌 APIs integradas

| API | Uso | Tier gratuito |
|-----|-----|--------------|
| **Groq** | Generación de contenido (LLaMA 3.3 70B) | ✅ Sí |
| **Mailgun** | Envío de emails | ✅ Sandbox gratis |
| **Infobip** | Envío de SMS | ⚠️ Trial disponible |

> 💡 El sistema es compatible con la API de OpenAI — solo cambia la URL y el modelo en el nodo HTTP Request de n8n o en `CampanasPage.jsx`.

---

## 📸 Capturas de pantalla

| Dashboard | Clientes | Campañas IA |
|-----------|----------|-------------|
| Métricas animadas + gráficos | CRUD completo + importar Excel | Generador con IA en tiempo real |

---

## 🧠 Decisiones de diseño

**Multi-tenant desde el inicio** — Cada tabla tiene `empresa_id`. Esto permite que el sistema escale a múltiples clientes usando una sola base de datos, con aislamiento total de datos entre empresas.

**Reglas de segmentación en JSON** — En vez de columnas rígidas, las reglas se guardan como JSON flexible. Soporta cualquier combinación de filtros sin modificar el esquema.

**Groq sobre OpenAI** — Para el demo se usa Groq (gratuito, muy rápido, modelos LLaMA open source). La arquitectura es idéntica a OpenAI; el cliente puede cambiar la API key en producción.

**n8n self-hosted** — Mayor control, sin límites de ejecuciones, datos propios del cliente nunca salen a servidores de terceros.

---

## 👩‍💻 Desarrollado por

**Paola** — Freelancer en automatización de marketing, desarrollo web y CRM.

[![Workana](https://img.shields.io/badge/Workana-Perfil-2ECC71?style=flat-square)](https://www.workana.com)
[![Fiverr](https://img.shields.io/badge/Fiverr-Perfil-1DBF73?style=flat-square)](https://www.fiverr.com)

---

## 📄 Licencia

MIT — libre para usar como referencia o punto de partida para proyectos comerciales.
