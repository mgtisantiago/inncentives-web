import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import { locale as rootLocale } from "next/root-params";
import "../globals.css";
import { cn } from "@/lib/utils";
import { DEFAULT_LOCALE, HTML_LANG, LOCALES, isLocale } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Inncentives",
  description:
    "Gestion de compensacion variable: planes que se calculan solos y se auditan sin hojas de calculo.",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function RootLayout(props: LayoutProps<"/[locale]">) {
  const segment = await rootLocale();
  const current = segment && isLocale(segment) ? segment : DEFAULT_LOCALE;

  return (
    <html
      lang={HTML_LANG[current]}
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        inter.variable,
        geistMono.variable,
      )}
    >
      <body className="min-h-full flex flex-col">{props.children}</body>
    </html>
  );
}
