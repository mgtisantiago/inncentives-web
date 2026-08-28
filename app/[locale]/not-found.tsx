import Link from "next/link";

import { Button } from "@/components/ui/button";
import { getContent } from "@/content";
import { DEFAULT_LOCALE } from "@/lib/i18n";

/**
 * Destino real de los enlaces del header: en v1 sólo existe la portada, y se
 * decidió dejar Producto, Soluciones, Casos y Recursos apuntando aquí en lugar
 * de crear páginas «en construcción» vacías.
 */
export default function NotFound() {
  /*
   * Next renderiza el not-found fuera del segmento `[locale]` cuando la ruta
   * no coincide con nada, así que aquí no hay locale que leer: va el idioma
   * por defecto.
   */
  const copy = getContent(DEFAULT_LOCALE).ui.notFound;

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <p className="text-2xs font-bold tracking-widest text-brand-accent-foreground">
          {copy.eyebrow}
        </p>
        <h1 className="text-3xl tracking-tight text-balance">
          {copy.title}
        </h1>
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">
          {copy.body}
        </p>
        <Button size="xl"
              nativeButton={false} render={<Link href={`/${DEFAULT_LOCALE}`}>{copy.cta}</Link>} />
      </div>
    </main>
  );
}
