import type { MetadataRoute } from "next";

import { LOCALES } from "@/lib/i18n";
import { absolute } from "@/lib/seo";

/**
 * Una entrada por locale con contenido real. `LOCALES` refleja lo que existe,
 * no lo planeado (AGENTS §14), así que el sitemap no puede desincronizarse.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.map((locale) => ({
    url: absolute(`/${locale}`),
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 1,
  }));
}
