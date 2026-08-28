import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { ConceptFigure, HeroJourney } from "@/components/diagrams/home-diagrams";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Recursos } from "@/components/sections/recursos";
import { Resultados } from "@/components/sections/resultados";
import { Roles } from "@/components/sections/roles";
import { Row, Section, SectionBody } from "@/components/sections/section";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CtaLink, PageAnalytics } from "@/components/ui/analytics";
import { CountUp, Reveal } from "@/components/ui/in-view";
import type { FeatureIcon } from "@/content/types";
import { getContent } from "@/content";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n";
import { absolute, languageAlternates } from "@/lib/seo";
import { cn } from "@/lib/utils";


/**
 * Iconos de «Funciones claves», tomados verbatim del diseño. Viven aquí y no en
 * un archivo propio porque son cuatro trazos usados en un solo lugar.
 */
const FEATURE_ICONS: Record<FeatureIcon, ReactNode> = {
  planes: <path d="M8 6H16M16 14V18M16 10H16.01M12 10H12.01M8 10H8.01M12 14H12.01M8 14H8.01M12 18H12.01M8 18H8.01M6 2H18C19.105 2 20 2.895 20 4V20C20 21.105 19.105 22 18 22H6C4.895 22 4 21.105 4 20V4C4 2.895 4.895 2 6 2Z" />,
  calculo: <path d="M15.2 16.9L14.3 16.5M15.2 19.1L14.3 19.5M16 2V6M16.9 15.2L16.5 14.3M16.9 20.8L16.5 21.7M19.5 14.3L19.1 15.2M19.5 21.7L19.1 20.8M21 10.5V6C21 5.47 20.789 4.961 20.414 4.586C20.039 4.211 19.53 4 19 4H5C4.47 4 3.961 4.211 3.586 4.586C3.211 4.961 3 5.47 3 6V20C3 20.53 3.211 21.039 3.586 21.414C3.961 21.789 4.47 22 5 22H11M21.7 16.5L20.8 16.9M21.7 19.5L20.8 19.1M3 10H21M8 2V6M21 18C21 19.657 19.657 21 18 21C16.343 21 15 19.657 15 18C15 16.343 16.343 15 18 15C19.657 15 21 16.343 21 18Z" />,
  auditoria: <path d="M16 8H10C9.47 8 8.961 8.211 8.586 8.586C8.211 8.961 8 9.47 8 10C8 10.53 8.211 11.039 8.586 11.414C8.961 11.789 9.47 12 10 12H14C14.53 12 15.039 12.211 15.414 12.586C15.789 12.961 16 13.47 16 14C16 14.53 15.789 15.039 15.414 15.414C15.039 15.789 14.53 16 14 16H8M12 18V6M22 12C22 17.523 17.523 22 12 22C6.477 22 2 17.523 2 12C2 6.477 6.477 2 12 2C17.523 2 22 6.477 22 12Z" />,
  reporteo: <path d="M16 22H18C18.53 22 19.04 21.789 19.41 21.414C19.79 21.039 20 20.53 20 20V7L15 2H6C5.47 2 4.96 2.211 4.59 2.586C4.21 2.961 4 3.47 4 4V7M14 2V6C14 6.53 14.21 7.039 14.59 7.414C14.96 7.789 15.47 8 16 8H20M9.5 17.5L8 16.25V14M14 16C14 19.314 11.31 22 8 22C4.69 22 2 19.314 2 16C2 12.686 4.69 10 8 10C11.31 10 14 12.686 14 16Z" />,
};

export async function generateMetadata(
  props: PageProps<"/[locale]">,
): Promise<Metadata> {
  const { locale } = await props.params;
  const current = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const { seo, home } = getContent(current);

  return {
    title: { absolute: seo.home.title },
    description: home.hero.lead,
    alternates: {
      canonical: absolute(`/${current}`),
      languages: languageAlternates(),
    },
    openGraph: {
      type: "website",
      locale: seo.home.ogLocale,
      url: absolute(`/${current}`),
      siteName: "Inncentives",
      title: seo.home.socialTitle,
      description: home.hero.lead,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.home.socialTitle,
      description: home.hero.lead,
    },
  };
}

