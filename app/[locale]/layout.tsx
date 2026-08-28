import type { Metadata, Viewport } from "next";
import { Geist_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { locale as rootLocale } from "next/root-params";
import "../globals.css";
import { cn } from "@/lib/utils";
import { getContent } from "@/content";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES, isLocale } from "@/lib/i18n";
import {
  SITE_NAME,
  SITE_URL,
  organizationJsonLd,
  softwareApplicationJsonLd,
} from "@/lib/seo";

/**
 * Las dos familias del diseño, autoalojadas por next/font: cero peticiones a
 * fonts.googleapis.com y cero layout shift. Space Grotesk titula, IBM Plex Sans
 * es el cuerpo.
 */
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-plex",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  // Sólo los dos pesos que la portada pinta. La familia no pasa de 700.
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-grotesk",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

/**
 * El className del <html> no depende de props ni de la request:
 * se calcula una vez al cargar el modulo, no en cada render.
 */
const HTML_CLASS = cn(
  "h-full",
  "antialiased",
  "font-sans",
  plex.variable,
  grotesk.variable,
  geistMono.variable,
);

/**
 * La metadata del layout se genera, no se declara: su descripción es copy y
 * depende del idioma de la ruta.
 */
export async function generateMetadata(): Promise<Metadata> {
  const segment = await rootLocale();
  const current = segment && isLocale(segment) ? segment : DEFAULT_LOCALE;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: SITE_NAME,
      template: `%s · ${SITE_NAME}`,
    },
    description: getContent(current).seo.siteDescription,
  };
}

/**
 * El color de la barra del navegador en móvil. En Next va en `viewport`, no en
 * `metadata`. Es un solo valor porque el sitio no tiene modo oscuro: el día que
 * lo tenga, aquí entra el par por esquema de color.
 */
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout(props: LayoutProps<"/[locale]">) {
  const segment = await rootLocale();
  const current = segment && isLocale(segment) ? segment : DEFAULT_LOCALE;
  const { ui, seo } = getContent(current);
  const tidioKey = process.env.NEXT_PUBLIC_TIDIO_KEY;

  return (
    <html lang={HTML_LANG[current]} className={HTML_CLASS}>
      <body className="flex min-h-full flex-col">
        {/* Primer elemento enfocable de la página. */}
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-100 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
        >
          {ui.skipLink}
        </a>

        {props.children}

        <script
          type="application/ld+json"
          // Datos estructurados: JSON generado por nosotros, sin entrada de usuario.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              organizationJsonLd(seo),
              softwareApplicationJsonLd(seo),
            ]),
          }}
        />

        {/*
         * Chat de soporte. Va con lazyOnload a propósito: es JavaScript de
         * terceros y no puede competir por el hilo principal antes del LCP.
         * Sin la llave configurada, el sitio simplemente no lo carga.
         */}
        {tidioKey ? (
          <Script src={`https://code.tidio.co/${tidioKey}.js`} strategy="lazyOnload" />
        ) : null}
      </body>
    </html>
  );
}
