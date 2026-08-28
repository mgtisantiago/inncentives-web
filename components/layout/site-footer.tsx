/**
 * Pie del sitio. La línea superior va alineada al gutter del contenido, no al
 * borde de la caja: por eso es un borde sobre la fila interior y no sobre el
 * <footer>.
 */

import { FOOTER } from "@/content/es/nav";
import { Row } from "@/components/sections/section";

export function SiteFooter() {
  return (
    <footer className="w-full">
      <Row>
        <div className="flex flex-col items-center gap-2 border-t border-border py-10 text-center text-xs leading-relaxed md:flex-row md:justify-between md:text-left">
          <span>{FOOTER.legal}</span>
          <span className="font-bold">{FOOTER.byline}</span>
        </div>
      </Row>
    </footer>
  );
}
