/**
 * Helpers de metadata y datos estructurados (AGENTS §11).
 */

import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n";

/**
 * URL canónica del sitio. En local cae a localhost para que metadataBase y el
 * sitemap sigan resolviendo; en Vercel se da de alta por entorno (AGENTS §14).
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = "Inncentives";

export function absolute(path: string): string {
  return new URL(path, SITE_URL).toString();
}

/** `alternates.languages` con una entrada por locale con contenido real. */
export function languageAlternates(path = ""): Record<string, string> {
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, absolute(`/${locale}${path}`)]),
  );
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: absolute(`/${DEFAULT_LOCALE}`),
    logo: absolute("/inncentives-logo.svg"),
    description:
      "Plataforma de gestión de compensación variable (ICM): calcula, paga y audita los incentivos de ventas de principio a fin.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "San Pedro Garza García",
      addressRegion: "Nuevo León",
      addressCountry: "MX",
    },
    parentOrganization: { "@type": "Organization", name: "Neitek Innovations" },
  } as const;
}

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Incentive Compensation Management",
    operatingSystem: "Web",
    url: absolute(`/${DEFAULT_LOCALE}`),
    description:
      "Automatiza el cálculo, pago y visibilidad de los incentivos de ventas: diseño de planes, cálculo calendarizado, auditoría peso por peso y reporteo por rol.",
    offers: {
      "@type": "Offer",
      // Sin precio público: el sitio califica el lead, no vende en línea.
      availability: "https://schema.org/InStock",
    },
  } as const;
}
