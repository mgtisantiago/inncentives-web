/**
 * Los cuatro roles del ciclo de compensación y el diagrama de cada uno.
 *
 * Los cuatro diagramas del diseño comparten geometría exacta: tres tarjetas de
 * entrada, un panel de reglas con tres chips, un badge de resultado y dos
 * estadísticas. Por eso son un solo componente (RoleFlow) alimentado por estos
 * datos, y no cuatro componentes (AGENTS §7).
 *
 * Los topes de caracteres de cada campo están declarados en el tipo del
 * componente, no aquí: con coordenadas fijas, un valor largo se sale del rect
 * en silencio. RoleFlow avisa en desarrollo cuando se excede.
 */

import type { RoleFlowData } from "@/components/diagrams/home-diagrams";

export type Role = {
  readonly key: string;
  readonly name: string;
  readonly desc: string;
  readonly features: readonly [string, string];
  readonly diagram: RoleFlowData;
};

export const ROLES: readonly Role[] = [
  {
    key: "revops",
    name: "RevOps",
    desc: "Diseña y ajusta planes de compensación sin depender de desarrollo, con reglas tan complejas como tu negocio lo requiera.",
    features: [
      "Modelador visual de planes y reglas de pago",
      "Clonación de planes entre periodos o equipos",
    ],
    diagram: {
      tag: "MODELADOR DE PLANES",
      title: "Reglas que se publican solas",
      badge: "SIN CÓDIGO",
      alt: "Diagrama: componentes, KPI y meta grupal se combinan en una regla de pago que corre sola cada cierre",
      inputs: [
        { label: "COMPONENTE", value: "Cuota base" },
        { label: "KPI", value: "Margen ≥ 22 %" },
        { label: "META GRUPAL", value: "Equipo Norte" },
      ],
      ruleTitle: "REGLA DE PAGO",
      chips: [
        { text: "SI logro > 100 %" },
        { text: "× 1.4", highlight: true },
        { text: "tope 200 %" },
      ],
      note: "Aplica a 4 grupos elegibles",
      icon: "calendar",
      outcome: ["Corre solo", "cada cierre"],
      stats: [
        { label: "PLANES ACTIVOS", value: "18 · ilimitados" },
        { label: "ÚLTIMO CÁLCULO", value: "hace 4 min" },
      ],
    },
  },
  {
    key: "finanzas",
    name: "Finanzas",
    desc: "Cierra el ciclo de comisiones con trazabilidad completa y sin reconciliaciones manuales de última hora.",
    features: [
      "Exportación directa a los sistemas de pago",
      "Auditoría completa de cada cálculo",
    ],
    diagram: {
      tag: "CIERRE Y AUDITORÍA",
      title: "Cada peso, con su rastro",
      badge: "TRAZABLE",
      alt: "Diagrama: el origen, la regla y el ajuste quedan registrados en la traza del cálculo y salen a nómina sin reconciliar",
      inputs: [
        { label: "ORIGEN", value: "Venta en CRM" },
        { label: "REGLA", value: "Cuota 92 %" },
        { label: "AJUSTE", value: "Acelerador × 1.4" },
      ],
      ruleTitle: "TRAZA DEL CÁLCULO",
      chips: [
        { text: "base 3 %" },
        { text: "× 1.4", highlight: true },
        { text: "+ spiff" },
      ],
      note: "cada paso queda registrado",
      icon: "check",
      outcome: ["Sale a nómina", "sin reconciliar"],
      stats: [
        { label: "DIFERENCIAS", value: "0 manuales" },
        { label: "CIERRE", value: "3 min" },
      ],
    },
  },
  {
    key: "ventas",
    name: "Ventas",
    desc: "Consulta tu compensación al día, sin esperar el cierre de mes para saber cuánto vas a recibir.",
    features: [
      "Estado de cuenta y desempeño en línea",
      "Comparativa de cuota versus cumplimiento",
    ],
    diagram: {
      tag: "MI COMPENSACIÓN",
      title: "Tu número, hoy mismo",
      badge: "AL DÍA",
      alt: "Diagrama: la venta, la cuota y el spiff forman mi número del día, sin esperar el cierre de mes",
      inputs: [
        { label: "VENTA", value: "Contrato cerrado" },
        { label: "CUOTA", value: "128 % de logro" },
        { label: "SPIFF", value: "Producto Premium" },
      ],
      ruleTitle: "MI NÚMERO HOY",
      chips: [
        { text: "logro 128 %" },
        { text: "× 1.4", highlight: true },
        { text: "spiff premium" },
      ],
      note: "se actualiza cada día, no cada mes",
      icon: "clock",
      outcome: ["Sin esperar", "el cierre de mes"],
      stats: [
        { label: "CONSULTA", value: "cuando quieras" },
        { label: "DETALLE", value: "peso por peso" },
      ],
    },
  },
  {
    key: "rrhh",
    name: "RRHH",
    desc: "Estandariza cómo se paga la compensación variable en toda la empresa, con visibilidad centralizada.",
    features: [
      "Reportes de cumplimiento por equipos",
      "Configuración multi-empresa y multi-idioma",
    ],
    diagram: {
      tag: "GOBIERNO GLOBAL",
      title: "Una política, todos los países",
      badge: "MULTI-PAÍS",
      alt: "Diagrama: varias empresas comparten una misma política de pago y un solo reporte de cumplimiento",
      inputs: [
        { label: "EMPRESA", value: "México" },
        { label: "EMPRESA", value: "Colombia" },
        { label: "EMPRESA", value: "Brasil" },
      ],
      ruleTitle: "MISMA POLÍTICA DE PAGO",
      chips: [
        { text: "mismas reglas" },
        { text: "3 idiomas", highlight: true },
        { text: "3 monedas" },
      ],
      note: "una sola definición para todos",
      icon: "globe",
      outcome: ["Un solo reporte", "de cumplimiento"],
      stats: [
        { label: "EMPRESAS", value: "6 · un solo modelo" },
        { label: "REPORTE", value: "mensual, automático" },
      ],
    },
  },
] as const;

export const ROLES_TITLE = "Pensado para cada rol en el ciclo de compensación";
