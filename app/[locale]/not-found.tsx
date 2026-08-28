import Link from "next/link";

import { Button } from "@/components/ui/button";
import { DEFAULT_LOCALE } from "@/lib/i18n";

/**
 * Destino real de los enlaces del header: en v1 sólo existe la portada, y se
 * decidió dejar Producto, Soluciones, Casos y Recursos apuntando aquí en lugar
 * de crear páginas «en construcción» vacías.
 */
export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <p className="text-2xs font-bold tracking-widest text-brand-accent-foreground">
          ERROR 404
        </p>
        <h1 className="text-3xl tracking-tight text-balance">
          Esta página todavía no existe
        </h1>
        <p className="text-base leading-relaxed text-pretty text-muted-foreground">
          Estamos construyendo el sitio por partes. Mientras tanto, la portada
          tiene el recorrido completo del producto.
        </p>
        <Button size="xl"
              nativeButton={false} render={<Link href={`/${DEFAULT_LOCALE}`}>Ir a la portada</Link>} />
      </div>
    </main>
  );
}
