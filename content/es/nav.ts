/**
 * Enlaces de navegación del sitio.
 *
 * Los destinos apuntan a rutas que todavía no existen: en v1 sólo está la
 * portada. Fue una decisión explícita dejarlos así (devuelven el not-found del
 * sitio) en lugar de crear páginas «en construcción» que no aportan nada.
 */

export type NavLink = {
  readonly key: string;
  readonly label: string;
  readonly href: string;
};

export const NAV_LINKS: readonly NavLink[] = [
  { key: "producto", label: "Producto", href: "/producto" },
  { key: "soluciones", label: "Soluciones", href: "/soluciones" },
  { key: "casos", label: "Casos de éxito", href: "/casos-de-exito" },
  { key: "recursos", label: "Recursos", href: "/recursos" },
] as const;

/** Destino de todo CTA primario. La página la construye el prompt del formulario. */
export const DEMO_HREF = "/demo";
export const LOGIN_HREF = "/acceso";

export const FOOTER = {
  legal: "© 2026 Inncentives | San Pedro Garza García, Nuevo León, México",
  byline: "ICM Solutions by Neitek",
} as const;
