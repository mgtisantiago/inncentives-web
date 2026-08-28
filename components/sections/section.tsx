/**
 * Cascarón de sección.
 *
 * Las diez secciones de la portada comparten exactamente la misma envoltura:
 * gutter responsive, eyebrow opcional, h2, bajante, y el `aria-labelledby` que
 * enlaza la <section> con su título. Escribirla una vez —en vez de repetirla
 * diez— es lo que evita los dos defectos clásicos del patrón: que a alguna
 * sección se le olvide el nombre accesible, y que la separación vertical se
 * desincronice entre unas y otras.
 *
 * Es deliberadamente un Server Component: la primera versión compartía el id
 * del título por contexto, lo que obligaba a `'use client'` en toda sección que
 * lo usara. Derivar el id del `id` de la sección cuesta una prop y ahorra que
 * la portada entera se hidrate sin necesidad.
 */

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Gutter del diseño: 16 / 24 / 32 / 56 / 128px. Cae exacto en la escala de 4.
 *
 * Cada valor va dentro de un `max()` contra el área segura del dispositivo. En
 * una pantalla sin muesca `env()` vale 0 y el gutter queda idéntico al del
 * diseño; en un teléfono apaisado, el contenido se despega de la cámara en vez
 * de quedar debajo. Se escribe con `pl`/`pr` y no con `px` porque las dos
 * orillas tienen su propio inset.
 */
export const gutter = [
  "pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))]",
  "sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))]",
  "md:pl-[max(2rem,env(safe-area-inset-left))] md:pr-[max(2rem,env(safe-area-inset-right))]",
  "lg:pl-[max(3.5rem,env(safe-area-inset-left))] lg:pr-[max(3.5rem,env(safe-area-inset-right))]",
  "xl:pl-[max(8rem,env(safe-area-inset-left))] xl:pr-[max(8rem,env(safe-area-inset-right))]",
].join(" ");

/** Fila de contenido: el ancho de página del diseño (1440px) con su gutter. */
export function Row({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("mx-auto w-full max-w-page", gutter, className)}>{children}</div>;
}

const TITLE_SIZE = {
  /** Títulos ancla: Roles, Ciclo, Resultados, Recursos. */
  xl: "text-3xl md:text-4xl xl:text-7xl",
  /** Funciones claves. */
  lg: "text-3xl md:text-4xl xl:text-5xl",
  /** Secciones menores: ICM, Partners, Integraciones. */
  md: "text-3xl xl:text-4xl",
} as const;

export function Section({
  id,
  eyebrow,
  title,
  lead,
  align = "center",
  titleSize = "xl",
  headerExtra,
  children,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "center" | "start";
  titleSize?: keyof typeof TITLE_SIZE;
  /** CTA o cualquier pieza que va pegada al encabezado. */
  headerExtra?: ReactNode;
  /** El cuerpo de la sección. */
  children?: ReactNode;
  className?: string;
}) {
  const titleId = `${id}-title`;

  return (
    <section id={id} aria-labelledby={titleId} className={cn("py-16 md:py-24", className)}>
      <Row
        className={cn(
          "flex flex-col gap-4",
          align === "center" ? "items-center text-center" : "items-start text-left",
        )}
      >
        {eyebrow ? (
          <span className="text-2xs font-bold text-brand-accent-foreground uppercase">
            {eyebrow}
          </span>
        ) : null}
        <h2 id={titleId} className={cn("text-balance tracking-tight", TITLE_SIZE[titleSize])}>
          {title}
        </h2>
        {lead ? (
          <p className="text-base leading-relaxed text-pretty md:text-lg xl:text-xl">
            {lead}
          </p>
        ) : null}
        {headerExtra}
      </Row>
      {children}
    </section>
  );
}

/** Cuerpo de la sección, con la separación vertical ya resuelta. */
export function SectionBody({
  children,
  className,
  bleed = false,
}: {
  children: ReactNode;
  className?: string;
  /**
   * Cuerpo a ancho completo, sin gutter. No lleva margen negativo: la <section>
   * ya ocupa todo el ancho, y `calc(50% - 50vw)` desbordaría 8px porque `vw`
   * cuenta la barra de scroll y el contenedor no.
   */
  bleed?: boolean;
}) {
  if (bleed) return <div className={cn("mt-10 md:mt-14", className)}>{children}</div>;
  return <Row className={cn("mt-10 md:mt-14", className)}>{children}</Row>;
}
