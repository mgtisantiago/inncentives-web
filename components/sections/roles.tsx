"use client";

/**
 * «Pensado para cada rol en el ciclo de compensación».
 *
 * Es la única sección con estado, y por eso la única que se extrajo como
 * componente cliente. Va sobre `Tabs` en lugar de una lista de divs con
 * onClick: el roving tabindex, `aria-selected`, la navegación con flechas y el
 * enlace trigger↔panel vienen de fábrica, y son exactamente lo que se olvida
 * cuando se construye a mano.
 *
 * Un solo marcado sirve a las dos composiciones del diseño:
 *
 *  - Escritorio: lista vertical, el nombre del rol activo va subrayado y su
 *    descripción se expande debajo. El indicador de `variant="line"` se apaga
 *    (`after:hidden`): dibujaba una barra a lo ancho de la columna, que no es
 *    lo que pide el diseño.
 *  - Teléfono: las pestañas se quedan fijas bajo el header, con una línea
 *    naranja que marca cuánto llevas leído del rol activo, y al elegir un rol
 *    la lectura vuelve al principio del contenido.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import type { Role } from "@/content/types";
import { RoleFlow, RoleFlowStack } from "@/components/diagrams/home-diagrams";
import { Section, SectionBody } from "@/components/sections/section";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** Alto del header ya encogido: es donde se pega la barra de pestañas. */
const STICKY_TOP = 68;

/*
 * El contenido entra por props porque este componente es cliente: no puede
 * leer el locale con `next/root-params`, así que con un import a `content/es`
 * el idioma quedaba cableado aquí dentro. Se reciben sólo los dos campos que
 * usa —no el paquete— porque todo lo que cruza la frontera se serializa.
 */
