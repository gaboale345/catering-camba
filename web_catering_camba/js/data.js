/* ==========================================================================
   DATA.JS — Fuente única de verdad del proyecto Delivery Catering Camba
   Todos los montos, hallazgos y estrategias provienen de los documentos del
   proyecto en D:\profinal\ (Santa Cruz de la Sierra, diciembre 2026).
   ========================================================================== */

window.CAMBA_DATA = {
  project: {
    name: "Catering Tradicional Camba",
    fullTitle: "Delivery Catering para Eventos de Comida Tradicional Camba",
    location: "Santa Cruz de la Sierra, Bolivia (área metropolitana)",
    dateRef: "Diciembre de 2026",
    university: "Universidad Privada Domingo Savio (UPDS)",
    faculty: "Facultad de Ingeniería",
    course: "Emprendedurismo",
    professor: "Ing. Hugo Arnaldo Guzmán Centellas",
    team: [
      "Gabriel Kevin Alcon Maydana",
      "Dorian Escobar Acosta",
      "Marco Antonio Kiataque Uchima",
      "Heiby Aldieri Achá Menacho",
      "Michel Ismael Chavez Tacuchaba",
      "Johny Mauricio Mita Gutierrez",
      "Jackeline Martínez Mallón"
    ],
    documents: [
      {
        title: "Informe de Diagnóstico Estratégico FODA",
        type: "PDF · 27 páginas",
        desc: "PESTA, 5 Fuerzas de Porter, Cadena de Valor, Matriz FODA de 30 hallazgos, 19 estrategias cruzadas y hoja de ruta a 12 meses.",
        href: "../Informe_FODA_Delivery_Catering_Camba.pdf",
        badge: "Estrategia"
      },
      {
        title: "Presentación Ejecutiva Estilo PowerPoint",
        type: "PPTX · 14 diapositivas",
        desc: "Resumen visual ejecutivo con gráficos de Porter, FODA, costos variables, presupuesto anual, cascada financiera y B/C = 1,62.",
        href: "../Presentacion_Ejecutiva_Catering_Camba.pptx",
        badge: "Exposición"
      },
      {
        title: "Documento Consolidado Normas APA 7",
        type: "DOCX · 19 páginas",
        desc: "Trabajo formal con portada de estudiante, resumen, 6 secciones, 12 tablas APA, 3 figuras, flujo de caja mensual y referencias.",
        href: "../Proyecto_Catering_Camba_APA7.docx",
        badge: "APA 7"
      },
      {
        title: "Modelo Canvas y Diagnóstico",
        type: "DOCX",
        desc: "Desarrollo de los 9 bloques del Business Model Canvas, estrategias FA1–FA3 y tabla consolidada de los 30 hallazgos.",
        href: "../Modelo_Canvas_y_Diagnostico_Catering_Camba.docx",
        badge: "Canvas"
      },
      {
        title: "Costos Variables (60 a 70 Personas)",
        type: "DOCX",
        desc: "Desglose unitario de insumos por paquete, operativos variables por evento (Bs 788,00) y escenario de ejemplo real.",
        href: "../Costos_Variables_Catering_Pequeno_60_70_Personas.docx",
        badge: "Costos"
      },
      {
        title: "Presupuesto Anual por Paquetes",
        type: "DOCX",
        desc: "Proyección comercial de 3.000 desayunos, 9.000 almuerzos-bufet y 84 adicionales (total Bs 985.427,00).",
        href: "../Presupuesto_Anual_por_Paquetes_Catering_Camba.docx",
        badge: "Ingresos"
      },
      {
        title: "Presupuesto General y B/C",
        type: "DOCX",
        desc: "Consolidado anual de ventas, compras y gastos operativos fijos, utilidad neta y evaluación Beneficio/Costo (B/C = 1,62).",
        href: "../Presupuesto_General_y_BC_Catering_Camba.docx",
        badge: "Finanzas"
      }
    ]
  },

  defaultSettings: {
    depositPercent: 30, // 30% según FODA (FO2/DO2/DA2) — editable a 50% (Canvas) desde Admin
    dieselPrice: 3.72,
    dieselLitersPerEvent: 25,
    maxEventsPerSlot: 2, // Estrategia DO4 / DA2
    wasteTolerancePct: 3, // Estrategia DA4
    bankName: "Banco Unión S.A.",
    bankAccount: "1-45892341 (Cuenta Corriente Bs)",
    bankHolder: "Catering Tradicional Camba S.R.L.",
    bankNit: "3984512018",
    whatsappNumber: "+591 7600-2026",
    email: "ventas@cateringcamba.bo",
    address: "Av. Cristo Redentor 4to Anillo, Santa Cruz de la Sierra",
    promoCode: "CAMBA10",
    promoDiscountPct: 10
  },

  packages: [
    {
      id: "des-1",
      code: "DES-01",
      category: "desayuno",
      tier: "Esencial",
      name: "Desayuno 1 · Tradicional Ligero",
      shortDesc: "2 cuñapés horneados + 1 Té Windsor (250 ml) + empaque térmico.",
      fullDesc: "Incluye 2 cuñapés tradicionales horneados elaborados con almidón de yuca y queso criollo, 1 taza de Té Windsor (250 ml) con azúcar/stevia, logística térmica, empaque biodegradable y servicio básico.",
      unitPrice: 15.50,
      unitCost: 6.20,
      annualQty: 1000,
      unitLabel: "porción",
      minQty: 20,
      defaultQty: 60,
      choices: ["Té Windsor clásico", "Té Windsor manzanilla", "Té Windsor coca"],
      breakdown: [
        { item: "Almidón de yuca y queso criollo (2 cuñapés)", cost: 3.20 },
        { item: "Té Windsor y azúcar/stevia (250 ml)", cost: 1.80 },
        { item: "Empaque térmico y servilletas", cost: 1.20 }
      ],
      tags: ["Corporativo", "Desayuno", "Ligero"],
      available: true,
      icon: "☕",
      accent: "#D99B26"
    },
    {
      id: "des-2",
      code: "DES-02",
      category: "desayuno",
      tier: "Clásico",
      name: "Desayuno 2 · Clásico Cruceño",
      shortDesc: "1 pan de arroz + 1 empanada de queso + 1 café molido (250 ml).",
      fullDesc: "Incluye 1 pan de arroz tradicional horneado, 1 empanada de queso criollo recién hecha, 1 taza de café molido tradicional (250 ml) con azúcar/stevia, empaque térmico y servicio básico.",
      unitPrice: 20.50,
      unitCost: 8.40,
      annualQty: 1200,
      unitLabel: "porción",
      minQty: 20,
      defaultQty: 60,
      choices: ["Café molido clásico", "Café suave con canela"],
      breakdown: [
        { item: "Harina de arroz, manteca y sal (1 pan de arroz)", cost: 2.00 },
        { item: "Masa, queso criollo y aceite (1 empanada)", cost: 2.40 },
        { item: "Café molido y azúcar/stevia (250 ml)", cost: 2.80 },
        { item: "Empaque térmico y servilletas", cost: 1.20 }
      ],
      tags: ["Popular", "Desayuno", "Reuniones"],
      available: true,
      icon: "🥐",
      accent: "#D99B26"
    },
    {
      id: "des-3",
      code: "DES-03",
      category: "desayuno",
      tier: "Premium",
      name: "Desayuno 3 · Completo Especial",
      shortDesc: "2 cuñapés + 1 pan de arroz + 1 empanada de queso + capuchino.",
      fullDesc: "Nuestra opción matinal más completa: 2 cuñapés horneados, 1 pan de arroz, 1 empanada de queso criollo, 1 taza de café con leche / capuchino (250 ml), logística térmica y servicio básico.",
      unitPrice: 31.50,
      unitCost: 13.40,
      annualQty: 800,
      unitLabel: "porción",
      minQty: 20,
      defaultQty: 60,
      choices: ["Capuchino clásico", "Café con leche descremada", "Capuchino vainilla"],
      breakdown: [
        { item: "Almidón de yuca y queso criollo (2 cuñapés)", cost: 3.20 },
        { item: "Harina de arroz, manteca y sal (1 pan de arroz)", cost: 2.00 },
        { item: "Masa, queso criollo y aceite (1 empanada)", cost: 2.40 },
        { item: "Leche, café espresso y endulzante (capuchino)", cost: 4.60 },
        { item: "Empaque térmico y servilletas", cost: 1.20 }
      ],
      tags: ["Ejecutivo", "Desayuno", "Completo"],
      available: true,
      icon: "🫖",
      accent: "#C47A19"
    },
    {
      id: "alm-1",
      code: "ALM-01",
      category: "almuerzo",
      tier: "Esencial",
      name: "Almuerzo 1 · Tradición de Casa",
      shortDesc: "Majadito, locro o patasca + Pasta Famosa + yuca/ensalada + refresco.",
      fullDesc: "Plato fuerte típico a elección (majadito tostado/batido, locro de gallina criolla o patasca cruceña), guarnición de Pasta Famosa, acompañamiento de yuca cocida/ensalada fresca, refresco típico incluido (350 ml), furgón isotérmico y logística de retorno.",
      unitPrice: 65.50,
      unitCost: 25.23,
      annualQty: 3300,
      unitLabel: "porción",
      minQty: 30,
      defaultQty: 70,
      choices: ["Majadito tostado", "Majadito batido", "Locro de gallina criolla", "Patasca cruceña"],
      breakdown: [
        { item: "Plato fuerte prom. (Majadito 16,50 / Locro 15,00 / Patasca 17,50)", cost: 16.33 },
        { item: "Pastas secas Famosa y salsa base", cost: 3.50 },
        { item: "Yuca fresca, verduras y aderezo (ensalada)", cost: 2.60 },
        { item: "Refresco típico incluido (vaso 350 ml)", cost: 2.80 }
      ],
      tags: ["Más vendido", "Almuerzo-Bufet", "Familiar"],
      available: true,
      icon: "🍛",
      accent: "#1E6B4B"
    },
    {
      id: "alm-2",
      code: "ALM-02",
      category: "almuerzo",
      tier: "Clásico",
      name: "Almuerzo 2 · Fiesta Camba",
      shortDesc: "Picante de gallina, rapi o lengua picante + Pasta Victoria + refresco.",
      fullDesc: "Plato fuerte festivo a elección (picante de gallina criolla, rapi al jugo o lengua picante), guarnición de Pasta Victoria, yuca cocida/ensalada fresca, refresco típico incluido (350 ml), transporte en furgón isotérmico y logística de retorno.",
      unitPrice: 77.67,
      unitCost: 30.70,
      annualQty: 3100,
      unitLabel: "porción",
      minQty: 30,
      defaultQty: 70,
      choices: ["Picante de gallina criolla", "Rapi al jugo", "Lengua picante"],
      breakdown: [
        { item: "Plato fuerte prom. (Picante 19,50 / Rapi 22,00 / Lengua 23,00)", cost: 21.50 },
        { item: "Pastas secas Victoria y salsa base", cost: 3.80 },
        { item: "Yuca fresca, verduras y aderezo (ensalada)", cost: 2.60 },
        { item: "Refresco típico incluido (vaso 350 ml)", cost: 2.80 }
      ],
      tags: ["Bodas", "Graduaciones", "Almuerzo-Bufet"],
      available: true,
      icon: "🍲",
      accent: "#143D2B"
    },
    {
      id: "alm-3",
      code: "ALM-03",
      category: "almuerzo",
      tier: "Gran Gala",
      name: "Almuerzo 3 · Gran Gala Cruceña",
      shortDesc: "Keperí o lechón al horno + Pasta Lazzaroni + refresco + Somó frío extra.",
      fullDesc: "Nuestra experiencia premium en buffet: keperí al horno o lechón al horno, guarnición de Pasta Lazzaroni, yuca cocida/ensalada fresca, refresco típico (350 ml), 1 Somó tradicional frío extra (400 ml), transporte isotérmico y retorno de menaje.",
      unitPrice: 108.00,
      unitCost: 43.75,
      annualQty: 2600,
      unitLabel: "porción",
      minQty: 30,
      defaultQty: 100,
      choices: ["Keperí al horno", "Lechón al horno", "Mixto (Keperí + Lechón)"],
      breakdown: [
        { item: "Plato fuerte prom. (Keperí 26,00 / Lechón 28,50)", cost: 27.25 },
        { item: "Pastas secas Lazzaroni y salsa base", cost: 4.60 },
        { item: "Yuca fresca, verduras y aderezo (ensalada)", cost: 2.60 },
        { item: "Refresco típico incluido (350 ml)", cost: 2.80 },
        { item: "Somó extra (maíz frangollo, leche, azúcar 400 ml)", cost: 6.50 }
      ],
      tags: ["Premium", "Bodas", "Corporativo"],
      available: true,
      icon: "🥘",
      accent: "#C45A28"
    },
    {
      id: "add-menaje",
      code: "ADD-01",
      category: "adicional",
      tier: "Servicio Extra",
      name: "Pack Menaje y Logística Inversa",
      shortDesc: "Para ~100 invitados: vajilla, ollas térmicas/barro, termos y retiro.",
      fullDesc: "Incluye juego de platos, cubiertos y vasos (Bs 950), ollas térmicas / de barro adicionales (Bs 420), termos y conservadoras adicionales (Bs 380) y servicio de recogida, lavado y logística inversa extra (Bs 250). Sin uso de plastoformo.",
      unitPrice: 2000.00,
      unitCost: 420.00,
      annualQty: 48,
      unitLabel: "evento",
      minQty: 1,
      defaultQty: 1,
      choices: ["Juego completo (~100 invitados)", "Estilo tradicional (ollas de barro)"],
      breakdown: [
        { item: "Platos, cubiertos y vasos (~100 inv.)", cost: 950.00 },
        { item: "Ollas térmicas / de barro adicionales", cost: 420.00 },
        { item: "Termos y conservadoras adicionales", cost: 380.00 },
        { item: "Recogida, lavado y logística inversa extra", cost: 250.00 }
      ],
      tags: ["Eco-Friendly", "Sin Plastoformo", "Retorno"],
      available: true,
      icon: "🍽️",
      accent: "#20638E"
    },
    {
      id: "add-personal",
      code: "ADD-02",
      category: "adicional",
      tier: "Servicio Extra",
      name: "Pack Personal en Sitio (6–8 h)",
      shortDesc: "4 garzones capacitados + 1 capitán de salón + 1 asistente de montaje.",
      fullDesc: "Equipo profesional completo en el salón o quinta por turno de 6 a 8 horas: 4 garzones capacitados (4 × Bs 420), 1 coordinador / capitán de salón (Bs 480) y 1 asistente de montaje y descarga rápida (Bs 240).",
      unitPrice: 2400.00,
      unitCost: 1920.00,
      annualQty: 36,
      unitLabel: "evento",
      minQty: 1,
      defaultQty: 1,
      choices: ["Turno Almuerzo (11:00 – 19:00)", "Turno Noche / Gala (18:00 – 02:00)"],
      breakdown: [
        { item: "4 garzones capacitados (4 × Bs 420)", cost: 1680.00 },
        { item: "1 coordinador / capitán de salón", cost: 480.00 },
        { item: "1 asistente de montaje y descarga rápida", cost: 240.00 }
      ],
      tags: ["Staff", "Servicio Llave en Mano", "6–8 h"],
      available: true,
      icon: "🧑‍🍳",
      accent: "#20638E"
    }
  ],

  operationalCosts: [
    { id: "op-diesel", label: "Combustible diésel (ida y vuelta + retorno menaje, 25 L)", qty: "25 litros", unitCost: 3.72, amount: 93.00, isDiesel: true },
    { id: "op-gas", label: "Gas industrial / cocción proporcional", qty: "1 evento", unitCost: 80.00, amount: 80.00 },
    { id: "op-clean", label: "Insumos de limpieza, desinfección y lavado de menaje", qty: "1 evento", unitCost: 65.00, amount: 65.00 },
    { id: "op-waiters", label: "Garzones eventuales (equipo reducido 60–70 inv.)", qty: "2 turnos", unitCost: 210.00, amount: 420.00 },
    { id: "op-setup", label: "Asistente de montaje y descarga rápida", qty: "1 turno", unitCost: 130.00, amount: 130.00 }
  ],

  financialSummary: {
    annualRevenue: 985427.00,
    foodPurchases: 319179.00,
    operationalVarTotal: 94560.00, // 120 eventos × Bs 788,00
    totalPurchases: 413739.00,
    fixedExpenses: 196000.00,
    totalOutflows: 609739.00,
    operatingProfit: 375688.00,
    bcRatio: 1.62,
    annualEvents: 120,
    breakfastPortions: 3000,
    lunchPortions: 9000,
    additionalServices: 84,
    monthlyWeights: [
      { month: "Enero", short: "Ene", w: 0.068 },
      { month: "Febrero", short: "Feb", w: 0.070 },
      { month: "Marzo", short: "Mar", w: 0.074 },
      { month: "Abril", short: "Abr", w: 0.076 },
      { month: "Mayo", short: "May", w: 0.080 },
      { month: "Junio", short: "Jun", w: 0.078 },
      { month: "Julio", short: "Jul", w: 0.076 },
      { month: "Agosto", short: "Ago", w: 0.080 },
      { month: "Septiembre", short: "Sep", w: 0.102 },
      { month: "Octubre", short: "Oct", w: 0.084 },
      { month: "Noviembre", short: "Nov", w: 0.102 },
      { month: "Diciembre", short: "Dic", w: 0.110 }
    ]
  },

  canvasBlocks: [
    {
      num: 1,
      title: "Segmentos de Clientes",
      color: "#C43E4B",
      bullets: [
        "Eventos sociales familiares: bodas y recepciones con identidad cruceña.",
        "Eventos académicos: promociones de colegio y universidad (graduaciones).",
        "Segmento corporativo e institucional: empresas que exigen facturación y respaldo sanitario (FA1)."
      ]
    },
    {
      num: 2,
      title: "Propuesta de Valor",
      color: "#D99B26",
      bullets: [
        "Gastronomía tradicional camba auténtica y escalable en Pack Desayuno y Pack Almuerzo-Bufet (FA2).",
        "Garantía térmica e inocuidad (>30 °C) en furgón isotérmico con registro SENASAG / Alcaldía.",
        "Servicio integral llave en mano: rutas GPS y logística inversa sin descartables de plastoformo."
      ]
    },
    {
      num: 3,
      title: "Canales",
      color: "#1B9AAA",
      bullets: [
        "Captación y cotización digital: página web con menú online y cotizador, WhatsApp Business, Instagram y Facebook.",
        "Distribución física propia: camioneta pickup y furgón isotérmico con rutas GPS.",
        "Postventa: retiro y recolección programada de menaje térmico y vajilla."
      ]
    },
    {
      num: 4,
      title: "Relaciones con Clientes",
      color: "#7C4D9E",
      bullets: [
        "Asesoría personalizada previa al evento: selección de packs, gramajes y degustación.",
        "Fidelización por cumplimiento, puntualidad trazable y recolección sin molestias para el anfitrión (FA3)."
      ]
    },
    {
      num: 5,
      title: "Fuentes de Ingresos",
      color: "#2E8B57",
      bullets: [
        "Venta por paquete contratado (precio por invitado) en 6 opciones comerciales.",
        "Servicios adicionales: Pack Menaje + Logística Inversa (Bs 2.000) y Pack Personal en Sitio (Bs 2.400).",
        "Esquema de reserva anticipada al confirmar contrato (30% FODA / 50% Canvas)."
      ]
    },
    {
      num: 6,
      title: "Recursos Clave",
      color: "#1D4E78",
      bullets: [
        "Flota y equipamiento térmico: pickup, furgón isotérmico, conservadoras, estiba antiderrames, carritos y rampas.",
        "Talento humano artesanal: cocineros y horneros especializados en recetas cambas.",
        "Activos legales y digitales: licencia, registro SENASAG/Alcaldía, manuales y web/redes."
      ]
    },
    {
      num: 7,
      title: "Actividades Clave",
      color: "#E07A2F",
      bullets: [
        "Producción gastronómica estandarizada (recetas y gramajes para evitar mermas ≤3%).",
        "Logística de distribución GPS, estiba segura y retorno de menaje.",
        "Gestión comercial rápida (<30 min), inocuidad y marketing gastronómico."
      ]
    },
    {
      num: 8,
      title: "Socios Clave",
      color: "#1E847F",
      bullets: [
        "Proveedores agropecuarios directos: carne (res/cerdo), queso criollo, yuca, maíz y frutas.",
        "Proveedores industriales estables: pastas Victoria, Lazzaroni, Famosa y Té Windsor.",
        "Aliados del sector eventos: wedding planners, salones, organizadores y quintas campestres."
      ]
    },
    {
      num: 9,
      title: "Estructura de Costos",
      color: "#5C6F7A",
      bullets: [
        "Costos variables directos: insumos (Bs 319.179/año) y operativos por evento (Bs 94.560/año; Bs 788/ev.).",
        "Costos fijos operativos (Bs 196.000/año): sueldos base, mantenimiento de flota, servicios, licencias y pauta digital."
      ]
    }
  ],

  findings: [
    { n: 1, text: "La desaceleración económica proyectada (PIB cercano al -1,18 % hacia 2027) reduce el presupuesto promedio destinado a eventos sociales privados", type: "Externo", tool: "Pesta", impact: "Alto", foda: "A" },
    { n: 2, text: "El incremento en el costo del diésel y combustibles encarece en un 20 % a 25 % los fletes de traslado y logística de entrega en el área metropolitana", type: "Externo", tool: "Pesta", impact: "Alto", foda: "A" },
    { n: 3, text: "Las normativas municipales y de inocuidad alimentaria (SENASAG y Alcaldía) exigen registro sanitario vigente y protocolos estrictos de manipulación", type: "Externo", tool: "Pesta", impact: "Medio", foda: "A" },
    { n: 4, text: "La revalorización cultural de la gastronomía típica cruceña impulsa la demanda de menús tradicionales (majadito, keperí, horneados) en recepciones formales", type: "Externo", tool: "Pesta", impact: "Alto", foda: "O" },
    { n: 5, text: "El calendario festivo regional (septiembre, graduaciones de fin de año y temporada alta de bodas) genera picos estacionales de demanda de hasta un 45 %", type: "Externo", tool: "Pesta", impact: "Alto", foda: "O" },
    { n: 6, text: "La digitalización del consumidor cruceño hace que más del 75 % de las cotizaciones de eventos se soliciten vía WhatsApp Business, Instagram y páginas web", type: "Externo", tool: "Pesta", impact: "Alto", foda: "O" },
    { n: 7, text: "La adopción de herramientas de geolocalización y optimización de rutas GPS permite reducir retrasos en horas pico dentro de los anillos de Santa Cruz", type: "Externo", tool: "Pesta", impact: "Medio", foda: "O" },
    { n: 8, text: "Las ordenanzas ambientales locales restringen cada vez más el uso de envases descartables de plastoformo, exigiendo menaje reutilizable o biodegradable", type: "Externo", tool: "Pesta", impact: "Medio", foda: "A" },
    { n: 9, text: "Las altas temperaturas de Santa Cruz (superiores a 30 °C gran parte del año) aumentan el riesgo de descomposición de refrescos típicos y carnes sin cadena de frío", type: "Externo", tool: "Pesta", impact: "Alto", foda: "A" },
    { n: 10, text: "La inflación en productos agropecuarios básicos (arroz, yuca, queso, carne de res y cerdo) presiona los márgenes operativos del sector gastronómico", type: "Externo", tool: "Pesta", impact: "Alto", foda: "A" },
    { n: 11, text: "Alta rivalidad entre servicios de catering convencional, churrasquerías móviles y cocineras tradicionales informales en Santa Cruz", type: "Externo", tool: "5F. Porter", impact: "Alto", foda: "A" },
    { n: 12, text: "Bajas barreras de entrada para emprendimientos informales de comida típica que operan desde domicilios sin licencia de funcionamiento ni registro sanitario", type: "Externo", tool: "5F. Porter", impact: "Medio", foda: "A" },
    { n: 13, text: "Fuerte poder de negociación de los proveedores de carne (res/cerdo), queso criollo y almidón de yuca ante variaciones climáticas o bloqueos de carreteras", type: "Externo", tool: "5F. Porter", impact: "Alto", foda: "A" },
    { n: 14, text: "Disponibilidad de marcas industriales consolidadas de insumos complementarios (pastas Victoria, Lazzaroni, Famosa y Té Windsor) que facilitan el abastecimiento estable", type: "Externo", tool: "5F. Porter", impact: "Bajo", foda: "O" },
    { n: 15, text: "Los organizadores de bodas y promociones de graduación poseen alto poder de negociación y comparan entre 3 a 5 cotizaciones antes de cerrar contrato", type: "Externo", tool: "5F. Porter", impact: "Alto", foda: "A" },
    { n: 16, text: "Presencia de productos sustitutos fuertes como buffets internacionales, comida rápida gourmet, food trucks y estaciones de picadas frías", type: "Externo", tool: "5F. Porter", impact: "Medio", foda: "A" },
    { n: 17, text: "Escasa oferta formalizada de catering especializado exclusivamente en comida tradicional camba con logística integral de retorno de menaje", type: "Externo", tool: "5F. Porter", impact: "Alto", foda: "O" },
    { n: 18, text: "Creciente preferencia de clientes corporativos y familias por proveedores que garanticen facturación y respaldo legal (licencia y registro sanitario)", type: "Externo", tool: "5F. Porter", impact: "Alto", foda: "O" },
    { n: 19, text: "Propuesta de menú segmentada en dos líneas claras: Pack Desayuno (cuñapé, pan de arroz, empanada de queso, café, capuchino y té) y Pack Almuerzo-Bufet", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 20, text: "Variedad gastronómica tradicional en platos fuertes (majadito, keperí al horno, lechón y lengua picante) acompañada de guarniciones de pastas y refrescos típicos", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 21, text: "Flota de transporte especializada compuesta por camioneta utilitaria (pickup) y furgón isotérmico para garantizar cadena de frío y calor simultánea", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 22, text: "Equipamiento profesional de carga (contenedores térmicos, conservadoras, cajas de estiba segura antiderrames, carritos y rampas de descarga rápida)", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 23, text: "Implementación de logística inversa (de retorno) programada para la recogida de ollas, termos y vajilla posterior al evento", type: "Interno", tool: "Ca. Va", impact: "Medio", foda: "F" },
    { n: 24, text: "Planificación estricta de rutas y horarios mediante GPS para asegurar puntualidad crítica en bodas y graduaciones", type: "Interno", tool: "Ca. Va", impact: "Medio", foda: "F" },
    { n: 25, text: "Formalización legal integral mediante registro sanitario (SENASAG / Alcaldía), licencia de funcionamiento y manuales de higiene y manipulación", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 26, text: "Ecosistema digital de captación con presencia en Facebook, Instagram, WhatsApp y página web con menú online y cotizador directo", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "F" },
    { n: 27, text: "Alta dependencia operativa de mano de obra artesanal calificada para la elaboración tradicional de horneados típicos y cocción lenta", type: "Interno", tool: "Ca. Va", impact: "Medio", foda: "D" },
    { n: 28, text: "Requiere una inversión inicial elevada en equipamiento térmico, adecuación de vehículo isotérmico y menaje para eventos masivos", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "D" },
    { n: 29, text: "Necesidad de estandarizar recetas y gramajes por invitado para evitar mermas o faltantes en eventos de gran escala", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "D" },
    { n: 30, text: "Riesgo de cuellos de botella en cocina y transporte si coinciden múltiples eventos de boda o graduación en una misma fecha y franja horaria", type: "Interno", tool: "Ca. Va", impact: "Alto", foda: "D" }
  ],

  strategies: [
    { code: "FO1", group: "FO", label: "MAX/MAX", name: "Posicionamiento “catering formal camba”", cross: "F25, F26 + O17, O18", action: "Convertir la formalización legal integral (SENASAG/Alcaldía, licencia y manuales) y el ecosistema digital en el eje comercial con sello de facturación.", done: true },
    { code: "FO2", group: "FO", label: "MAX/MAX", name: "Oferta de temporada alta", cross: "F19, F20 + O4, O5", action: "Lanzar la campaña “Temporada Alta Camba” (sep–dic) con reservas anticipadas, cupos limitados y menús tradicionales estacionales.", done: false },
    { code: "FO3", group: "FO", label: "MAX/MAX", name: "Motor de captación digital", cross: "F26 + O6", action: "Activar cotizador automático en WhatsApp Business, Instagram y web con respuesta en menos de 30 minutos para capturar >75% de cotizaciones digitales.", done: true },
    { code: "FO4", group: "FO", label: "MAX/MAX", name: "Logística de precisión por anillos", cross: "F21, F22, F24 + O7", action: "Aplicar planificación GPS con ventanas horarias por anillo de Santa Cruz y promesa contractual de entrega con margen de 30 minutos.", done: false },
    { code: "FO5", group: "FO", label: "MAX/MAX", name: "Diferenciación por logística inversa", cross: "F23 + O17", action: "Incluir en toda cotización el servicio llave en mano con recogida programada de ollas, termos y vajilla posterior al evento.", done: true },
    { code: "FO6", group: "FO", label: "MAX/MAX", name: "Estabilidad de abastecimiento de guarniciones", cross: "F19, F20 + O14", action: "Formalizar acuerdos anuales con marcas industriales (Victoria, Lazzaroni, Famosa y Té Windsor) para fijar precio y disponibilidad.", done: false },

    { code: "FA1", group: "FA", label: "MAX/MIN", name: "Expansión por diferenciación formal", cross: "F25, F26 + A11, A12", action: "Capturar bodas, graduaciones y empresas destacando licencia, registro sanitario y facturación frente a la competencia informal.", done: true },
    { code: "FA2", group: "FA", label: "MAX/MIN", name: "Diversificación de rangos de precio", cross: "F19, F20, F21 + A1, A9, A10", action: "Segmentar packs en esencial, clásico y premium con transporte isotérmico permanente frente al calor >30 °C e inflación agropecuaria.", done: true },
    { code: "FA3", group: "FA", label: "MAX/MIN", name: "Ventaja en puntualidad y postventa", cross: "F22, F23, F24 + A2, A15", action: "Optimizar rutas GPS para compensar el alza del diésel (20%–25%) y destacar retorno de menaje en comparativas de 3 a 5 cotizaciones.", done: false },
    { code: "FA4", group: "FA", label: "MAX/MIN", name: "Cumplimiento normativo y ambiental", cross: "F25 + A3, A8", action: "Mantener registros SENASAG/Alcaldía vigentes y sustituir envases de plastoformo por menaje reutilizable y empaques biodegradables.", done: false },
    { code: "FA5", group: "FA", label: "MAX/MIN", name: "Seguridad de abastecimiento", cross: "F21, F22 + A13", action: "Duplicar lista de proveedores de carne, queso y almidón de yuca y mantener stock mínimo en cámaras de frío ante bloqueos.", done: false },

    { code: "DO1", group: "DO", label: "MIN/MAX", name: "Capacidad productiva flexible", cross: "D27 + O4, O5", action: "Crear un banco de cocineros y horneros asociados por turnos con capacitación tradicional para atender picos de hasta 45%.", done: false },
    { code: "DO2", group: "DO", label: "MIN/MAX", name: "Financiamiento de la inversión inicial", cross: "D28 + O17, O18", action: "Estructurar arranque con leasing del furgón isotérmico y conservadoras, más anticipos de reserva y paquetes corporativos.", done: false },
    { code: "DO3", group: "DO", label: "MIN/MAX", name: "Estandarización asistida por tecnología", cross: "D29 + O6, O14", action: "Elaborar manual de recetas con gramaje por invitado, tablón de costos vivo y cotizador digital automático de insumos y mermas.", done: true },
    { code: "DO4", group: "DO", label: "MIN/MAX", name: "Gestión de agenda en picos", cross: "D30 + O5, O7", action: "Calendario con límite de dos eventos simultáneos por franja horaria, rutas GPS precargadas y subcontratación en fechas pico.", done: true },

    { code: "DA1", group: "DA", label: "MIN/MIN", name: "Arranque de bajo riesgo y precios protegidos", cross: "D28 + A1, A10", action: "Operar con equipos arrendados y cláusula de reajuste por inflación en contratos mayores a 60 días.", done: false },
    { code: "DA2", group: "DA", label: "MIN/MIN", name: "Protección de agenda frente a rivalidad", cross: "D30 + A11, A15", action: "Tope máximo de eventos por fecha/franja, anticipo y contrato exclusivo 45 días antes del evento.", done: true },
    { code: "DA3", group: "DA", label: "MIN/MIN", name: "Continuidad ante calor y personal", cross: "D27 + A9", action: "Preparaciones anticipadas con frío controlado, manual de manipulación y capacitación cruzada del equipo.", done: false },
    { code: "DA4", group: "DA", label: "MIN/MIN", name: "Control de mermas y compras críticas", cross: "D29 + A13", action: "Control de mermas con tolerancia máxima del 3%, conciliación diaria de gramajes y compras con margen de seguridad del 5%.", done: true }
  ],

  roadmap: [
    {
      phase: "Fase 1 · Inmediato (0 a 3 meses)",
      dates: "Diciembre 2026 – Marzo 2027",
      color: "#C45A28",
      tasks: [
        { id: "rm-1", text: "Cerrar registro SENASAG y Alcaldía, licencia vigente y manuales de higiene (A3, A8, F25).", done: true },
        { id: "rm-2", text: "Publicar sistema de cotización digital con respuesta <30 min y portafolio formal (O6, F26, FA1).", done: true },
        { id: "rm-3", text: "Definir manual de gramajes y control de mermas con tolerancia ≤3% (D29, DA4, DO3).", done: false },
        { id: "rm-4", text: "Fijar límite de 2 eventos simultáneos por franja horaria y contrato de reserva (D30, A15, DA2).", done: true }
      ]
    },
    {
      phase: "Fase 2 · Corto Plazo (3 a 6 meses)",
      dates: "Abril – Junio 2027",
      color: "#20638E",
      tasks: [
        { id: "rm-5", text: "Lanzar campaña “Temporada Alta Camba” con 3 rangos de precio por pack (F19, F20, O5, FO2).", done: false },
        { id: "rm-6", text: "Formalizar acuerdos con doble proveedor de carne/queso/yuca y marcas industriales (FA5, FO6).", done: false },
        { id: "rm-7", text: "Optimizar rutas GPS por anillo y medir consumo de combustible por evento (A2, O7, FA3).", done: false },
        { id: "rm-8", text: "Activar banco de cocineros y horneros asociados por turnos para picos (D27, DO1, DO4).", done: false }
      ]
    },
    {
      phase: "Fase 3 · Mediano Plazo (6 a 12 meses)",
      dates: "Julio – Diciembre 2027",
      color: "#143D2B",
      tasks: [
        { id: "rm-9", text: "Financiar equipamiento térmico y vehículo isotérmico mediante leasing y anticipos (D28, DO2).", done: false },
        { id: "rm-10", text: "Consolidar la marca “catering camba formal con retorno de menaje” (O17, F23, FO5).", done: false },
        { id: "rm-11", text: "Institucionalizar tablero de KPIs (puntualidad, merma, ocupación, costo logístico, conversión).", done: false },
        { id: "rm-12", text: "Establecer contratos marco anuales con empresas, wedding planners y graduaciones (O18, FA1).", done: false }
      ]
    }
  ],

  demoOrders: [
    {
      id: "CC-2026-1001",
      createdAt: "2026-12-10T14:20:00",
      customer: { name: "Valeria Mendoza Ríos", phone: "77041235", email: "valeria.mendoza@correo.bo", nit: "5489621014", needsInvoice: true, company: "Familia Mendoza – Boda" },
      event: { type: "Boda", date: "2026-12-27", slot: "Almuerzo (11:30–14:30)", address: "Quinta Los Tajibos, 5to Anillo Norte", notes: "Mesas con centro tradicional cruceño." },
      items: [
        { id: "alm-3", name: "Almuerzo 3 · Gran Gala Cruceña", choice: "Mixto (Keperí + Lechón)", qty: 120, unitPrice: 108.00, unitCost: 43.75 },
        { id: "add-menaje", name: "Pack Menaje y Logística Inversa", choice: "Estilo tradicional (ollas de barro)", qty: 1, unitPrice: 2000.00, unitCost: 420.00 },
        { id: "add-personal", name: "Pack Personal en Sitio (6–8 h)", choice: "Turno Almuerzo (11:00 – 19:00)", qty: 1, unitPrice: 2400.00, unitCost: 1920.00 }
      ],
      subtotal: 17360.00,
      discount: 0,
      total: 17360.00,
      depositPct: 30,
      depositAmount: 5208.00,
      paidAmount: 17360.00,
      paymentMethod: "QR Simple",
      paymentRef: "QRS-8841209",
      status: "Entregado"
    },
    {
      id: "CC-2026-1002",
      createdAt: "2026-12-14T09:45:00",
      customer: { name: "Colegio Franco Boliviano — Promo 2026", phone: "76319844", email: "promo2026@colegio.bo", nit: "1029384015", needsInvoice: true, company: "Promoción 2026" },
      event: { type: "Graduación", date: "2026-12-28", slot: "Cena (19:00–22:30)", address: "Salón Sirionó, Fexpocruz", notes: "Entrega puntual 18:30 con rampa." },
      items: [
        { id: "alm-2", name: "Almuerzo 2 · Fiesta Camba", choice: "Lengua picante", qty: 150, unitPrice: 77.67, unitCost: 30.70 },
        { id: "add-menaje", name: "Pack Menaje y Logística Inversa", choice: "Juego completo (~100 invitados)", qty: 2, unitPrice: 2000.00, unitCost: 420.00 }
      ],
      subtotal: 15650.50,
      discount: 0,
      total: 15650.50,
      depositPct: 30,
      depositAmount: 4695.15,
      paidAmount: 4695.15,
      paymentMethod: "Transferencia Bancaria",
      paymentRef: "BUN-449012",
      status: "En preparación"
    },
    {
      id: "CC-2026-1003",
      createdAt: "2026-12-17T11:10:00",
      customer: { name: "Carlos Eduardo Paniagua", phone: "75098321", email: "cpaniagua@agroscz.bo", nit: "3124567019", needsInvoice: true, company: "AgroIndustrias Oriente S.A." },
      event: { type: "Corporativo", date: "2026-12-29", slot: "Mañana (07:30–10:30)", address: "Torre Equipetrol, Piso 8", notes: "Desayuno ejecutivo para cierre anual." },
      items: [
        { id: "des-3", name: "Desayuno 3 · Completo Especial", choice: "Capuchino clásico", qty: 65, unitPrice: 31.50, unitCost: 13.40 }
      ],
      subtotal: 2047.50,
      discount: 204.75,
      promoCode: "CAMBA10",
      total: 1842.75,
      depositPct: 30,
      depositAmount: 552.83,
      paidAmount: 552.83,
      paymentMethod: "QR Simple",
      paymentRef: "QRS-9910443",
      status: "Anticipo verificado"
    },
    {
      id: "CC-2026-1004",
      createdAt: "2026-12-18T16:30:00",
      customer: { name: "Sofía Justiniano Salvatierra", phone: "78442109", email: "sofia.justiniano@mail.com", nit: "", needsInvoice: false, company: "Evento Familiar" },
      event: { type: "Familiar", date: "2026-12-30", slot: "Almuerzo (11:30–14:30)", address: "Barrio Las Palmas, 3er Anillo Interno", notes: "Aniversario de bodas de plata." },
      items: [
        { id: "alm-1", name: "Almuerzo 1 · Tradición de Casa", choice: "Majadito tostado", qty: 70, unitPrice: 65.50, unitCost: 25.23 },
        { id: "add-menaje", name: "Pack Menaje y Logística Inversa", choice: "Estilo tradicional (ollas de barro)", qty: 1, unitPrice: 2000.00, unitCost: 420.00 }
      ],
      subtotal: 6585.00,
      discount: 0,
      total: 6585.00,
      depositPct: 30,
      depositAmount: 1975.50,
      paidAmount: 1975.50,
      paymentMethod: "Tarjeta Visa/Mastercard",
      paymentRef: "VISA-••••4821",
      status: "En ruta GPS"
    },
    {
      id: "CC-2026-1005",
      createdAt: "2026-12-19T10:05:00",
      customer: { name: "Ing. Marcelo Roca Vaca", phone: "72109456", email: "mroca@constructora.bo", nit: "4561239011", needsInvoice: true, company: "Constructora del Este" },
      event: { type: "Corporativo", date: "2026-12-30", slot: "Mañana (07:30–10:30)", address: "Parque Industrial PI-14", notes: "Reunión de directorio." },
      items: [
        { id: "des-2", name: "Desayuno 2 · Clásico Cruceño", choice: "Café molido clásico", qty: 60, unitPrice: 20.50, unitCost: 8.40 }
      ],
      subtotal: 1230.00,
      discount: 0,
      total: 1230.00,
      depositPct: 30,
      depositAmount: 369.00,
      paidAmount: 369.00,
      paymentMethod: "Efectivo / Contra Entrega",
      paymentRef: "EF-REC-2201",
      status: "Menaje retornado"
    },
    {
      id: "CC-2026-1006",
      createdAt: "2026-12-20T18:50:00",
      customer: { name: "Andrea Cuéllar Banegas", phone: "79012567", email: "andrea.cuellar@correo.bo", nit: "6789012013", needsInvoice: true, company: "Bodas & Eventos SCZ" },
      event: { type: "Boda", date: "2027-01-09", slot: "Almuerzo (11:30–14:30)", address: "Urubó Golf Country Club", notes: "Confirmar degustación previa." },
      items: [
        { id: "alm-3", name: "Almuerzo 3 · Gran Gala Cruceña", choice: "Keperí al horno", qty: 90, unitPrice: 108.00, unitCost: 43.75 },
        { id: "add-personal", name: "Pack Personal en Sitio (6–8 h)", choice: "Turno Almuerzo (11:00 – 19:00)", qty: 1, unitPrice: 2400.00, unitCost: 1920.00 }
      ],
      subtotal: 12120.00,
      discount: 0,
      total: 12120.00,
      depositPct: 30,
      depositAmount: 3636.00,
      paidAmount: 0,
      paymentMethod: "Transferencia Bancaria",
      paymentRef: "PENDIENTE",
      status: "Pendiente"
    }
  ]
};
