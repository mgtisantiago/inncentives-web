import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";

/**
 * Elige el locale a partir del header `Accept-Language`.
 *
 * Implementacion minima a proposito: con un solo idioma soportado, agregar
 * `negotiator` + `@formatjs/intl-localematcher` seria peso sin beneficio.
 * Si la lista de LOCALES crece, conviene cambiar a esas librerias.
 */
function pickLocale(acceptLanguage: string | null): string {
  if (!acceptLanguage) return DEFAULT_LOCALE;

  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      const quality = q ? Number.parseFloat(q.split("=")[1]) : 1;
      return { tag: tag.trim().toLowerCase(), quality };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }

  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Lookup O(1) sobre el primer segmento en vez de recorrer LOCALES.
  const firstSegment = pathname.split("/", 2)[1] ?? "";
  if (isLocale(firstSegment)) return;

  const locale = pickLocale(request.headers.get("accept-language"));
  request.nextUrl.pathname = `/${locale}${pathname}`;

  const response = NextResponse.redirect(request.nextUrl);

  // La redireccion depende de Accept-Language: sin Vary, un cache
  // intermedio puede servir a un usuario el destino calculado para otro.
  response.headers.set("Vary", "Accept-Language");

  return response;
}

export const config = {
  // Excluye internos de Next, el endpoint de metadata y cualquier archivo
  // con extension (favicon.ico, og.png, robots.txt...).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
