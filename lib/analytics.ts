/**
 * Eventos del sitio (AGENTS §11). Un evento sin tipo no existe.
 *
 * El destino todavía no está decidido, así que `track` sólo empuja al dataLayer
 * si existe y registra en consola en desarrollo. Cuando se elija proveedor, se
 * cambia una función y ningún componente se entera: por eso la unión vive aquí
 * y no en cada punto de disparo.
 */

export type CtaLocation = "header" | "hero" | "cta_band" | "mobile_menu";

export type AnalyticsEvent =
  | { name: "hero_view" }
  | { name: "cta_demo_click"; location: CtaLocation }
  | { name: "form_start" }
  | { name: "form_submit_success" }
  | { name: "form_submit_error"; reason: string }
  | { name: "resource_download"; resource: string }
  | { name: "scroll_depth"; percent: 25 | 50 | 75 | 100 };

type DataLayerWindow = Window & {
  dataLayer?: Record<string, unknown>[];
};

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;

  const { name, ...params } = event;
  const dataLayer = (window as DataLayerWindow).dataLayer;
  dataLayer?.push({ event: name, ...params });

  if (process.env.NODE_ENV === "development") {
    console.info("[analytics]", name, params);
  }
}
