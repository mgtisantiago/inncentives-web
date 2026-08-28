/**
 * Texto de los diagramas de la portada.
 *
 * Los diagramas son componentes portables (AGENTS §7): su geometría es
 * contrato y vive dentro del componente, pero el idioma no puede vivir ahí o
 * dejarían de ser portables. Todo lo que se lee entra por props desde aquí.
 *
 * Los datos son de demostración, no de un cliente: representan un periodo
 * cualquiera para que el visitante vea la forma del producto. Al traducirse,
 * el archivo en inglés decide sus propios importes y formatos de fecha.
 */

import type {
  ConceptCopy,
  JourneyCopy,
} from "@/components/diagrams/home-diagrams";

/** Las tres figuras conceptuales de «Todo el ciclo». */
export const CONCEPTO: ConceptCopy = {
  plan: {
    alt: "Diagrama conceptual: varios componentes de compensación se combinan para formar un plan",
    top: "COMPONENTES",
    bottom: "UN PLAN",
  },
  calculo: {
    alt: "Diagrama conceptual: los datos entran, las reglas se aplican solas y sale el resultado, repitiéndose cada ciclo",
    steps: ["DATOS", "REGLAS", "RESULTADO"],
    footer: "se repite cada ciclo, sin intervención",
  },
  reporteo: {
    alt: "Diagrama conceptual: un mismo cálculo se distribuye a distintos roles y a otros sistemas",
    top: "UN MISMO CÁLCULO",
    targets: ["vendedor", "gerente", "finanzas", "otros", "sistemas"],
    footer: "cada quien lo ve donde lo necesita",
  },
} as const;

/** El recorrido narrado del hero: cuatro escenas y el escenario final. */
export const RECORRIDO: JourneyCopy = {
  chips: [
    [
      { tag: "POS", label: "Sucursal 04", value: "$18,400" },
      { tag: "CRM", label: "Contrato 2091", value: "$62,750" },
      { tag: "HOJA", label: "cierre_v7.xlsx", value: "$17,900" },
      { tag: "TICKET", label: "Folio 4471", value: "Sin conciliar" },
    ],
    [
      { tag: "CUOTA", label: "Julio · día 22", value: "92%" },
      { tag: "ACELERADOR", label: "Tramo 3", value: "×1.4" },
      { tag: "REGLA", label: "Escalonado", value: "Aplicada" },
      { tag: "MOTOR", label: "Cálculo continuo", value: "24/7" },
    ],
    [
      { tag: "COMISIÓN", label: "Julio 2026", value: "$36,880" },
      { tag: "DESGLOSE", label: "3 conceptos", value: "Detallado" },
      { tag: "ESTADO", label: "Revisión finanzas", value: "Aprobado" },
      { tag: "¿POR QUÉ?", label: "Trazabilidad", value: "100%" },
    ],
    [
      { tag: "CIERRE", label: "Días por ciclo", value: "5 → 1" },
      { tag: "ERRORES", label: "En planes de pago", value: "−98%" },
      { tag: "AUDITORÍA", label: "Cada cálculo", value: "100%" },
      { tag: "EQUIPO", label: "Su número, al día", value: "Sin dudas" },
    ],
  ],

  sources: {
    tag: "VENTAS",
    rows: [
      ["POS · Suc. 04", "$18,400"],
      ["CRM · Contrato 2091", "$62,750"],
    ],
  },
  rules: {
    tag: "REGLAS",
    rows: [
      ["Cuota trimestral", "92 %"],
      ["Acelerador >100 %", "1.4×"],
    ],
  },
  period: {
    tag: "PERIODO",
    rows: [["Julio · día 22 de 31", "71 %"]],
  },

  engine: {
    title: "Cálculos automatizados",
    value: "24/7",
    label: "MOTOR DE CÁLCULO",
    labelStacked: "SIN CIERRE",
    formula: "cuota × logro × acelerador 1.4×",
  },

  result: {
    title: "Tus números en vivo, con total visibilidad",
    live: "RECALCULADO HACE 3 S",
    liveStacked: "EN VIVO",
    eyebrow: "COMISIÓN DEL PERIODO",
    symbol: "$",
    amountPrefix: "184,9",
    amountStacked: "$184,920",
    currency: "MXN",
    note: ["se actualizó con ", "2 ventas nuevas", " y el acelerador"],
    approved: "Aprobado",
    why: "¿Por qué?",
  },

  people: [
    { initials: "MR", name: "Mariana Rosas", amount: "$41,300", warn: true },
    { initials: "JP", name: "Jorge Pérez", amount: "$28,145" },
    { initials: "AC", name: "Ana Caballero", amount: "$36,880" },
  ],

  stacked: {
    sourcesTitle: "Todo lo que entra, sin capturas manuales",
    chips: [
      { text: "Cuota trimestral · 92 %", warn: false },
      { text: "Acelerador 1.4×", warn: true },
      { text: "Julio · día 22 de 31", warn: false },
    ],
  },

  controls: {
    intro: "EL RECORRIDO",
    done: "RECORRIDO COMPLETO",
    prev: "Escena anterior",
    next: "Escena siguiente",
    play: "Reproducir el recorrido",
    pause: "Pausar el recorrido",
    restart: "Reiniciar el recorrido",
    scene: "Escena {n} de {total}: {title}",
  },
} as const;
