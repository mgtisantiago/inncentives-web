"use client";

/**
 * Instrumentación de la portada (AGENTS §11).
 *
 * Las dos piezas que necesitan navegador van juntas: la que observa la página
 * (`hero_view`, `scroll_depth`) y la que mide el clic en un CTA. Existen porque
 * `page.tsx` es Server Component y no puede llevar un `onClick`; encapsularlas
 * aquí evita convertir la página entera en cliente sólo para medir.
 */

import Link from "next/link";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

import { track, type CtaLocation } from "@/lib/analytics";

const DEPTHS = [25, 50, 75, 100] as const;

/** Enlace de CTA que reporta el clic con su ubicación. */
export function CtaLink({
  href,
  location,
  children,
  ...props
}: ComponentProps<typeof Link> & { location: CtaLocation; children: ReactNode }) {
  return (
    <Link
      href={href}
      onClick={() => track({ name: "cta_demo_click", location })}
      {...props}
    >
      {children}
    </Link>
  );
}

/**
 * `hero_view` cuando el hero entra en pantalla y `scroll_depth` en cada cuarto.
 * Ambos se disparan una sola vez por carga.
 */
export function PageAnalytics() {
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = anchor.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        track({ name: "hero_view" });
        observer.disconnect();
      },
      { threshold: 0.4 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reported = new Set<number>();
    let ticking = false;

    const measure = () => {
      ticking = false;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const percent = ((window.scrollY + window.innerHeight) / (scrollable + window.innerHeight)) * 100;

      for (const depth of DEPTHS) {
        if (percent >= depth && !reported.has(depth)) {
          reported.add(depth);
          track({ name: "scroll_depth", percent: depth });
        }
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <div ref={anchor} aria-hidden="true" className="h-px w-full" />;
}
