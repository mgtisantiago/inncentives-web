/**
 * Copy y datos de la portada.
 *
 * El texto es contrato: sale verbatim de design/home-2026-08-26/index.html y no
 * se edita sin volver a pasar por el prompt. Vive aquí y no incrustado en JSX
 * para que traducirlo sea copiar este archivo a content/<locale>/ (AGENTS §9).
 */

export const HERO = {
  title: "Compensación variable sin errores ni retrasos",
  lead: "Automatiza el cálculo, pago y visibilidad de tus incentivos de ventas de principio a fin, con la plataforma ICM de Neitek.",
  primaryCta: "Agendar demo",
  secondaryCta: "Ver cómo funciona",
  caption:
    "POS, CRM, reglas y calendario: el dato crudo y disperso. Una sola pieza: lo disperso entra, el motor no para, el número sale vivo y con explicación.",
} as const;

/** Las cuatro escenas del recorrido narrado del hero. */
export type JourneyStep = {
  readonly label: string;
  readonly title: string;
  readonly body: string;
};

export const JOURNEY: readonly JourneyStep[] = [
  {
    label: "01 · DATOS",
    title: "Todo empieza con una venta",
    body: "En segundos se dispersa: POS, CRM, hoja de cálculo. Un mismo hecho, contado de formas distintas.",
  },
  {
    label: "02 · CÁLCULOS",
    title: "Un motor que nunca se detiene",
    body: "Cuota, logro y aceleradores se aplican automáticamente, todos los días. Sin cierre de mes a mano, sin fórmulas que solo una persona entiende.",
  },
  {
    label: "03 · RESULTADOS",
    title: "El número se explica solo",
    body: "Cada peso muestra de dónde viene. El equipo deja de dudar y finanzas colabora con eficiencia.",
  },
  {
    label: "RECORRIDO COMPLETO",
    title: "Compensación variable automatizada",
    body: "No solo ganaste tiempo: recuperaste la palanca que mueve el desempeño de tu equipo.",
  },
] as const;

export const EXPERIENCIA = {
  title: "Gestión de Compensación por Incentivos (ICM)",
  lead: "Con el respaldo de Neitek Innovations en implementación de ICM",
  stats: [
    { eyebrow: "EXPERIENCIA", value: "14", label: "Años de experiencia" },
    { eyebrow: "CONSULTORÍA", value: "+200K", label: "Horas de consultoría" },
    { eyebrow: "CALIDAD", value: "40+", label: "Proyectos implementados" },
  ],
} as const;

export const PARTNERS = {
  title: "Partners que respaldan la implementación",
  lead: "Trabajamos con aliados tecnológicos y de consultoría para llevar Inncentives a más equipos. Sección en construcción — espacio propuesto para logos y categorías de partner.",
  logos: [
    { src: "/partner-cerebras.svg", alt: "Cerebras", width: 170, height: 46 },
    { src: "/partner-paypal.svg", alt: "PayPal", width: 170, height: 40 },
    { src: "/partner-cognition.svg", alt: "Cognition", width: 170, height: 36 },
    { src: "/partner-amazon.svg", alt: "Amazon", width: 150, height: 48 },
  ],
} as const;

export type FeatureIcon = "planes" | "calculo" | "auditoria" | "reporteo";

export const FUNCIONES = {
  title: "Funciones claves",
  lead: "Reemplaza procesos manuales con la única plataforma que une ventas y finanzas a la velocidad del negocio.",
  cta: "Ver más funciones",
  ctaHref: "/producto",
  items: [
    {
      icon: "planes",
      title: "Diseño dinámico de planes",
      body: "Configura reglas y componentes ilimitados para cualquier grupo de vendedores, producto o territorio.",
    },
    {
      icon: "calculo",
      title: "Cálculo automatizado",
      body: "Ejecución calendarizada de eventos, sin intervención manual en cada periodo.",
    },
    {
      icon: "auditoria",
      title: "Auditoría de pagos",
      body: "Trazabilidad peso por peso de cada cálculo, para cerrar el ciclo sin reconciliaciones manuales.",
    },
    {
      icon: "reporteo",
      title: "Reporteo en tiempo real",
      body: "Dashboards por rol conectados directo a los datos, con estados de cuenta de primera mano.",
    },
  ] satisfies readonly { icon: FeatureIcon; title: string; body: string }[],
} as const;

