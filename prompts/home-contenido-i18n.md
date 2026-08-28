# Prompt — Todo el copy en `content/<locale>/`

| | |
| --- | --- |
| **Versión** | v1 |
| **Entrada de origen** | Ninguna. No hay mockup nuevo: es un refactor sobre lo ya construido en `prompts/home.md` v5 |
| **Nivel §4 que aplica** | Ninguno. No se toca el contrato visual: si un píxel cambia, es defecto |
| **Qué cambió** | Primera versión |
| **Rama** | `feat/home-contenido-i18n` |

---

## 1. Objetivo

Hoy hay **82 cadenas en español incrustadas en JSX y en `lib/`**, fuera de `content/`. Eso rompe la regla de AGENTS §9 («el copy NO vive incrustado en JSX») y tiene una consecuencia concreta y fechada: el día que se cree `content/en/`, esas 82 cadenas seguirán en español en la versión inglesa, y sólo se descubrirán a ojo, pantalla por pantalla.

Este prompt no agrega inglés. Agrega la **arquitectura** que hace que agregar inglés sea escribir un directorio de contenido y añadir `"en"` a `LOCALES` — sin abrir un solo componente.

No le habla a ninguno de los tres perfiles: es trabajo interno que ninguno ve. Su criterio de éxito es que la portada se vea y se comporte **exactamente igual** después del cambio.

## 2. Skills leídas

| Skill | Qué aportó |
| --- | --- |
| `vercel-composition-patterns` | `patterns-children-over-render-props` y `architecture-avoid-boolean-props`: el contenido entra como datos por props, no como banderas ni como `renderX`. Es la base de P2 |
| `web-design-guidelines` | Se corrió sobre las seis pantallas antes de este prompt. Sus hallazgos **no** entran aquí: son cambios de comportamiento y van en prompt aparte (§6, H3) |

## 3. Inventario — las 82 cadenas

Medido con un barrido que descarta comentarios y sólo cuenta texto que un usuario puede leer.

| Archivo | Cadenas | Qué son |
| --- | --- | --- |
| `components/diagrams/home-diagrams.tsx` | **59** | Las 48 tarjetas de dato de las cuatro escenas narradas (`SCENE_ART`), los 3 textos alternativos de `ConceptFigure`, sus 13 etiquetas de SVG, y los rótulos de control («Escena anterior», «Escena siguiente», «Escena N de M») |
| `lib/seo.ts` | 6 | Descripciones de `Organization` y `SoftwareApplication`, y la dirección postal |
| `components/layout/site-header.tsx` | 4 | «Abrir menú», «Agendar demo», «Iniciar sesión», «Inncentives · inicio» |
| `components/layout/mobile-menu.tsx` | 3 | «Menú», y los dos botones del pie del panel |
| `app/[locale]/error.tsx` | 3 | Título, cuerpo y botón |
| `app/[locale]/not-found.tsx` | 3 | Eyebrow, título y botón |
| `app/[locale]/layout.tsx` | 2 | «Saltar al contenido» y la descripción por defecto |
| `app/[locale]/page.tsx` | 2 | Título de metadata y de Open Graph |

Fuera de alcance por no ser idioma: el glifo `✓` de las viñetas de roles, los `alt=""` decorativos, y los nombres de marca de los logos de partners (van con `translate="no"` en el prompt de accesibilidad, no aquí).

## 4. Código existente inspeccionado

- `content/es/home.ts`, `content/es/roles.ts`, `content/es/nav.ts` — ya son el modelo correcto: datos tipados, `as const`, sin JSX.
- `components/sections/roles.tsx` — Client Component que **importa `@/content/es/roles` directamente**. Es el caso que demuestra el problema: un componente cliente no puede leer el locale con `next/root-params`, así que hoy tiene el español cableado en el import.
- `components/diagrams/home-diagrams.tsx` — `RoleFlow` ya recibe todo su contenido por props (`RoleFlowData`). `HeroJourney` recibe `steps` y `caption`, pero **guarda las 48 tarjetas de dato en una constante interna**. `ConceptFigure` sólo recibe `scene` y tiene todo el texto adentro.
- `lib/i18n.ts` — `LOCALES = ["es"]`, `HTML_LANG`, `isLocale`. No cambia.
- `proxy.ts` — detecta `Accept-Language` y redirige. No cambia.

## 5. Propuestas — pendientes de aprobación

### P1 · Un resolutor de contenido, no imports por idioma

`content/index.ts` expone `getContent(locale)`, que devuelve el paquete completo de copy de ese idioma. Los componentes dejan de importar `@/content/es/...`.

