/**
 * Helpers de metadata y datos estructurados (AGENTS §11).
 */

import type { SeoCopy } from "@/content/types";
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

export function organizationJsonLd(seo: SeoCopy) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: absolute(`/${DEFAULT_LOCALE}`),
    logo: absolute("/inncentives-logo.svg"),
    description: seo.organization.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: seo.organization.address.locality,
      addressRegion: seo.organization.address.region,
      addressCountry: seo.organization.address.country,
    },
    parentOrganization: {
      "@type": "Organization",
      name: seo.organization.parentName,
    },
  } as const;
}

export function softwareApplicationJsonLd(seo: SeoCopy) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: seo.application.subCategory,
    operatingSystem: "Web",
    url: absolute(`/${DEFAULT_LOCALE}`),
    description: seo.application.description,
    offers: {
      "@type": "Offer",
      // Sin precio público: el sitio califica el lead, no vende en línea.
      availability: "https://schema.org/InStock",
    },
  } as const;
}
