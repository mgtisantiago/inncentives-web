"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { getContent } from "@/content";
import { DEFAULT_LOCALE } from "@/lib/i18n";

/*
 * Una frontera de error es Client Component y no recibe params, así que no
 * puede leer el locale de la ruta: `next/root-params` no funciona en cliente.
 * Toma el idioma por defecto. Es la única concesión del refactor y es de la
 * plataforma, no del contenido.
 */
const { error: copy } = getContent(DEFAULT_LOCALE).ui;

/**
 * Frontera de error de la ruta. Existe para que un fallo no muestre la pantalla
 * por defecto de Next, que está en inglés y no se parece al sitio.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <h1 className="text-3xl tracking-tight text-balance">
          {copy.title}
        </h1>
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">
          {copy.body}
        </p>
        <Button size="xl" onClick={reset}>
          {copy.retry}
        </Button>
      </div>
    </main>
  );
}
