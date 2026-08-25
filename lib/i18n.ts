/**
 * Configuracion de idiomas del sitio.
 *
 * `LOCALES` refleja los idiomas que HOY tienen contenido, no los planeados:
 * agregar un locale aqui genera su ruta en el build. Para sumar ingles,
 * crea `content/en/` con el copy y despues añade "en" a esta lista.
 */
export const LOCALES = ["es"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";

/**
 * Segmento de URL -> valor del atributo `lang` de <html>.
 *
 * La URL usa el codigo corto (`/es`) para no amarrar el sitio a un pais,
 * mientras que `lang` si declara la region porque afecta a lectores de
 * pantalla, hyphenation y formato de numeros.
 */
export const HTML_LANG: Record<Locale, string> = {
  es: "es-MX",
};

/**
 * Set para lookups O(1). `isLocale` corre en cada request desde proxy.ts,
 * asi que el .includes() lineal del array no aplica aqui.
 */
const LOCALE_SET: ReadonlySet<string> = new Set(LOCALES);

export function isLocale(value: string): value is Locale {
  return LOCALE_SET.has(value);
}
