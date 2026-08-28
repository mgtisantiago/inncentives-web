"use client";

/**
 * «Recursos de compensación variable».
 *
 * Segundo consumidor identificado: la página de recursos reusa la misma
 * rejilla. Y es la única sección con dos anatomías de tarjeta, que van como
 * variantes explícitas (`feature` | `article`) y no como un booleano
 * `isFeatured`: el día que entre una tercera, se agrega un valor a la unión y
 * el compilador señala dónde falta cubrirla.
 *
 * En teléfono la rejilla se vuelve un carrusel con `scroll-snap` de CSS. No se
 * instaló `Carousel`: arrastra `embla-carousel-react` (~10 KB) para dar lo que
 * el navegador ya hace nativo aquí, incluido el scroll por teclado.
 */

import Image from "next/image";
import Link from "next/link";

import type { HomeCopy, RecursoItem as Recurso } from "@/content/types";
import { Section, SectionBody, gutter } from "@/components/sections/section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

function FeatureCard({
  item,
}: {
  item: Extract<Recurso, { variant: "feature" }>;
}) {
  return (
    <Card className="snap-start overflow-hidden bg-primary p-0 text-primary-foreground ring-0">
      <CardContent className="flex flex-col gap-4 px-6 pt-6 pb-5">
        <Badge className="self-start bg-brand-accent text-white">
          {item.tag}
        </Badge>
        <h3 className="text-xl leading-snug tracking-tight text-pretty">
          {item.title}
        </h3>
        <p className="text-sm leading-relaxed text-pretty text-primary-foreground/75">
          {item.body}
        </p>
      </CardContent>
      <div className="relative min-h-60 flex-1">
        <Image
          src={item.image.src}
          alt=""
          width={item.image.width}
          height={item.image.height}
          className="absolute inset-0 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-primary via-primary/35 to-transparent"
        />
      </div>
    </Card>
  );
}

function ArticleCard({
  item,
}: {
  item: Extract<Recurso, { variant: "article" }>;
}) {
  const image = (
    <Image
      src={item.image.src}
      alt=""
      width={item.image.width}
      height={item.image.height}
      className={item.plate ? "w-[79.5%]" : "w-full rounded-2xl"}
    />
  );

  return (
    <Card className="snap-start gap-0 overflow-hidden p-0 shadow-xs">
      <div className="p-4 pb-0">
        {item.plate ? (
          // El activo es la ilustración desnuda de 280×160: la placa oscura
          // de 352×200 va aquí, como en el diseño. La de blog trae la suya.
          <div className="flex aspect-[352/200] items-center justify-center overflow-hidden rounded-2xl bg-[#3F3D56]">
            {image}
          </div>
        ) : (
          image
        )}
      </div>
      <CardContent className="flex flex-col gap-4 p-8 pt-9">
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-accent text-accent-foreground"
          >
            {item.tag}
          </Badge>
          <span className="text-sm">{item.date}</span>
        </div>
        <div className="flex flex-col gap-2.5">
          <h3 className="text-2xl leading-tight tracking-tight text-pretty">
            {item.title}
          </h3>
          <p className="text-base leading-normal text-pretty">{item.body}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function Recursos({ copy }: { copy: HomeCopy["recursos"] }) {
  return (
    <Section id="recursos" title={copy.title} lead={copy.lead}>
      {/*
       * `bleed` a propósito: el contenedor con scroll tiene que ser el mismo
       * elemento que lleva el gutter, no uno anidado dentro. Con el padding
       * fuera del scroller, las tarjetas dejan de tocar el borde de la pantalla
       * y el carrusel se recorre 16px — que es exactamente lo que pasó al
       * primer intento.
       */}
      <SectionBody bleed>
        {/*
         * El carrusel es enfocable a propósito. Es un contenedor con scroll, y
         * un contenedor con scroll que puede recibir el foco responde a las
         * flechas de fábrica: sin eso, en teléfono sólo se llegaba a la primera
         * tarjeta —las de artículo no tienen ningún elemento enfocable dentro—
         * y el resto quedaba disponible únicamente arrastrando con el dedo.
         *
         * Y si se puede enfocar, se tiene que ver enfocado: de ahí el anillo.
         */}
        <div
          tabIndex={0}
          role="group"
          aria-label={copy.carouselLabel}
          className={cn(
            "mx-auto w-full max-w-page",
            gutter,
            "grid gap-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            "max-md:snap-x max-md:snap-mandatory max-md:auto-cols-[82vw] max-md:grid-flow-col max-md:overflow-x-auto max-md:[scrollbar-width:none]",
            "md:grid-cols-3 md:items-stretch",
          )}
        >
          {copy.items.map((item) =>
            item.variant === "feature" ? (
              <Link
                key={item.title}
                href={item.download.file}
                download
                onClick={() =>
                  track({
                    name: "resource_download",
                    resource: item.download.id,
                  })
                }
                className="flex rounded-lg transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <FeatureCard item={item} />
              </Link>
            ) : (
              <ArticleCard key={item.title} item={item} />
            ),
          )}
        </div>
      </SectionBody>
    </Section>
  );
}
