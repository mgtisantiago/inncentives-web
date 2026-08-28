"use client";

/**
 * Menú de teléfono.
 *
 * Vive en su propio módulo para poder cargarse bajo demanda: medido, el `Sheet`
 * de Base UI pesa 58 KB comprimidos, que era el 84 % de todo el JavaScript
 * propio de la portada. Cargarlo al primer contacto con el botón —y no en el
 * arranque— quita ese peso del camino crítico del LCP sin perder nada de lo que
 * el componente da: foco atrapado, cierre con Escape, restauración del foco y
 * bloqueo del scroll de fondo.
 */

import Link from "next/link";

import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import type { NavCopy, UiCopy } from "@/content/types";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

export function MobileMenu({
  open,
  onOpenChange,
  locale,
  nav,
  copy,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: string;
  nav: NavCopy;
  copy: UiCopy["header"];
}) {
  const href = (path: string) => `/${locale}${path}`;
  const close = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-sm">
        <SheetTitle className="sr-only">{copy.menuTitle}</SheetTitle>

        <nav aria-label={copy.navLabel} className="flex flex-col px-6 pt-6">
          {nav.links.map((link) => (
            <Link
              key={link.key}
              href={href(link.href)}
              onClick={close}
              className="border-b border-border py-4 text-2xl font-medium text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-3 p-6">
          <Button
            size="hero"
            nativeButton={false}
            render={
              <Link
                href={href(nav.demoHref)}
                onClick={() => {
                  track({ name: "cta_demo_click", location: "mobile_menu" });
                  close();
                }}
              >
                {copy.demo}
              </Link>
            }
          />
          <Button
            size="hero"
            variant="outline"
            nativeButton={false}
            render={
              <Link href={href(nav.loginHref)} onClick={close}>
                {copy.login}
              </Link>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
