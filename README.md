# Delivery Catering para Eventos — Comida Tradicional Camba

Proyecto final de la materia **Emprendedurismo** (Facultad de Ingeniería, **Universidad Privada Domingo Savio — UPDS**, Santa Cruz de la Sierra, Bolivia, diciembre de 2026).

- **Docente:** Ing. Hugo Arnaldo Guzmán Centellas
- **Integrantes:** Gabriel Kevin Alcon Maydana, Dorian Escobar Acosta, Marco Antonio Kiataque Uchima, Heiby Aldieri Achá Menacho, Michel Ismael Chavez Tacuchaba, Johny Mauricio Mita Gutierrez y Jackeline Martínez Mallón.

## Contenido del repositorio

### 1. Aplicación Web Completa (`web_catering_camba/`)
Desarrollada en **HTML5, CSS3 y JavaScript puro** (100% offline, sin dependencias externas, con persistencia en `localStorage`):

- **Vista Cliente:**
  - Catálogo interactivo con **8 paquetes** (3 Desayunos, 3 Almuerzos-Bufet y 2 Adicionales: Menaje + Logística Inversa y Personal en Sitio).
  - **Cotizador inteligente** en tiempo real conectado al carrito.
  - **Carrito lateral (Drawer)** con cupón promocional `CAMBA10` (10% de descuento) y selector de anticipo o pago total.
  - **Checkout de 3 pasos** con control automático de tope de 2 eventos simultáneos por franja horaria (`DO4/DA2`), **4 métodos de pago** (*QR Simple*, *Transferencia Bancaria*, *Tarjeta Visa/Mastercard* y *Efectivo / Contra Entrega*) y comprobante imprimible.
  - **Seguimiento de pedidos** (`Mis Pedidos`) con línea de tiempo en vivo.
  - **Centro de documentación completo** (Canvas, PESTA, 5 Fuerzas de Porter, 30 Hallazgos filtrables, Matriz FODA, 19 Estrategias y Hoja de Ruta de 12 meses).
  - **Gráficos financieros interactivos** (Flujo de Caja Año 1 y Cascada Financiera).
- **Panel Administrador** (9 módulos): Dashboard ejecutivo, Pedidos y Agenda (con exportación CSV), Clientes (CRM), Catálogo y Precios (CRUD en vivo), Costos y Sensibilidad al Diésel, Finanzas y Simulador de Inversión (Payback/ROI), Seguimiento de las 19 Estrategias FODA, Canvas / Hoja de Ruta interactiva y Configuración / Respaldo JSON.
  - **Credenciales demo:** `admin@cateringcamba.bo` / `Camba2026!`

### 2. Entregables Ejecutivos y Académicos
- `Presentacion_Ejecutiva_Catering_Camba.pptx` — Presentación ejecutiva de **14 diapositivas (16:9)**.
- `Proyecto_Catering_Camba_APA7.docx` — Informe consolidado bajo **Normas APA 7.ª edición** (19 páginas, 12 tablas, 3 figuras y referencias verificadas).

### 3. Documentos Fuente del Proyecto
- `Informe_FODA_Delivery_Catering_Camba.pdf` (27 págs.)
- `Modelo_Canvas_y_Diagnostico_Catering_Camba.docx`
- `Costos_Variables_Catering_Pequeno_60_70_Personas.docx`
- `Presupuesto_Anual_por_Paquetes_Catering_Camba.docx`
- `Presupuesto_General_y_BC_Catering_Camba.docx`
- `WhatsApp Image 2026-12-16 at 10.11.36.jpeg` (Infografía Business Model Canvas)

## Resumen financiero anual
| Indicador | Monto / Valor |
|---|---:|
| Ventas proyectadas | Bs 985.427,00 |
| Compras y costos variables | Bs 413.739,00 |
| Gastos fijos operativos | Bs 196.000,00 |
| Flujo / Utilidad operativa neta | Bs 375.688,00 (38,1%) |
| **Relación Beneficio / Costo (B/C)** | **1,62 (Rentable)** |

## Cómo ejecutar localmente o publicar
- **Local:** Abre `web_catering_camba/index.html` directamente en tu navegador, o ejecuta `python -m http.server 8000` en la raíz del proyecto y visita `http://localhost:8000/`.
- **GitHub Pages:** En *Settings → Pages*, selecciona la rama `main` y carpeta `/ (root)`. El archivo `index.html` raíz redirige automáticamente a la aplicación web manteniendo funcionando todos los enlaces de descarga.