**Por qué no basta con mover las cadenas.** Aunque las 82 cadenas se muden a `content/es/`, cada componente seguiría diciendo `from "@/content/es/roles"`. Con `content/en/` creado, la portada en inglés seguiría mostrando el español: el import manda sobre la URL. El resolutor es la pieza que hace que el idioma lo decida la ruta.

```ts
// content/index.ts
import type { SiteContent } from "@/content/types";
import { es } from "@/content/es";

const CONTENT: Record<Locale, SiteContent> = { es };

export function getContent(locale: Locale): SiteContent {
  return CONTENT[locale];
}
```

Sumar inglés = crear `content/en/`, agregar una línea a ese mapa y una a `LOCALES`.

### P2 · El contenido baja por props, no por import

`app/[locale]/page.tsx` resuelve el contenido **una vez** y lo reparte. `Roles`, `Recursos` y `Resultados` reciben lo suyo por prop.

Es lo que dice `vercel-composition-patterns`: la dependencia se inyecta, no se esconde dentro del componente. Y resuelve de paso el problema real de `Roles`, que al ser cliente no tiene otra forma de saber el idioma.

Coste: tres props nuevas. Beneficio: ningún componente del sitio vuelve a mencionar un idioma.

### P3 · Los diagramas: el texto se vuelve prop obligatoria

Es el bloque grande (59 de 82) y el que más cuidado pide, porque estos componentes están sujetos a las reglas de portabilidad de AGENTS §7.

- `HeroJourney` recibe `scenes: readonly SceneChips[]` — las 48 tarjetas — además de los `steps` y el `caption` que ya recibe. **La geometría se queda dentro** (`pos`, `bar`, `delay`, `warn` son contrato visual, no idioma); lo que sale es únicamente `tag`, `label` y `value`.
- `ConceptFigure` recibe `labels` y `alt` en vez de tenerlos en `CONCEPT_ALT` y en los `<text>`.
- Los rótulos de control («Escena anterior», «Escena siguiente») y el patrón «Escena {n} de {total}» entran por una prop `labels` con forma de objeto.

**Sin valores por defecto en español.** Un `?? "Escena anterior"` haría que un idioma incompleto se vea correcto y hable español a medias. Props requeridas: si falta una, no compila.

**Topes de caracteres en el tipo, no en un comentario** (AGENTS §7, regla 3). Los `tag` de las tarjetas se dibujan en coordenadas fijas: el tipo declara el tope y el componente sigue avisando en desarrollo cuando se excede.

Se conserva intacto: cero imports con alias `@/`, keyframes junto al componente, `'use client'` sólo aquí.

### P4 · El chrome del sitio: `content/es/ui.ts`

Un archivo para lo que no pertenece a ninguna sección: skip-link, rótulos del header y del menú, y las pantallas de error y 404. Son 15 cadenas.

`error.tsx` y `not-found.tsx` son un caso aparte y hay que decirlo: **`not-found.tsx` no recibe el locale** (Next lo renderiza fuera del segmento cuando la ruta no coincide con nada). Propuesta: usan `DEFAULT_LOCALE`, con un comentario que lo explique. Es la única concesión del refactor y es de la plataforma, no del diseño.

### P5 · SEO: `content/es/seo.ts`

`lib/seo.ts` se queda con lo que no es idioma —`SITE_URL`, `absolute()`, `languageAlternates()`, la forma del JSON-LD— y recibe los textos. La dirección postal se queda como dato en el contenido: «Nuevo León» no se traduce, pero «San Pedro Garza García» tampoco se inventa desde un componente.

### P6 · El tipo es el que obliga

`content/types.ts` declara `SiteContent` una vez. `content/es/index.ts` lo cumple con `satisfies SiteContent`.

Esto es lo que convierte «acuérdate de traducir todo» en un error de compilación: el día que exista `content/en/` sin la sección de roles, `npm run typecheck` lo dice por nombre de campo. Es el único mecanismo de este prompt que no depende de que alguien se acuerde.

## 6. Huecos y decisiones pendientes

| # | Hueco | Quién lo cierra |
| --- | --- | --- |
| H1 | ¿Se crea ya `content/en/` con el copy traducido? **Propuesta: no.** AGENTS §14 dice que `LOCALES` refleja lo que existe, no lo planeado; agregar `"en"` sin traducción publica una portada en español bajo `/en` | Tú |
| H2 | Los datos de las tarjetas traen formato mexicano («$18,400», «Julio 2026»). Al ser contenido, el archivo en inglés decide su propio formato. **No** se meten `Intl.NumberFormat` aquí: son copy de ejemplo, no números calculados | Propuesta mía, confirma |
| H3 | Los 11 hallazgos de `web-design-guidelines` (`transition-all`, `scroll-padding-top`, rol en la URL, teclado en el carrusel, `theme-color`, `tabular-nums`) **no entran en este prompt** | Tú: prompt aparte o se cierran directo |

