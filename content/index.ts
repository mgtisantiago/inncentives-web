/**
 * Resolutor de contenido: dado un locale, el copy de ese idioma.
 *
 * **Por qué existe.** Mover el copy a `content/` no basta. Mientras cada
 * componente escriba `from "@/content/es/..."`, el idioma queda cableado en el
 * import y una portada servida en `/en` seguiría mostrando español: el import
 * gana sobre la URL. Esta función es la pieza que hace que el idioma lo decida
 * la ruta.
 *
 * **Cómo se suma un idioma.** Se crea `content/en/` con los mismos archivos,
 * se agrega una línea al mapa de abajo y otra a `LOCALES` en `lib/i18n.ts`. No
 * se abre un solo componente.
 *
 * **Sobre el import estático.** El mapa importa todos los idiomas de golpe, no
 * bajo demanda. Es deliberado: `getContent` se llama desde Server Components
 * en el render, y volverlo asíncrono contagiaría un `await` a cada sección
 * para ahorrar unos kilobytes que nunca llegan al navegador. Si algún día el
 * catálogo crece hasta pesar en el arranque del servidor, aquí es donde se
 * cambia — y sólo aquí.
 */

import type { Locale } from "@/lib/i18n";
import type { SiteContent } from "@/content/types";

import { es } from "@/content/es";

const CONTENT: Record<Locale, SiteContent> = { es };

export function getContent(locale: Locale): SiteContent {
  return CONTENT[locale];
}