export const CICLO = {
  title: "Todo el ciclo de compensación, en una sola herramienta",
  lead: "Desde la carga de datos hasta la exportación a nómina, sin hojas de cálculo intermedias",
  panels: [
    {
      scene: "plan",
      title: "Diseño dinámico de planes",
      body: "Configura reglas y componentes ilimitados para cualquier grupo de vendedores, producto o territorio.",
    },
    {
      scene: "calculo",
      title: "Cálculo automatizado",
      body: "Cargas de datos, ejecución calendarizada y resultados sin intervención manual en cada ciclo.",
    },
    {
      scene: "reporteo",
      title: "Reporteo y API",
      body: "Dashboards en tiempo real para cada rol, más una API para consumir resultados donde los necesites.",
    },
  ] satisfies readonly {
    scene: "plan" | "calculo" | "reporteo";
    title: string;
    body: string;
  }[],
} as const;

export const INTEGRACIONES = {
  title: "Integraciones con fuentes de datos",
  lead: "Conecta Inncentives con tus herramientas favoritas de recursos humanos, productividad y comunicación para mantener el flujo de datos y el rendimiento en constante mejora.",
  strip: {
    src: "/integraciones.png",
    alt: "Salesforce, Workday, SAP, SQL Server, PostgreSQL, MySQL, Google Sheets, Excel",
    // Medidas reales del viewBox del activo. Declarar 1000 de ancho dejaba
    // 142px de blanco por copia y el marquee se veía cortado.
    width: 858,
    height: 85,
  },
} as const;

export const RESULTADOS = {
  title: "Resultados reales, no promesas",
  lead: "Grupo Locsa · Seguridad y vigilancia. 5,000+ colaboradores, compensación variable completamente automatizada.",
  logo: { src: "/cliente-locsa.svg", alt: "Grupo Locsa", width: 191, height: 66 },
  stats: [
    { value: "98%", label: "Reducción de errores en los planes de compensación" },
    { value: "100%", label: "De los pagos, con auditoría completa" },
    { value: "5→1", label: "Días para el cierre mensual de comisiones" },
  ],
  quote:
    "“Grupo Locsa reemplazó procesos manuales y hojas de cálculo por un modelo integral en Inncentives, con portales de visibilidad por rol y auditoría completa”",
  cta: "Ver caso de éxito",
  ctaHref: "/casos-de-exito/locsa",
} as const;

export const RECURSOS = {
  title: "Recursos de compensación variable",
  lead: "Guías y artículos sobre compensación variable, sumándose de forma continúa",
  items: [
    {
      variant: "feature",
      tag: "Guía",
      title: "Cómo diseñar un plan de comisiones",
      body: "Un marco práctico para estructurar reglas, cuotas y aceleradores.",
      image: { src: "/inicio-guia-1.webp", width: 400, height: 300 },
      /**
       * El descargable es el único recurso enlazado: es lo que hace que exista
       * el evento resource_download. El PDF llega después; mientras el archivo
       * no esté en public/recursos/, la tarjeta se renderiza sin enlace.
       */
      download: {
        file: "/recursos/guia-plan-de-comisiones.pdf",
        id: "guia-plan-de-comisiones",
      },
    },
    {
      variant: "article",
      tag: "Blog",
      date: "Agosto 02, 2026",
      title: "Tendencias en ICM 2026",
      body: "Qué están priorizando los equipos de RevOps este año.",
      image: { src: "/ilustracion-blog.svg", width: 352, height: 200 },
      // El activo de blog ya trae su placa incrustada; el de webinar no.
      plate: false,
    },
    {
      variant: "article",
      tag: "Webinar",
      date: "Agosto 04, 2026",
      title: "De hojas de cálculo a ICM: casos reales",
      body: "Conversación con equipos que hicieron la transición.",
      image: { src: "/ilustracion-webinar.svg", width: 280, height: 160 },
      plate: true,
    },
  ],
} as const;

export const CTA_FINAL = {
  title: "Ponle fin a los errores de compensación variable",
  primary: "Agendar demo",
  secondary: "Contactar a ventas",
  secondaryHref: "/contacto",
} as const;
