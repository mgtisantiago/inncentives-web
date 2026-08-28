/**
 * Textos de metadata y de datos estructurados.
 *
 * Viven aquí y no en `lib/seo.ts` por la misma razón que el resto del copy: son
 * idioma. `lib/seo.ts` se queda con lo que no lo es — la URL canónica, los
 * alternates y la forma del JSON-LD.
 *
 * La dirección postal también es contenido: «Nuevo León» no se traduce, pero
 * tampoco se inventa desde un componente.
 */

export const SEO = {
  /** Descripción por defecto del sitio, para las rutas sin una propia. */
  siteDescription:
    "Gestión de compensación variable: planes que se calculan solos y se auditan sin hojas de cálculo.",

  home: {
    /** Título absoluto: no pasa por la plantilla `%s · Inncentives`. */
    title: "Inncentives · Compensación variable sin errores ni retrasos",
    /** El de compartir, sin la marca: la tarjeta ya la muestra aparte. */
    socialTitle: "Compensación variable sin errores ni retrasos",
    ogLocale: "es_MX",
  },

  organization: {
    description:
      "Plataforma de gestión de compensación variable (ICM): calcula, paga y audita los incentivos de ventas de principio a fin.",
    parentName: "Neitek Innovations",
    address: {
      locality: "San Pedro Garza García",
      region: "Nuevo León",
      country: "MX",
    },
  },

  application: {
    description:
      "Automatiza el cálculo, pago y visibilidad de los incentivos de ventas: diseño de planes, cálculo calendarizado, auditoría peso por peso y reporteo por rol.",
    /** Categoría de schema.org: es vocabulario del estándar, no se traduce. */
    subCategory: "Incentive Compensation Management",
  },
} as const;
