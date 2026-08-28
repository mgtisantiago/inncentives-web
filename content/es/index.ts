/**
 * El paquete de contenido en español.
 *
 * Los archivos siguen separados por tema —es más fácil traducir uno a la vez—
 * y aquí se arman en la forma única que declara `content/types.ts`. El
 * `satisfies` de la última línea es el que convierte «acuérdate de traducir
 * todo» en un error de compilación.
 */

import type { SiteContent } from "@/content/types";

import { CONCEPTO, RECORRIDO } from "@/content/es/diagramas";
import {
  CICLO,
  CTA_FINAL,
  EXPERIENCIA,
  FUNCIONES,
  HERO,
  INTEGRACIONES,
  JOURNEY,
  PARTNERS,
  RECURSOS,
  RESULTADOS,
} from "@/content/es/home";
import { DEMO_HREF, FOOTER, LOGIN_HREF, NAV_LINKS } from "@/content/es/nav";
import { ROLES, ROLES_TITLE } from "@/content/es/roles";
import { SEO } from "@/content/es/seo";
import { UI } from "@/content/es/ui";

export const es = {
  home: {
    hero: HERO,
    journey: JOURNEY,
    experiencia: EXPERIENCIA,
    partners: PARTNERS,
    funciones: FUNCIONES,
    ciclo: CICLO,
    integraciones: INTEGRACIONES,
    resultados: RESULTADOS,
    recursos: RECURSOS,
    ctaFinal: CTA_FINAL,
  },
  roles: { title: ROLES_TITLE, items: ROLES },
  diagrams: { concepto: CONCEPTO, recorrido: RECORRIDO },
  ui: UI,
  nav: {
    links: NAV_LINKS,
    demoHref: DEMO_HREF,
    loginHref: LOGIN_HREF,
    footer: FOOTER,
  },
  seo: SEO,
} satisfies SiteContent;
