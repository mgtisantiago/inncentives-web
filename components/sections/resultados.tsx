/**
 * «Resultados reales, no promesas»: el caso de Grupo Locsa.
 *
 * Se extrajo como componente porque el segundo consumidor ya está
 * identificado: la página de casos de éxito reusa esta misma tarjeta.
 */

import Image from "next/image";
import Link from "next/link";

import type { HomeCopy } from "@/content/types";
import { Section, SectionBody } from "@/components/sections/section";
import { Button } from "@/components/ui/button";
import { CountUp } from "@/components/ui/in-view";

export function Resultados({
  locale,
  copy,
}: {
  locale: string;
  copy: HomeCopy["resultados"];
}) {
  return (
    <Section id="resultados" title={copy.title} lead={copy.lead}>
      <SectionBody bleed>
        <article className="flex flex-col justify-end overflow-hidden bg-gradient-to-t from-secondary from-10% to-brand-accent/0 to-82% py-10 md:py-16">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 text-center md:items-start md:px-16 md:text-left">
            <Image
              src={copy.logo.src}
              alt={copy.logo.alt}
              width={copy.logo.width}
              height={copy.logo.height}
              style={{ width: "auto" }}
              className="mb-12 h-14 md:mb-24 md:h-16"
            />

            <dl className="mb-10 flex flex-col gap-9 md:mb-15 md:gap-16">
              {copy.stats.map((stat) => (
                <div
                  key={stat.value}
                  className="flex flex-col items-center gap-1.5 sm:flex-row sm:items-center sm:gap-10"
                >
                  <dt className="min-w-0 text-4xl font-bold sm:min-w-[130px] md:min-w-[175px] md:text-6xl">
                    <CountUp value={stat.value} />
                  </dt>
                  <dd className="text-lg leading-snug text-pretty">{stat.label}</dd>
                </div>
              ))}
            </dl>

            <blockquote className="mb-6 text-xl leading-snug text-pretty md:text-2xl">
              {copy.quote}
            </blockquote>

            <Button
              variant="outline"
              size="xl"
              className="bg-background text-primary shadow-xs"
              nativeButton={false}
              render={<Link href={`/${locale}${copy.ctaHref}`}>{copy.cta}</Link>}
            />
          </div>
        </article>
      </SectionBody>
    </Section>
  );
}
