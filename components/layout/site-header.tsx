"use client";

/**
 * Barra de navegación del sitio.
 *
 * Es cliente por dos razones concretas: la barra cambia de fondo al pasar 24px
 * de scroll, y el menú de teléfono es un panel modal. Ese panel usa `Sheet` y
 * no un div a pantalla completa como el diseño original: el foco atrapado, el
 * cierre con Escape, la restauración del foco al botón y el bloqueo del scroll
 * de fondo vienen resueltos, y son justo lo que se rompe al escribirlo a mano.
 */

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { NavCopy, UiCopy } from "@/content/types";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { gutter } from "@/components/sections/section";

/*
 * El panel del menú se carga al primer contacto con el botón, no en el
 * arranque: son 58 KB comprimidos que no tienen por qué competir con el LCP.
 * `ssr: false` porque es un panel que sólo existe tras una interacción.
 */
const MobileMenu = dynamic(
  () => import("@/components/layout/mobile-menu").then((m) => m.MobileMenu),
  { ssr: false },
);

/*
 * El contenido baja por props y no por import: es lo que permite que el idioma
 * lo decida la ruta. Bajan las dos rebanadas que este componente usa, no el
 * paquete completo — al ser cliente, todo lo que reciba se serializa en el
 * payload de RSC, así que pasar de más se paga en bytes de carga.
 */
export function SiteHeader({
  locale,
  nav,
  copy,
}: {
  locale: string;
  nav: NavCopy;
  copy: UiCopy["header"];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuReady, setMenuReady] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const href = (path: string) => `/${locale}${path}`;

  return (
    <header
      className={cn(
        /* Las tres propiedades que de verdad cambian al hacer scroll. Con
           `transition-all` el navegador vigilaba todas, y entre ellas la
           sombra del estado con scroll, que es la más cara de animar. */
        "sticky top-0 z-50 w-full transition-[background-color,box-shadow,padding] duration-200",
        scrolled
          ? "bg-background/85 py-4 shadow-[0_1px_0_var(--color-border),0_10px_30px_-24px_rgb(42_49_128/0.5)] backdrop-blur-md backdrop-saturate-150"
          : "bg-transparent py-5 xl:py-6",
      )}
    >
      <div className={cn("mx-auto flex w-full max-w-page items-center gap-4", gutter)}>
        <Link
          href={href("")}
          aria-label={copy.homeLabel}
          className="flex min-h-11 flex-1 items-center justify-start"
        >
          <Image
            src="/inncentives-logo.svg"
            alt={copy.logoAlt}
            width={233}
            height={28}
            priority
            style={{ width: "auto" }}
            className="h-6 sm:h-7"
          />
        </Link>

        <nav aria-label={copy.navLabel} className="hidden items-center gap-7 lg:flex">
          {nav.links.map((link) => (
            <Link
              key={link.key}
              href={href(link.href)}
              className="text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2">
          <Link
            href={href(nav.loginHref)}
            className="hidden text-sm font-medium whitespace-nowrap text-primary/70 transition-colors hover:text-primary lg:block"
          >
            {copy.login}
          </Link>

          <Button
            size="xl"
            nativeButton={false}
            className="hidden shadow-[0_12px_24px_-14px_rgb(42_49_128/0.9)] sm:inline-flex"
            render={
              <Link
                href={href(nav.demoHref)}
                onClick={() => track({ name: "cta_demo_click", location: "header" })}
              >
                {copy.demo}
              </Link>
            }
          />

          <Button
            variant="outline"
            size="icon-lg"
            aria-label={copy.openMenu}
            aria-expanded={open}
            /* No lleva `aria-controls`: el panel sólo existe en el DOM cuando
               está abierto, y apuntar a un id inexistente es peor que no
               apuntar. `haspopup` sí dice de qué tipo es lo que abre. */
            aria-haspopup="dialog"
            className="size-11 lg:hidden"
            /* Al apuntar o enfocar ya se descarga: para cuando llega el clic,
               el panel suele estar listo. */
            onPointerEnter={() => setMenuReady(true)}
            onFocus={() => setMenuReady(true)}
            onClick={() => {
              setMenuReady(true);
              setOpen(true);
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </Button>

          {menuReady ? (
            <MobileMenu
              open={open}
              onOpenChange={setOpen}
              locale={locale}
              nav={nav}
              copy={copy}
            />
          ) : null}
        </div>
      </div>
    </header>
  );
}