export function Roles({ title, roles }: { title: string; roles: readonly Role[] }) {
  const [active, setActive] = useState<string>(roles[0].key);
  const barRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  /**
   * Avance de lectura del rol activo: 0 cuando su contenido arranca bajo la
   * barra, 1 cuando su última línea ya entró en pantalla.
   *
   * Se escribe directo en el DOM y no con estado: en scroll, un setState por
   * frame re-renderizaría los cuatro paneles y el diagrama completo.
   */
  const updateProgress = useCallback(() => {
    const bar = barRef.current;
    const body = bodyRef.current;
    const fill = fillRef.current;
    if (!bar || !body || !fill || !bar.offsetParent) return;

    const rect = body.getBoundingClientRect();
    const top = STICKY_TOP + bar.offsetHeight;
    /*
     * Piso de media pantalla: si el bloque apenas supera el alto de la ventana,
     * el recorrido real es mínimo y la línea saltaría de golpe de 0 a 1.
     */
    const span = Math.max(rect.height - (window.innerHeight - top), window.innerHeight * 0.5);
    const progress = Math.min(1, Math.max(0, (top - rect.top) / span));
    fill.style.transform = `scaleX(${progress.toFixed(3)})`;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (frame.current) return;
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        updateProgress();
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame.current) cancelAnimationFrame(frame.current);
      /*
       * El id se limpia, no sólo se cancela. Sin esto, el desmontaje-remontaje
       * que React hace en desarrollo deja `frame` con el id ya cancelado: la
       * guarda de arriba lo lee como «hay un frame en vuelo» y corta todos los
       * scrolls siguientes. La línea de avance se queda muerta en cero.
       */
      frame.current = 0;
    };
  }, [updateProgress]);

  /*
   * Cambiar de rol cambia el alto del bloque que se está midiendo, así que el
   * avance se recalcula: si no, la línea conserva el porcentaje del rol
   * anterior hasta el siguiente scroll.
   */
  useEffect(() => {
    updateProgress();
  }, [active, updateProgress]);

  /**
   * Al cambiar de rol, la lectura vuelve al inicio de su contenido. Sin esto se
   * cambia de pestaña y el texto arranca por la mitad, que es donde había
   * quedado el scroll del rol anterior.
   *
   * El destino no se mide sobre el panel ni sobre la barra, sino sobre el
   * contenedor de las pestañas, que es el padre de la barra:
   *
   *  - el panel no sirve porque al momento de medir todavía conviven el que
   *    sale y el que entra, y el rect del entrante apunta un panel más abajo;
   *  - la barra tampoco, porque está pegada: mientras lo está, tanto su rect
   *    como su `offsetTop` traen ya el desplazamiento del sticky, y el destino
   *    sale corrido por ese desplazamiento.
   *
   * El contenedor nunca se pega, así que su posición es la referencia estable,
   * y la barra arranca justo en su borde superior.
   */
  const selectRole = (key: string) => {
    setActive(key);

    const tabs = barRef.current?.parentElement;
    if (!tabs || window.innerWidth >= 1280) return;

    const y = window.scrollY + tabs.getBoundingClientRect().top;
    const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, y - STICKY_TOP), behavior: quiet ? "auto" : "smooth" });
  };

  return (
    <Section id="roles" title={title} titleSize="xl">
      <SectionBody>
        <Tabs
          value={active}
          onValueChange={(value) => selectRole(String(value))}
          orientation="horizontal"
          className="gap-6 xl:grid xl:grid-cols-[420px_minmax(0,1fr)] xl:gap-16"
        >
          {/* Barra de pestañas: fija bajo el header en teléfono y tableta,
              columna estática en escritorio. */}
          <div
            ref={barRef}
            className="sticky top-[68px] z-40 -mx-4 flex flex-col bg-background/95 backdrop-blur-md backdrop-saturate-150 sm:-mx-6 md:-mx-8 xl:static xl:mx-0 xl:bg-transparent xl:backdrop-blur-none"
          >
            <TabsList
              variant="line"
              /* `group-data-horizontal/tabs:h-auto` no es redundante con
                 `h-auto`: la altura fija de la barra viene de shadcn con ese
                 mismo prefijo de variante (`...:h-8`), y sin repetirlo gana la
                 suya. Con 32 px, las pestañas de 50 px se salían de su propia
                 barra y aterrizaban encima del contenido. */
              className="h-auto w-auto max-w-full justify-start gap-6 overflow-x-auto px-4 group-data-horizontal/tabs:h-auto sm:px-6 md:px-8 xl:flex-col xl:items-stretch xl:gap-1 xl:overflow-visible xl:px-0"
            >
              {roles.map((role) => (
                <TabsTrigger
                  key={role.key}
                  value={role.key}
                  aria-label={role.name}
                  /* `after:hidden` apaga el indicador de variant="line": dibuja
                     una barra a lo ancho de la columna, y el diseño subraya el
                     texto. */
                  className="group h-auto min-h-11 flex-none flex-col items-start justify-center gap-3 py-3 text-left whitespace-nowrap after:hidden data-active:bg-transparent xl:min-h-0 xl:w-full xl:justify-start xl:py-2 xl:whitespace-normal"
                >
                  <span className="text-base font-medium decoration-2 underline-offset-[6px] group-data-active:font-bold group-data-active:underline xl:text-4xl xl:leading-tight xl:font-normal">
                    {role.name}
                  </span>

                  {/* Sólo en escritorio: el diseño expande el rol activo bajo su
                      propio nombre. En pantallas chicas esto baja al panel. */}
                  {active === role.key ? (
                    <span className="hidden flex-col gap-4 pb-6 no-underline xl:flex">
                      <span className="max-w-[420px] text-base leading-relaxed font-normal text-pretty">
                        {role.desc}
                      </span>
                      <span className="flex flex-col gap-3.5 rounded-lg bg-background p-5">
                        {role.features.map((feature) => (
                          <span key={feature} className="flex items-start gap-3">
                            <span className="flex size-6.5 flex-none items-center justify-center rounded-md bg-brand-accent text-xs font-bold text-white">
                              ✓
                            </span>
                            <span className="text-lg leading-snug font-medium">{feature}</span>
                          </span>
                        ))}
                      </span>
                    </span>
                  ) : null}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Avance de lectura del rol activo. Sólo donde las pestañas están
                fijas: en escritorio la lista y el panel caben juntos.

                Es una sola línea, no dos: el riel usa el mismo gris del borde
                del header (`bg-border`) y el naranja lo recorre encima, con el
                mismo grosor y en la misma fila de píxeles. Con el gris casi
                invisible que tenía antes, el naranja se leía como un adorno
                suelto en vez de como avance de lectura. */}
            <div className="relative h-[3px] bg-border xl:hidden" aria-hidden="true">
              <span
                ref={fillRef}
                className="absolute inset-0 block origin-left bg-brand-accent transition-transform duration-100 ease-linear"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
          </div>

          {roles.map((role) => (
            <TabsContent
              key={role.key}
              value={role.key}
              /* Los cuatro paneles se montan aunque estén ocultos: si no, sin
                 JavaScript sólo existiría el rol activo, y tres cuartas partes
                 de esta sección desaparecerían del documento. */
              keepMounted
              className="flex flex-col gap-5"
            >
              <div
                ref={role.key === active ? bodyRef : undefined}
                className="flex flex-col gap-5 pt-5 xl:pt-0"
              >
                {/* En pantallas chicas la descripción vive aquí. */}
                <div className="flex flex-col gap-4 xl:hidden">
                  <p className="text-base leading-relaxed text-pretty">{role.desc}</p>
                  <div className="flex flex-col gap-3.5 rounded-lg bg-background p-5">
                    {role.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-3">
                        <span className="flex size-6 flex-none items-center justify-center rounded-md bg-brand-accent text-2xs font-bold text-white">
                          ✓
                        </span>
                        <span className="text-sm leading-snug font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-5 rounded-2xl bg-secondary p-5 xl:min-h-[620px] xl:p-7 xl:shadow-stage">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-2xs font-semibold tracking-widest text-primary uppercase">
                        {role.diagram.tag}
                      </span>
                      <span className="text-sm font-semibold">{role.diagram.title}</span>
                    </div>
                    <Badge className="bg-brand-accent/12 text-brand-accent-foreground ring-1 ring-brand-accent/30">
                      {role.diagram.badge}
                    </Badge>
                  </div>

                  <div className="hidden flex-1 xl:flex">
                    <RoleFlow data={role.diagram} />
                  </div>
                  <div className="xl:hidden">
                    <RoleFlowStack data={role.diagram} />
                  </div>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </SectionBody>
    </Section>
  );
}