export default async function Page(props: PageProps<"/[locale]">) {
  const { locale } = await props.params;
  const current = isLocale(locale) ? locale : DEFAULT_LOCALE;
  const href = (path: string) => `/${locale}${path}`;

  /*
   * El contenido se resuelve una vez y baja por props. A los componentes
   * cliente se les pasa sólo la rebanada que usan: lo que cruza la frontera
   * Server/Client se serializa en el payload y se paga en bytes de carga.
   */
  const { home, roles, diagrams, ui, nav } = getContent(current);

  return (
    <>
      {/*
       * El degradado naranja de la portada arranca en el borde superior de la
       * página y pasa por detrás del header, que es transparente mientras no se
       * hace scroll; al bajar, el header se vuelve opaco y lo tapa.
       *
       * Va como hermano del header y no envolviéndolo: un `position: relative`
       * alrededor del header lo convertiría en su contenedor de scroll y el
       * sticky dejaría de pegarse en cuanto se pasara de esos 76px de alto.
       */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-brand-accent/20 to-transparent"
      />
      <SiteHeader locale={locale} nav={nav} copy={ui.header} />

      <main id="contenido" className="flex-1">
        <PageAnalytics />
        {/*
         * Hero. No es un componente aparte: es encabezado más el diagrama, y
         * extraerlo sólo movería quince líneas a otro archivo.
         */}
        <div className="relative pb-2">
          <Row className="relative flex flex-col items-center gap-6 pt-6 text-center">
            <h1 className="text-4xl leading-tight font-bold tracking-tighter text-balance md:text-5xl xl:text-7xl">
              {home.hero.title}
            </h1>
            <p className="text-base leading-relaxed text-pretty md:text-lg xl:text-xl">
              {home.hero.lead}
            </p>
            <div className="flex w-full flex-col items-center gap-3 pt-1.5 sm:w-auto sm:flex-row">
              <Button size="hero"
              nativeButton={false} render={<CtaLink href={href(nav.demoHref)} location="hero">{home.hero.primaryCta}</CtaLink>} />
              <Button
                size="hero"
                variant="outline"
              nativeButton={false}
                render={<Link href="#producto">{home.hero.secondaryCta}</Link>}
              />
            </div>
          </Row>

          <Row className="mt-4 xl:mt-6">
            <div className="overflow-hidden rounded-[26px] xl:shadow-stage">
              <HeroJourney
                steps={home.journey}
                caption={home.hero.caption}
                copy={diagrams.recorrido}
              />
            </div>
          </Row>
        </div>

        {/* ICM / Experiencia */}
        <Section
          id="experiencia"
          title={home.experiencia.title}
          lead={home.experiencia.lead}
          titleSize="md"
        >
          <SectionBody>
            <Card className="flex flex-col items-stretch justify-center gap-0 divide-y divide-border p-0 md:flex-row md:divide-x md:divide-y-0">
              {home.experiencia.stats.map((stat) => (
                <div
                  key={stat.eyebrow}
                  className="flex min-w-0 flex-1 flex-col items-center gap-5 px-9 py-9 text-center"
                >
                  <span className="text-2xs font-bold tracking-widest text-brand-accent-foreground">
                    {stat.eyebrow}
                  </span>
                  <span className="text-5xl leading-none font-bold xl:text-7xl">
                    <CountUp value={stat.value} />
                  </span>
                  <span className="max-w-[325px] text-sm leading-normal text-pretty">
                    {stat.label}
                  </span>
                </div>
              ))}
            </Card>
          </SectionBody>
        </Section>

        {/* Partners */}
        <Section id="partners" title={home.partners.title} lead={home.partners.lead} titleSize="md">
          <SectionBody className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {home.partners.logos.map((logo) => (
              <Card
                key={logo.alt}
                className="flex h-[150px] items-center justify-center p-6 shadow-none ring-0"
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  width={logo.width}
                  height={logo.height}
                  /* Sólo `width`: un `height: auto` en línea gana sobre las
                     clases y anula la reserva de alto de next/image, que es lo
                     que evita el salto de layout al cargar. */
                  style={{ width: "auto" }}
                  className="max-h-12 max-w-[170px] object-contain"
                />
              </Card>
            ))}
          </SectionBody>
        </Section>

        {/* Funciones claves */}
        <Section
          id="soluciones"
          title={home.funciones.title}
          lead={home.funciones.lead}
          titleSize="lg"
          className="bg-gradient-to-b from-secondary from-32% to-transparent to-88% py-12 md:py-14"
          headerExtra={
            <Button
              variant="outline"
              size="default"
              className="mt-0.5 h-11 bg-background px-4.5 text-primary shadow-xs md:h-9"
              nativeButton={false}
              render={<Link href={href(home.funciones.ctaHref)}>{home.funciones.cta}</Link>}
            />
          }
        >
          <SectionBody className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4 xl:gap-8">
            {home.funciones.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 90} className="flex">
                <Card className="flex min-h-[311px] flex-1 justify-between gap-6 p-6 ring-1 ring-border transition-[transform,box-shadow] duration-250 hover:-translate-y-1 hover:shadow-lift hover:ring-primary/25">
                  <span className="flex size-14 flex-none items-center justify-center rounded-md bg-accent">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-primary"
                    >
                      {FEATURE_ICONS[item.icon]}
                    </svg>
                  </span>
                  <CardContent className="flex flex-col gap-2.5 p-0">
                    <h3 className="text-xl leading-snug tracking-tight text-pretty">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-normal text-pretty">{item.body}</p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </SectionBody>
        </Section>

        <Roles title={roles.title} roles={roles.items} />

        {/* Todo el ciclo, en una sola herramienta */}
        <Section id="producto" title={home.ciclo.title} lead={home.ciclo.lead}>
          <SectionBody>
            <div className="overflow-hidden rounded-3xl bg-secondary ring-1 ring-border">
              <div className="grid divide-y divide-border xl:grid-cols-3 xl:divide-x xl:divide-y-0">
                {home.ciclo.panels.map((panel) => (
                  <div key={panel.scene} className="flex flex-col gap-6 bg-background p-9">
                    <div className="flex flex-col gap-2.5">
                      <h3 className="text-2xl leading-tight tracking-tight">
                        {panel.title}
                      </h3>
                      <p className="text-base leading-normal text-pretty">{panel.body}</p>
                    </div>
                    <div className="-mx-7 flex flex-1 items-center justify-center rounded-2xl bg-secondary px-4 py-5">
                      <ConceptFigure scene={panel.scene} copy={diagrams.concepto} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionBody>
        </Section>

        {/* Integraciones */}
        <Section
          id="integraciones"
          title={home.integraciones.title}
          lead={home.integraciones.lead}
          titleSize="md"
        >
          <div
            className="mt-12 overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
              WebkitMaskImage:
                "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
            }}
          >
            <div className="flex w-max animate-[marquee_26s_linear_infinite] gap-6 motion-reduce:animate-none">
              {[0, 1, 2].map((copy) => (
                <Image
                  key={copy}
                  src={home.integraciones.strip.src}
                  alt={copy === 0 ? home.integraciones.strip.alt : ""}
                  aria-hidden={copy !== 0}
                  width={home.integraciones.strip.width}
                  height={home.integraciones.strip.height}
                  className="h-auto w-[858px] max-w-none flex-none"
                />
              ))}
            </div>
          </div>
        </Section>

        <Resultados locale={locale} copy={home.resultados} />

        <Recursos copy={home.recursos} />

        {/* Banda de cierre */}
        <Row className="pb-14">
          <div
            className={cn(
              "flex flex-col items-center gap-6 rounded-2xl px-6 py-10 text-center",
              "md:gap-7 md:px-8 md:py-13 xl:bg-secondary xl:px-32 xl:py-14",
            )}
          >
            <h2 className="text-3xl leading-tight font-bold tracking-tighter text-balance md:text-4xl xl:text-6xl">
              {home.ctaFinal.title}
            </h2>
            <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
              <Button size="hero"
              nativeButton={false} render={<CtaLink href={href(nav.demoHref)} location="cta_band">{home.ctaFinal.primary}</CtaLink>} />
              <Button
                size="hero"
                variant="outline"
              nativeButton={false}
                render={<Link href={href(home.ctaFinal.secondaryHref)}>{home.ctaFinal.secondary}</Link>}
              />
            </div>
          </div>
        </Row>
      </main>

      <SiteFooter copy={nav.footer} />
    </>
  );
}