## 7. Archivos que cambian

**Nuevos**
- `content/types.ts` — `SiteContent` y los tipos de cada bloque
- `content/index.ts` — `getContent(locale)`
- `content/es/index.ts` — arma el paquete y lo valida con `satisfies`
- `content/es/ui.ts` — chrome, error y 404
- `content/es/seo.ts` — metadata y JSON-LD
- `content/es/diagramas.ts` — las 48 tarjetas y las etiquetas de `ConceptFigure`

**Modificados**
- `components/diagrams/home-diagrams.tsx` — `SCENE_ART` y `CONCEPT_ALT` salen; entran props
- `app/[locale]/page.tsx` — resuelve el contenido y lo reparte
- `app/[locale]/layout.tsx`, `error.tsx`, `not-found.tsx`
- `components/sections/roles.tsx`, `recursos.tsx`, `resultados.tsx` — reciben contenido por prop
- `components/layout/site-header.tsx`, `mobile-menu.tsx`
- `lib/seo.ts` — deja de tener texto

**Sin tocar:** `lib/i18n.ts`, `proxy.ts`, `app/globals.css`, `components/ui/*`, `public/*`.

## 8. Requisitos de implementación y seguridad

1. **Cero cambios visuales.** Ni un color, ni un espaciado, ni un salto de línea. Las capturas de antes y después deben ser idénticas.
2. **Ningún componente menciona un idioma.** Ni en un import, ni en un valor por defecto, ni en un `alt`.
3. **Los diagramas siguen siendo portables:** cero imports `@/`, keyframes junto al componente, funciona en estático sin la animación.
4. **TypeScript estricto, sin `any`.** El contenido es `readonly` y `as const`.
5. Nada de esto toca el navegador con datos nuevos: no hay variables de entorno nuevas, no hay secretos, no hay red.
6. Sin refactors de paso. Si algo se ve mejorable y no está en §7, se anota, no se cambia.

## 9. Criterios de aceptación

| # | Criterio | Cómo se verifica |
| --- | --- | --- |
| A1 | Cero cadenas en español en `components/`, `app/` y `lib/` fuera de comentarios | El barrido del §3 devuelve 0 |
| A2 | Ningún archivo fuera de `content/` importa `@/content/es/...` | `grep -rn "content/es" app components lib` sin resultados |
| A3 | `content/en/` incompleto rompe el build | Prueba desechable: se crea un `en` al que le falta un campo, `typecheck` debe fallar nombrándolo, y se borra |
| A4 | `home-diagrams.tsx` no contiene una sola palabra en español fuera de comentarios | Inspección + A1 |
| A5 | Los diagramas siguen sin dependencias del repo | `grep -n "@/" components/diagrams/*` sin resultados |
| A6 | La portada se ve igual | Capturas a 375 / 768 / 1440 comparadas contra las de antes del cambio |
| A7 | El recorrido narrado sigue mostrando sus 4 escenas con sus 16 tarjetas | Recorrido manual y por teclado |
| A8 | Movimiento reducido sigue en 0 animaciones | Medición con `prefers-reduced-motion` activo |
| A9 | Sin JavaScript, el contenido sigue completo | HTML servido contiene los cuatro roles y las cuatro escenas |
| A10 | `typecheck`, `lint` y `build` limpios | Salida pegada en la entrega |
| A11 | El JS de la portada no crece | Comparar contra los 190.3 KB medidos |

## 10. Checks y prueba manual

```bash
npm run typecheck
npm run lint
npm run build
```

Manual, en `npm run dev`:

1. `/es` — recorrer la portada completa a 375, 768 y 1440 px y compararla contra las capturas previas.
2. Dejar correr el recorrido narrado del hero hasta el final: cuatro escenas, cuatro tarjetas cada una, con su texto.
3. Cambiar de rol con el teclado; verificar la línea de avance y el salto al inicio.
4. Activar movimiento reducido y confirmar que nada se anima.
5. Desactivar JavaScript y confirmar que los cuatro roles y las cuatro escenas siguen en el documento.
6. Forzar un 404 (`/es/producto`) y confirmar que la pantalla sigue en español.
