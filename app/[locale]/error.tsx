"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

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
          Algo falló al cargar la página
        </h1>
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">
          El error ya quedó registrado. Puedes reintentar sin perder el lugar.
        </p>
        <Button size="xl" onClick={reset}>
          Reintentar
        </Button>
      </div>
    </main>
  );
}
