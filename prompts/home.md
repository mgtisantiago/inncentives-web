# prompts/home.md — Home (portada)

| Campo | Valor |
| --- | --- |
| Versión | 5 — **aprobado, listo para ejecutar** |
| Entrada de origen | `design/home-2026-08-26/index.html` + `responsive.css` + `site-chrome.js` + `assets/` — HTML exportado, copiado el 2026-08-26 |
| Niveles §4 que aplican | **A** contrato visual · **B** activos · **C** referencia estructural · **D** diagramas con estado |
| Qué cambió desde v4 | Dos correcciones de rumbo: **el sistema de diseño es el de shadcn con los colores de Inncentives**, no los valores sueltos del export — un solo negro, un solo gris, transparencias por utilidad, radios derivados de `--radius`, sombras de la escala (§3.2, §3.4, §3.5). Y **la arquitectura baja a once archivos**: sólo se extrae lo que ya tiene un segundo consumidor o no puede vivir en `page.tsx` (§5.1). |
| Qué cambió en v4 | Dos ajustes de fondo pedidos el 2026-08-26: la escala tipográfica **deja de ser nuestra y pasa a ser la de Tailwind/shadcn** (§3.3), y la arquitectura **se colapsa de 28 archivos nuevos a 19** aplicando los patrones de composición (§5.1). |
| Qué cambió en v3 | **Ya no hay propuestas pendientes: las once quedaron decididas el 2026-08-26** y están incorporadas al cuerpo del documento, no en una lista aparte. Tres cambios de fondo: el chat de Tidio **entra** (movimiento de alcance, §1) · el carrusel de recursos se queda en CSS y **no** instalamos `Carousel` · los enlaces a páginas futuras se quedan en 404 a propósito. |

---

## 1. Qué tiene que lograr esta pantalla

Un visitante frío llega sin saber quién somos. En cinco segundos tiene que reconocerse en un problema que sí tiene, y en los siguientes treinta tiene que ver ese problema resuelto de forma tangible. Si eso pasa, llega al CTA de demo **calificado**; si no, se va. Esa es toda la portada.

La tesis de §1 —*los planes de compensación existen para mover conducta, y cuando nadie confía en el cálculo dejan de moverla*— no se enuncia en un párrafo: **se narra**. El recorrido del hero muestra el dato dispersándose en cuatro sistemas, el motor aplicándolo sin parar, y el número saliendo con su explicación pegada. Ese es el momento «wow» y es la única pieza de la página donde gastamos toda la audacia.

Cada sección tiene un dueño en el comité de tres. El hero y las funciones le hablan a **RevOps**, que entra primero y necesita ver que el cálculo se audita solo. La banda de experiencia y el caso Locsa le hablan a **Finanzas**, que necesita poder defender el número. «Todo el ciclo en una sola herramienta» y la banda de cierre le hablan a **Liderazgo comercial**, que perdió el control de la ejecución del plan. La sección de roles les habla a los tres a la vez, y por eso es la única con interacción: cada quien se busca a sí mismo.

Recursos existe para el visitante que **no** está listo. Es la salida alterna, no un premio de consolación: sin ella, ese visitante se va sin dejar rastro.

---

## 2. Skills leídas y cómo se consulta shadcn

`frontend-design`, aplicada sólo a lo que la entrada no dice — el HTML es contrato en A, B y D, así que no se rediseña nada de eso. `vercel-composition-patterns`, de donde salen las tres reglas que gobiernan la arquitectura: variantes explícitas en vez de props booleanas, estado levantado al provider, y las APIs de React 19 (`use()` en vez de `useContext`, cero `forwardRef`). `web-design-guidelines` se corre **después** de construir, sobre la pantalla terminada (§13). De la documentación de Next 16 leí `13-fonts.md`, `12-images.md` y `14-metadata-and-og-images.md` en `node_modules/next/dist/docs/`.

La API de cada componente shadcn se consulta **antes** de usarla, con estos cuatro comandos:

```bash
npx shadcn view @shadcn/<item>     # el archivo real, ya resuelto al style del proyecto
npx shadcn docs <item>             # docs y API reference de la primitiva
npx shadcn add <item> --diff       # qué cambiaría contra lo instalado (dry run)
npx shadcn info                    # style, aliases y registries configurados
```

Esto importa porque **el estilo de este repo es `base-mira`, que está construido sobre `@base-ui/react`, no sobre Radix**. Verificado item por item contra el registry: `button`, `tabs`, `sheet`, `tooltip`, `separator`, `navigation-menu` y `accordion` importan de `@base-ui/react/*`; `badge` y `button-group` usan `@base-ui/react/use-render`; `card` y `aspect-ratio` no llevan primitiva. **Radix no aparece en ninguno**, y `node_modules` sólo tiene `@base-ui/react@1.7.0`. Los ejemplos de la documentación pública de shadcn, que asumen Radix, no aplican tal cual: la referencia buena es la URL que cada item trae en `meta.links.api`.

Una precaución para el futuro: en cuanto le agreguemos variantes al botón (§4), un `shadcn add button --overwrite` las borra. Hoy `--diff` reporta *No changes*, así que cualquier diferencia futura será nuestra y se ve de inmediato. **Correr `--diff` antes de cualquier `--overwrite`.**

---

## 3. Cómo se leyó la entrada y qué se sacó de ella

### 3.1 Un HTML, cuatro entregables

El export no es una pantalla: son cuatro cosas mezcladas y cada una se trata distinto.

Lo que es **contrato visual (A)** —paleta, tipografía, radios, sombras, gutters— se extrae, se consolida y se congela como token. Lo que es **activo (B)** —los SVG y WebP de `assets/`— se copia a `public/`. Lo que es **referencia estructural (C)** —el orden de las nueve secciones, el header y el footer— se lee y se reimplementa en React con shadcn; el HTML no se copia jamás. Y lo que son **diagramas con estado (D)** —el recorrido del hero, los cuatro paneles de rol, los tres diagramas conceptuales de «Todo el ciclo»— se construye bajo las reglas de portabilidad del §7.

Se descarta lo que §4 manda descartar: `<x-dc>`, `<helmet>`, `<sc-if>`, `<sc-for>`, los web components `<site-header>`/`<site-footer>`, `support.js`, `site-chrome.js`, `responsive.css`, React por CDN, los `onClick="{...}"` en cadena, los `style-hover="..."` y el `width:1440px` del contenedor raíz. **La única excepción es el bloque de Tidio que vive al final de `site-chrome.js`**: ese sí se porta, por decisión explícita — ver §6.

### 3.2 Color

**El sistema es el de shadcn; lo tuyo son los colores.** La entrada trae 13 sólidos y unos cincuenta valores `rgba` sueltos, que es lo que produce un archivo exportado: cada matiz decidido en el momento, sin nombre y sin regla. Eso no se porta. Se define la marca dentro de los tokens semánticos que shadcn ya tiene probados, y a partir de ahí **el color deja de escribirse**: se usa `text-muted-foreground`, `border-border`, `bg-primary/10`, y el sistema decide el valor.

**Un solo negro.** `#1A1A1A` es `--foreground`, y punto. Los otros tres casi-negros del export (`#0A0A0A`, `#171717`, `#1A1A3A`) desaparecen: eran el mismo color decidido cuatro veces. Los grises que la entrada resolvía con `rgba(26,26,26, .42 / .45 / .5 / .58 / .6 / .62)` colapsan en **un** `--muted-foreground`, que además es el que garantiza el 4.5:1 sobre blanco.

El mapeo completo:

| Token semántico de shadcn | Valor | Qué era en el export |
| --- | --- | --- |
| `--background` | `#FFFFFF` | Fondo de página |
| `--foreground` | `#1A1A1A` | **El único negro**: los cuatro casi-negros colapsan aquí |
| `--primary` | `#2A3180` | Azul Inncentives |
| `--primary-foreground` | `#FFFFFF` | Texto sobre el azul |
| `--muted` | `#FAF8F5` | El crema de bandas y paneles |
| `--muted-foreground` | `#6B6B6B` | Los seis grises translúcidos, unificados. **4.6:1 sobre blanco** |
| `--secondary` | `#F5F5F5` | Fondo de iconos y chips neutros |
| `--card` / `--popover` | `#FFFFFF` | Superficie de tarjeta |
| `--border` / `--input` | `#E5E5E5` | Borde de tarjeta |
| `--ring` | `#2A3180` | Anillo de foco: el azul de marca |
| `--brand-accent` | `#F59B1B` | El naranja |
| `--brand-accent-foreground` | `#8A5200` | Texto sobre naranja translúcido |

**Por qué el naranja no se mapea a `--accent`.** Sería el reflejo obvio y rompería la página: en shadcn, `--accent` no es «el color de acento de la marca», es la superficie de hover de menús, `Select`, `Command` y `NavigationMenu`. Ponerle el naranja ahí deja cada hover del sitio en naranja. Se declara como token propio, `--brand-accent`, expuesto por `@theme inline` como `--color-brand-accent` para que exista `bg-brand-accent` y `text-brand-accent-foreground`. `--accent` conserva su papel de shadcn.

**El `#3F3D56` de la placa del webinar** no entra al sistema: es un color que vive dentro de un activo ilustrado. Se queda como valor local de ese bloque.

**Las transparencias las pone Tailwind, no nosotros.** Todo `rgba(42,49,128,.12)` del export se escribe `border-primary/10` o `bg-primary/10`. Esto elimina de un golpe las tres listas de alfas que arrastraba v3 y hace que un cambio de marca sea un cambio de token, no una búsqueda y reemplazo por cincuenta valores.

### 3.3 Tipografía

El contrato son dos familias: **IBM Plex Sans** para el cuerpo y **Space Grotesk** para todos los encabezados. En el export esto vive en el bloque `<style>` con `!important`, porque cada encabezado trae la familia dentro del shorthand `font:` inline.

Esto contradice lo que hay hoy en el repo: `app/[locale]/layout.tsx` monta **Inter**. Es desviación de nivel A, así que se cambia el layout. Ambas familias entran por `next/font/google` con `subsets: ['latin']` y `display: 'swap'`, autoalojadas. `Geist_Mono` se queda declarada aunque la portada no la use.

**La escala no la inventamos: es la de Tailwind/shadcn, y se usa tal cual.** En v2 propuse una escala propia con nombres nuestros. Se descarta. La escala vive en `node_modules/tailwindcss/theme.css` y ya trae resueltos tamaño y `line-height` en un solo token —`--text-5xl: 3rem` con `line-height: 1`, `--text-3xl: 1.875rem` con `2.25/1.875`, y así—, más el `letter-spacing` en `--tracking-tight` (−0.025em) y `--tracking-tighter` (−0.05em). Usar `text-5xl` aplica los tres valores de golpe; escribir un `font-size` suelto los desacopla y es justo lo que produce páginas que se ven bien en escritorio y mal en teléfono.

El sitio se lee entonces así, escribiendo los tres escalones como utilidades responsive (`text-3xl md:text-5xl lg:text-7xl`), que es la forma en que Tailwind resuelve «cada dispositivo»:

| Papel | Teléfono | Tableta | Escritorio | Dónde |
| --- | --- | --- | --- | --- |
| Titular del hero | `text-4xl` 36 | `text-5xl` 48 | `text-7xl` 72 | h1 |
| Título de sección mayor | `text-3xl` 30 | `text-4xl` 36 | `text-7xl` 72 | Roles, Ciclo, Resultados, Recursos |
| Título de sección | `text-3xl` 30 | `text-4xl` 36 | `text-5xl` 48 | Funciones claves |
| Título de sección menor | `text-3xl` 30 | `text-3xl` 30 | `text-4xl` 36 | ICM, Partners, Integraciones |
| Banda de cierre | `text-3xl` 30 | `text-4xl` 36 | `text-6xl` 60 | `.cta-title` |
| Título de tarjeta | `text-xl` 20 | `text-2xl` 24 | `text-2xl`/`text-3xl` | Funciones · Recursos · Ciclo |
| Bajante (`lead`) | `text-base` 16 | `text-lg` 18 | `text-xl` 20 | Todas las secciones |
| Cuerpo | `text-sm` 14 | `text-base` 16 | `text-base` 16 | Texto corrido |
| Etiqueta | `text-xs` 12 | — | — | Chips y metadatos |
| Eyebrow | `text-2xs` 10 | — | — | «01 · DATOS», «EXPERIENCIA» |

El precio de usar la escala de la casa es que **los valores del export se redondean al escalón más cercano**, y eso hay que decirlo en vez de esconderlo: el h1 pasa de 72 a 72 (exacto), pero 70 → 72, 64 → 60, 50 → 48, 34 → 36, 17 → 16 y 15 → 16. Ninguna diferencia supera 4px y todas caen dentro del mismo escalón perceptual; a cambio, el `line-height` y el `letter-spacing` de cada tamaño dejan de ser decisiones sueltas por sección. Es una desviación consciente del nivel A y queda declarada aquí, no descubierta en la revisión.

**Una sola adición a la escala:** Tailwind se detiene en `text-xs` (12px) y la entrada tiene una capa entera de eyebrows a 10 y 11px. Se agrega `--text-2xs: 0.625rem` con su `line-height` y `letter-spacing` propios. No es capricho: el propio `base-mira` ya recurre a `text-[0.625rem]` en el `size="xs"` del botón, así que darle nombre es convertir un valor arbitrario que ya existe en un token del sistema.

Los `tracking` se toman igual de la escala: `tracking-tighter` para el titular del hero (el export dice −0.04em, el token da −0.05em), `tracking-tight` para los títulos de sección (−0.025em, que es lo que el export usa con −0.022 y −0.025), `tracking-normal` para el cuerpo y `tracking-widest` para los eyebrows en versalitas.

### 3.4 Retícula

También sale del sistema. Y aquí hay una coincidencia afortunada: **los gutters de la entrada caen exactos en la escala de 4px de Tailwind**, así que adoptar el sistema no cuesta ni un pixel de diferencia.

| Ancho | Gutter | Utilidad |
| --- | --- | --- |
| ≥ 1280 | 128px | `xl:px-32` |
| ≤ 1279 | 56px | `lg:px-14` |
| ≤ 1023 | 32px | `md:px-8` |
| ≤ 767 | 24px | `sm:px-6` |
| ≤ 479 | 16px | `px-4` |

El contenedor de 1440px no existe en la escala de Tailwind (su tope es `7xl`, 1280px), así que se declara **un** token: `--container-page: 90rem`. Es la única adición a la retícula.

El ritmo vertical deja de ser una lista de veintiún valores y pasa a la escala de espaciado: separación de sección `py-16 md:py-24 lg:py-28`, y dentro de cada bloque los pasos normales de Tailwind. Los valores impares del export (3, 5, 7, 9, 11px) son interior de diagrama, viven en coordenadas SVG y no suben al sistema.

Los anchos de texto —820px para titulares, 1184px para bajantes— se resuelven con `max-w-*` de la escala; el titular queda en `max-w-3xl` y la bajante en `max-w-5xl`, que es lo que hace que la línea no pase de unos 75 caracteres.

### 3.5 Radios y sombras

**Radios: uno solo se decide, el resto se deriva.** `app/globals.css` ya trae la cadena de shadcn (`--radius-sm` = 0.6×, `--radius-md` = 0.8×, `--radius-lg` = 1×, `--radius-xl` = 1.4×, `--radius-2xl` = 1.8×…). Se fija `--radius: 0.875rem` (14px, el radio de tarjeta del export, y el más frecuente con diferencia) y de ahí salen 8.4 · 11.2 · 14 · 19.6 · 25.2px, que cubren los diez radios del export con menos de 2px de diferencia en el peor caso. Las píldoras son `rounded-full`. **La escala de diez valores se reduce a un token y sus derivados.**

**Sombras: la escala de Tailwind, más dos de marca.** El export tiene ocho sombras, seis de las cuales son elevaciones normales de tarjeta que `shadow-xs`, `shadow-sm` y `shadow-md` resuelven igual de bien. Las dos que **sí** son firma —porque están teñidas de azul y son lo que hace que el hero se sienta suspendido— se declaran como tokens y se usan sólo ahí:

| Token | Valor | Único uso |
| --- | --- | --- |
| `--shadow-stage` | `0 60px 100px -50px --primary/50` | El lienzo del hero y el panel de roles |
| `--shadow-lift` | `0 22px 40px -26px --primary/45` | El hover de tarjeta de función |

Todo lo demás usa la escala. Un `Card` que necesita elevación lleva `shadow-xs`; si necesita algo que la escala no tiene, la pregunta correcta es por qué, no cuál `rgba` inventar.

### 3.6 Keyframes

Se portan veinte: `counterSpin · marquee · tick · flowDash · sweep · roll · barGrow · drift · shimmer · cDrift · cGlow · cSpin · cFlow · cRing · rFade · epicTitleA/B · epicBodyA/B · epicChip · chipBar`. Los `f*` y `r*` que quedan en el `<style>` son residuo de otras páginas del prototipo y no los usa nada de la portada. **Cada uno viaja con su componente**, no con `globals.css` (§7 regla 2).

---

## 4. Qué encontré en el código

`app/[locale]/layout.tsx` ya resuelve bien lo estructural: `<html lang>` sale de `next/root-params` y el className se calcula una vez a nivel de módulo. Le falta la tipografía correcta, `metadataBase`, el skip-link y el JSON-LD. `app/[locale]/page.tsx` es un placeholder de tres líneas que se reemplaza entero. `app/globals.css` tiene los tokens neutrales de shadcn en oklch, sin identidad. `lib/i18n.ts` y `proxy.ts` están correctos y no se tocan.

De componentes hay **uno solo**: `components/ui/button.tsx`. Y ahí está el hallazgo que más afecta a la implementación.

**El botón instalado no llega al tamaño del diseño.** `base-mira` es de interfaz densa: su `size` por defecto es `h-7` (28px) y su `lg` es `h-8` (32px). Los CTA de la portada miden ~50px de alto (`padding: 16px 26px` con texto de 14.5px), y en teléfono `responsive.css` los estira a ancho completo con `padding: 17px 20px`. Además, **44px es el mínimo táctil** que la auditoría de `web-design-guidelines` va a exigir en móvil.

La salida correcta no es escribir botones a mano ni sobrescribir con `className` en cada uso —eso es el marcado a mano que queremos evitar— sino **agregar dos variantes de tamaño al `cva` existente**: `xl` (h-12, el CTA de sección) y `hero` (h-[52px], ancho completo en teléfono). §9 dice que las primitivas no se editan «salvo para aplicar tokens»; extender la escala de tamaños es justo eso, y es la única modificación a un componente `ui/`.

`components/sections/`, `components/diagrams/`, `content/es/`, `actions/` y `public/` están vacíos.

---

## 5. Cómo se construye: shadcn es el andamio

Cada sección se arma con primitivas de shadcn y sus variantes, no con `<div>` estilizados. La razón es responsive: esas primitivas ya traen resueltos el foco visible, los estados, los tamaños táctiles y el comportamiento en pantalla chica. Cada `<div>` a mano es todo eso reinventado, y algo se rompe en algún ancho.

| Sección | Primitivas | Por qué esa y no marcado propio |
| --- | --- | --- |
| **Header** | `NavigationMenu` + `Sheet` + `Button` | El menú hamburguesa del export es un `div` a pantalla completa que atrapa el scroll a mano. `Sheet` da foco atrapado, `Escape`, restauración de foco y bloqueo de scroll sin escribir nada |
| **Hero** | `Button size="hero"` · `Badge` para «EN VIVO» y las píldoras de dato | — |
| **Controles del recorrido** | `ButtonGroup` + `Button size="icon-lg"` + `Tooltip` | Los tres controles son un grupo real, con su semántica y su navegación |
| **ICM / Experiencia** | `Card` + `Separator` vertical | La fila de tres cifras con divisores es literalmente eso; en móvil el separador gira solo |
| **Partners** | `Card` contenedora | — |
| **Funciones claves** | `Card` con `CardHeader`/`CardContent` en rejilla | El hover (elevar 4px + sombra `lift` + borde) se declara **una vez** como variante, no cuatro veces en línea |
| **Roles** | `Tabs` con `orientation="vertical"` en escritorio y horizontal en móvil, variante `line` | Roving tabindex, `aria-selected` y flechas del teclado, de fábrica. La variante `line` es exactamente la lista vertical subrayada del diseño |
| **Todo el ciclo** | `Card` en rejilla de 3 | — |
| **Integraciones** | Marquee propio sobre `AspectRatio` | No hay primitiva para un marquee |
| **Resultados (Locsa)** | `Card` a sangre + `Separator` + `Button variant="outline"` | — |
| **Recursos** | Rejilla de 3 · **`scroll-snap` de CSS en teléfono** | Ver abajo |
| **Banda CTA** | `Card` + `Button` | — |
| **Footer** | `Separator` | — |

**El carrusel de recursos se queda en CSS y no instalamos `Carousel`.** Es el único componente de la lista que arrastra dependencia nueva —`embla-carousel-react`, ~10 KB comprimidos contra un presupuesto de 150 KB— y es también el único donde la primitiva no aporta nada que no tengamos ya: `scroll-snap` cuesta 0 KB, y en móvil el arrastre y el scroll por teclado son nativos. Se implementa como en la entrada: contenedor con `overflow-x:auto`, `scroll-snap-type:x mandatory`, `scroll-padding-left` igual al gutter, y tarjetas al `82vw` para que asome la siguiente y se lea como carrusel.

**Los diagramas no usan shadcn y no deben usarlo.** Son nivel D: tienen que poder copiarse a un repo que no tenga nuestros tokens ni nuestras primitivas (§7 reglas 1 y 4). Ahí es SVG y CSS puros, con colores como `var(--diagram-brand, #2A3180)` y los keyframes al lado del componente.

### 5.1 Cuántos componentes: los que sirvan a más de una página

Insististe en esto dos veces y tenías razón las dos. Extraer un componente por cada sección visible es adelantar una decisión con información que todavía no tenemos: **hoy sólo existe la portada, y un componente que sólo se usa una vez no es un componente, es un recorte del archivo en el que debería estar.** La abstracción correcta se descubre cuando aparece el segundo caso, no antes.

La regla queda escrita para que la siguiente sesión no la reinvente: **se extrae a `components/` sólo lo que ya tiene un segundo consumidor identificado, o lo que técnicamente no puede vivir en `page.tsx`.** Todo lo demás se compone en la página, y se extrae el día que una segunda página lo pida.

Con ese filtro, de las diez secciones sobreviven las **tres que nombraste**:

| Componente | Por qué se extrae hoy |
| --- | --- |
| `sections/roles.tsx` | Es la única sección con estado. Necesita `'use client'`, y un componente cliente no puede vivir dentro de un `page.tsx` que es Server Component |
| `sections/resultados.tsx` | El caso de éxito reaparece en `casos-de-exito.html` y en `caso-locsa.html`, que ya existen en el prototipo: el segundo consumidor **está identificado** |
| `sections/recursos.tsx` | Igual: `recursos.html` reusa la misma rejilla de tarjetas. Además es la única con dos anatomías de tarjeta, modeladas como `variant="feature" \| "article"` |

Las otras siete —hero, experiencia, partners, funciones, ciclo, integraciones y banda CTA— **se componen directamente en `page.tsx`**. Cada una son entre seis y quince líneas de `Section` + `Card` + datos de `content/es/home.ts`. `page.tsx` queda en unas 250 líneas, que es un archivo largo pero **legible de corrido**: se lee la portada completa en un solo lugar, en el orden en que el visitante la ve. Ese es un beneficio real, no un costo que aceptamos.

**Los diagramas quedan en un solo archivo**, como pediste: `components/diagrams/home-diagrams.tsx` exporta `HeroJourney`, `RoleFlow` y `ConceptFigure` sobre un `.css` compartido. No es sólo una concesión al conteo — para el §7 **un archivo único es más portable, no menos**: copiar el diagrama a otro proyecto es copiar un archivo y su CSS, sin resolver imports entre hermanos. Cada export sigue siendo autocontenido, sin un solo import con alias `@/`, y cuando un diagrama tenga que salir de aquí se corta por su export.

El costo hay que decirlo: **ese archivo va a rondar las 700 líneas**, porque la máquina de estados del hero es grande. Es el único punto del plan donde el conteo bajo produce un archivo incómodo. Se acepta ahora y se parte cuando una segunda página use uno de los tres — que es exactamente el mismo criterio de arriba.

Se mantienen fuera de ese conteo tres piezas que no son de la portada sino del sitio: `layout/site-header.tsx` y `layout/site-footer.tsx`, que toda página futura reusa, y `sections/section.tsx`, el compound que da gutter, `h2`, bajante y `aria-labelledby`. Ese último es justo lo que hace que componer siete secciones dentro de `page.tsx` sea ordenado en vez de un muro de `<div>`.

Total: **once archivos nuevos en `components/`**, contra los veintiocho de v2 y los diecinueve de v3.

---

## 6. Las decisiones tomadas

Once puntos que la entrada no resolvía. **Todos aprobados el 2026-08-26; no queda ninguno pendiente.**

### El header y el footer se construyen aquí

La entrada los trae como web components, que §4 manda descartar, pero la portada no se puede entregar sin navegación: sin header no hay CTA persistente, y el CTA persistente es la métrica norte. Van como `components/layout/`, reutilizables por las páginas que vengan después.

El contrato extraído de `site-chrome.js`: logo de 233×28 a la izquierda, nav centrada, «Iniciar sesión» y botón «Agendar demo» a la derecha. Sticky, y al pasar 24px de scroll cambia a fondo `rgba(255,255,255,.86)` con `backdrop-filter: saturate(180%) blur(14px)`, sombra `0 1px 0 rgba(42,49,128,.10), 0 10px 30px -24px rgba(42,49,128,.5)` y padding vertical de 26 a 16px. Por debajo de 1024px la nav y «Iniciar sesión» se ocultan y aparece el botón hamburguesa de 36×36. El footer es una fila con el aviso de copyright a la izquierda y «ICM Solutions by Neitek» en 700 a la derecha, con una línea de 1px alineada al gutter —no al borde de la caja— que se apila y se centra por debajo de 1024px.

### Responsive: la entrada trae dos composiciones, no una degradación

El hero y la sección de roles vienen resueltos dos veces: un lienzo de posiciones absolutas escalado con `transform: scale()` para escritorio, y una composición apilada distinta para móvil. No es que una sea la versión pobre de la otra: son dos diseños. Se respetan los dos, con el escalado encapsulado en un único `fit-canvas.tsx` con `ResizeObserver`, nunca `zoom`.

**Pero el corte de 1024px no aguanta.** Entre 1024 y 1279 el lienzo del hero se escala a ~0.78 y sus etiquetas más chicas —7.5px de origen— quedan en 5.8px reales. El corte del lienzo de escritorio se mueve a **1280px**: por debajo va la composición apilada, que es texto real a tamaño real. Es una desviación consciente de `responsive.css`.

En teléfono, además: todo objetivo táctil mide 44px como mínimo y los CTA van a ancho completo apilados.

### El recorrido del hero

La entrada define la máquina de estados y se respeta tal cual: un `intro` de 1s con el diagrama completo, y luego, por cada una de cuatro escenas, una fase `tell` de 10s (velo blanco, título de 64px, cuerpo de 24px, cuatro tarjetas de dato flotando) y una fase `show` de 5s donde el velo se va y se revela el grupo correspondiente del diagrama. Al terminar queda en `done`, con el diagrama completo y el botón convertido en «reiniciar».

Lo que la entrada no dice y aquí se decide: con `prefers-reduced-motion: reduce` no hay autoplay ni velo — el diagrama se muestra completo y estático desde el primer frame, y los controles siguen funcionando pero sin transición. Los controles son `<button>` reales con nombre accesible en español. Los cuatro puntos de progreso son una lista ordenada con `aria-current="step"`, porque el estado no puede comunicarse sólo por color (§7). El bloque de título y cuerpo lleva `aria-live="polite"`, si no la narración es invisible para un lector de pantalla. La animación se detiene fuera del viewport. Y —esto la entrada no lo contempla, y sin ello un usuario de teclado pelea contra el reloj— **el autoplay se pausa en cuanto el foco entra en cualquier control, y no se reanuda solo**.

### Los cuatro paneles de rol son un solo componente

Los cuatro SVG de 696×508 comparten geometría exacta: tres tarjetas de entrada de 204×66 en x=6 (y=66, 148, 230), cuatro conectores idénticos, un panel de reglas de 286×180 en x=262,y=112 con tres chips, un badge de 76×76 en x=592 con anillo animado, y dos estadísticas bajo una línea en y=424. Sólo cambian textos, anchos de chip e icono. Eso es **un** componente con props (§7), no cuatro componentes, y los anchos de chip se calculan en vez de hardcodearse por variante.

Con coordenadas fijas y props libres, un valor largo se sale del rect **en silencio**. Cada campo lleva su tope declarado en el tipo y el componente advierte en desarrollo cuando se excede: `label` 10 caracteres, `value` 20, `ruleTitle` 24, `chips[].text` 16, `note` 34, cada línea de `outcome` 16, `stats[].value` 20.

### Portabilidad de los diagramas

Los colores entran como variables CSS con valor de respaldo. Cada diagrama trae sus keyframes en un archivo propio a su lado, incluido su bloque `prefers-reduced-motion`. Cero imports con alias `@/`, cero utilidades del repo, cero librería de animación: todo son transiciones de opacidad y transform y bucles infinitos que CSS resuelve a 0 KB, así que **ningún diagrama justifica `motion`** (§14). `'use client'` sólo en el diagrama; las secciones que los contienen siguen siendo Server Components.

### Estados

La portada no consume datos variables —todo el contenido es estático y tipado en `content/es/`—, así que no hay vacío ni cargando ni error de servidor que diseñar. El único «cargando» real es la fuente, y `next/font` con `display: swap` lo resuelve sin layout shift. Se agregan un `error.tsx` y un `not-found.tsx` mínimos para que la ruta no muestre el default de Next — **y el `not-found.tsx` ahora importa más de lo que parece, porque los enlaces del header caen ahí a propósito**.

El estado que sí importa es **sin JavaScript**: el hero renderiza el diagrama completo y estático desde el servidor y la narración es mejora progresiva; la sección de roles llega con `revops` ya seleccionado. Nada del contenido queda detrás de JS. Y el de contenido largo: los diagramas advierten en desarrollo, los títulos usan `text-wrap: balance` y los párrafos `text-wrap: pretty`, como la entrada.

### Copy: se respeta lo que hay

Todo el copy de la entrada es real, está en la voz de §1 y es contrato: **no se toca una palabra**. Eso incluye el texto de Partners que dice «Sección en construcción — espacio propuesto para logos y categorías de partner», que es lo que da contexto al lector. Lo único que se agrega es el skip-link («Saltar al contenido»), que no es copy de marca sino un requisito de accesibilidad. Los `alt=""` de las imágenes decorativas se conservan vacíos, que es lo correcto.

### Contraste: dos correcciones, las mínimas que llegan al umbral

| Dónde | Antes | Ratio | Después | Ratio |
| --- | --- | --- | --- | --- |
| Eyebrows «EXPERIENCIA / CONSULTORÍA / CALIDAD» (11.5px, 700) y «01 · DATOS / 02 · CÁLCULOS / 03 · RESULTADOS» del hero móvil (10px, 700) | `#F59B1B` sobre blanco | 2.20:1 | `#8A5200` | **6.33:1** |
| Etiquetas «COMPONENTE / KPI / META GRUPAL» y equivalentes en los cuatro paneles de rol (10px, 600) | `rgba(26,26,26,.45)` | 2.90:1 | `--muted-foreground` (`#6B6B6B`) | **4.6:1** |

La corrección ya no es un parche por etiqueta: al colapsar los seis grises translúcidos del export en un solo `--muted-foreground` (§3.2), **el umbral se fija una vez, en el token**, y todo texto secundario de la portada lo hereda. Deja de ser posible que el mismo texto quede en tres grises distintos según la sección — que era el defecto de fondo, no el contraste.

**El naranja no desaparece de la página.** Sigue siendo el color del flujo, los anillos, los chips y los badges — usos gráficos, o texto `#8A5200` sobre fondo naranja translúcido, que ya daba 5.3:1. Lo único que cambia es el naranja haciendo de texto sobre blanco.

### Los logos de partner y las cifras se quedan como están

Cerebras, PayPal, Cognition y Amazon se renderizan tal cual vienen. Las cifras de experiencia (14 años, +200K horas, 40+ proyectos), las del caso Locsa (98 %, 100 %, 5→1 días, 5,000+ colaboradores) y la cita se publican tal como están en la entrada, sin nota de fuente. Decidido.

### Los activos pesados se optimizan sin perder calidad

`integraciones.svg` pesa 814 KB y se renderiza **tres veces** en el marquee; `ilustracion-blog.svg` pesa 545 KB. Ambos traen dentro el artboard completo de 1440px de ancho aunque su `viewBox` recorta a 858×85 y 352×200. Se recortan al `viewBox` real y se pasan por SVGO **con `precision` conservador y sin tocar `viewBox` ni IDs de filtros**, porque ambos usan `filter` y `clipPath` referenciados y una limpieza agresiva los rompe.

El criterio es el que pediste: **que se vean bien**. Se compara la captura antes y después a 1440 y a 375; si algún ajuste degrada el render, se revierte ese ajuste y se acepta el peso mayor. Si aun optimizados no caben en presupuesto, el marquee pasa a logos individuales y se avisa antes de hacerlo.

### El recurso descargable: la arquitectura entra ahora, el PDF después

Las tres tarjetas de Recursos traen fechas de agosto de 2026 y suponen un blog, que está fuera de alcance v1. Se renderizan con su copy de contrato, **no enlazadas**, salvo la primera —la Guía— que se convierte en el recurso descargable que sí está dentro de alcance.

Como el PDF llega después, se construye **toda la dinámica y ninguna adivinanza**: el recurso se declara en `content/es/recursos.ts` con su tipo (`title`, `kind`, `file`, `sizeKb`, `pages`), la tarjeta lo consume, la descarga dispara `resource_download` con el identificador del recurso, y el archivo se sirve desde `public/recursos/`. Mientras `file` apunte a un archivo inexistente, **la tarjeta se renderiza sin enlace y el build no falla**: es un estado declarado, no un enlace roto. Poner el PDF en su lugar y llenar `file` es lo único que faltará, sin tocar componentes.

### Los enlaces a páginas futuras se quedan en 404

El header enlaza a Producto, Soluciones, Casos de éxito y Recursos; el caso Locsa a su propia página; los CTA de demo a `/es/demo`. Ninguna de esas rutas existe en v1 y **no se crean páginas «en construcción»**: caen en el `not-found.tsx`, que por eso se construye con cuidado —marca, header, footer y un camino de vuelta a la portada— en vez de ser el default de Next.

Vale la pena decirlo aunque ya esté decidido: **el CTA primario también cae ahí hasta que exista el formulario**, y ese CTA es la métrica norte. El prompt del formulario de demo (§10 de AGENTS) es el que debería seguir a este.

### El chat de Tidio entra: es un movimiento de alcance

§1 lista «chat» como fuera del alcance v1. Lo pediste explícitamente, así que entra, y queda anotado como movimiento de alcance para que la próxima sesión no lo saque por seguir el documento.

Se implementa con `next/script` y `strategy="lazyOnload"`, que lo carga **después** del evento `load` y por lo tanto fuera del camino del LCP. El identificador del widget es público por naturaleza —viaja en la URL del script del navegador— pero se lee de `NEXT_PUBLIC_TIDIO_KEY` en vez de quedar incrustado, y **el valor real se da de alta en el dashboard de Vercel, no en `.env.example`**: el repo es público (§14). Si la variable no está definida, el widget simplemente no se monta y nada se rompe; así el desarrollo local no arrastra el chat.

Dos consecuencias que hay que tener presentes. La primera es que **Tidio es JavaScript de terceros y no cuenta contra nuestro presupuesto de 150 KB, pero sí contra el INP y el CLS reales del usuario**: se mide con y sin el widget y se reportan las dos cifras, no sólo la que conviene. La segunda es que **pone cookies de terceros**, así que el aviso de privacidad del sitio tiene que mencionarlo — no es entregable de esta pantalla, pero sí una dependencia que dejo dicha.

### Medición y SEO

`lib/analytics.ts` declara los siete eventos del §11 como unión tipada. En esta pantalla se disparan cuatro: `hero_view` cuando el hero entra en viewport, `cta_demo_click` con `location` (`header` | `hero` | `cta_band`), `resource_download` en la guía, y `scroll_depth` en 25/50/75/100 %. Los tres del formulario se declaran pero no se disparan aquí.

En SEO: `generateMetadata` por ruta con title, description, canonical, OG y Twitter; `metadataBase` desde `NEXT_PUBLIC_SITE_URL`; `sitemap.ts` y `robots.ts`; JSON-LD de `Organization` y `SoftwareApplication`. Un solo `h1` —«Compensación variable sin errores ni retrasos»—, títulos de sección en `h2` y de tarjeta en `h3`; la entrada ya cumple esto. `<main id="contenido">` es el destino del skip-link y cada sección lleva `aria-labelledby` a su `h2`.

---

## 7. Archivos que cambian

```
app/globals.css                       MOD   tokens de §3 + remapeo de los semánticos de shadcn
app/[locale]/layout.tsx               MOD   IBM Plex Sans + Space Grotesk, metadataBase,
                                            skip-link, JSON-LD, <Script> de Tidio
app/[locale]/page.tsx                 RESCR compone las secciones + generateMetadata
app/[locale]/error.tsx                NUEVO
app/[locale]/not-found.tsx            NUEVO destino real de los enlaces aún no construidos
app/sitemap.ts                        NUEVO
app/robots.ts                         NUEVO
.env.example                          MOD   NEXT_PUBLIC_TIDIO_KEY documentada, sin valor

components/ui/button.tsx              MOD   dos size nuevos: xl y hero
components/ui/*                       NUEVO card · badge · separator · tabs · sheet ·
                                            navigation-menu · button-group · tooltip ·
                                            aspect-ratio   (API verificada por CLI, sin Carousel)

components/layout/site-header.tsx     NUEVO 'use client'  sticky + Sheet móvil
components/layout/site-footer.tsx     NUEVO server
                                            (el skip-link vive en el layout, sin archivo)

components/sections/section.tsx       NUEVO compound: Section · SectionHeader · SectionBody
components/sections/roles.tsx         NUEVO 'use client'  la única sección con estado
components/sections/resultados.tsx    NUEVO server, reusable por casos-de-exito
components/sections/recursos.tsx      NUEVO server, variant feature|article + scroll-snap
                                            hero, experiencia, partners, funciones, ciclo,
                                            integraciones y banda CTA NO son archivos:
                                            se componen en page.tsx (§5.1)

components/diagrams/home-diagrams.tsx NUEVO 'use client'  nivel D: HeroJourney · RoleFlow ·
                                            ConceptFigure · FitCanvas, en un solo archivo
components/diagrams/home-diagrams.css NUEVO los 20 keyframes, junto al componente
components/diagrams/README.md         NUEVO contrato de portabilidad (§7 regla 4)

components/ui/in-view.tsx             NUEVO 'use client'  exporta Reveal y CountUp
                                            (no puede vivir en page.tsx: es cliente)

content/es/home.ts                    NUEVO copy y datos de todas las secciones, tipado
content/es/nav.ts                     NUEVO enlaces de header y footer

lib/analytics.ts                      NUEVO eventos tipados (§11)
lib/seo.ts                            NUEVO JSON-LD y helpers de metadata

public/*.svg, public/*.webp           NUEVO activos nivel B, optimizados
public/recursos/                      NUEVO directorio del descargable, vacío hasta que llegue el PDF
```

---

## 8. Reglas de implementación

Server Components por defecto. `'use client'` sólo en siete hojas: `site-header`, `fit-canvas`, `hero-journey`, `role-flow`, la isla de `Tabs` de roles, `reveal` y `count-up`. Nunca en un layout ni en una página completa.

Ningún componente de `sections/` escribe un hex, un px de espaciado ni un tamaño de fuente en crudo (§5): todo sale de tokens y de variantes. La excepción declarada son los archivos de `diagrams/`, que usan `var(--x, #hex)` con respaldo precisamente para poder salir del repo.

TypeScript estricto, sin `any`, tipos explícitos en todo prop público. El copy no vive en JSX: sale de `content/es/`. Cero llamadas a servicios externos desde el navegador y cero fuentes por CDN — Tidio es la única excepción, declarada y diferida. `next/image` con `width` y `height` explícitos en todo raster.

Presupuesto: menos de 150 KB de JS propio comprimido en la portada. `hero-journey` es la única isla en el camino crítico del LCP y no importa ninguna librería: la animación es CSS más `tw-animate-css`, que cuesta 0 KB adicionales. Cualquier SVG inline de más de 8 KB se carga diferido.

`prefers-reduced-motion: reduce` cortocircuita **toda** animación: keyframes, reveal, contadores y autoplay. En los diagramas, el cortocircuito ocurre antes de cualquier import diferido.

Sin refactors no relacionados: `lib/i18n.ts` y `proxy.ts` no se tocan.

---

## 9. Criterios de aceptación

Cada uno se reporta como **cumple · no cumple · no verificable** (§13). Un criterio que no se pudo verificar se reporta como no verificado, nunca como aprobado.

**Sistema de diseño.** (1) `app/globals.css` define la marca **sólo** dentro de los tokens semánticos de shadcn de §3.2, más `--brand-accent`, `--container-page` y las dos sombras de firma. **Fuera de ese archivo y de `diagrams/`, ninguna línea del proyecto contiene un `#` de color, un `rgba()` ni un `px` de radio o de sombra**: todo entra por utilidad o por token. (2) El `<html>` sirve IBM Plex Sans de cuerpo y Space Grotesk en `h1`–`h6`, autoalojadas, sin una sola petición a `fonts.googleapis.com`. (3) El gutter es 128/56/32/24/16px en 1440/1279/1023/767/479. (4) **Ningún archivo de `components/` ni de `app/` declara un `font-size`, un `line-height` o un `letter-spacing` sueltos: todo tamaño de texto entra por una utilidad `text-*` de la escala de Tailwind**, con la única excepción de `--text-2xs` y del interior de los diagramas, que son composiciones SVG de coordenadas fijas. (5) El `h1` resuelve a 36/48/72px en 375/768/1440, y los títulos de sección a los escalones de la tabla de §3.3. (6) Existe un único negro (`--foreground`) y un único gris de texto secundario (`--muted-foreground`, ≥4.5:1 sobre blanco); los tres casi-negros y los seis grises translúcidos del export no aparecen en ningún lado. (7) Los radios salen de `--radius` y sus derivados; las sombras, de la escala de Tailwind salvo `--shadow-stage` y `--shadow-lift`. (8) `--accent` conserva su papel de shadcn: ningún hover del sitio sale naranja.

**Sistema de componentes.** (9) Cada sección usa las primitivas de §5; no hay `<div role="tab">` ni `<div role="button">`. (10) El botón tiene los `size` `xl` y `hero`, y ningún CTA los sobrescribe con `className`. (11) Todo objetivo táctil mide ≥44px a 375px de ancho. (12) `Card`, `Badge` y `Tabs` se ven Inncentives sin overrides locales, gracias al remapeo de semánticos. (13) `embla-carousel-react` **no** aparece en `package.json`, y el carrusel de recursos funciona con arrastre y con teclado en teléfono. (14) Las diez secciones usan el compound `Section`; ninguna repite a mano el gutter, el `aria-labelledby` ni la separación vertical. (15) **`components/` tiene exactamente los once archivos de §7**: tres secciones, un archivo de diagramas, y el resto compuesto en `page.tsx`. (16) Ningún componente recibe una prop booleana para elegir apariencia — las dos tarjetas de recursos son `variant="feature" | "article"`.

**Estructura.** (17) El orden es hero · ICM · partners · funciones · roles · ciclo · integraciones · resultados · recursos · banda CTA · footer. (18) Hay exactamente un `<h1>`. (19) Cada `<section>` tiene nombre accesible. (20) Un enlace a `/es/producto` cae en el `not-found.tsx` propio —con marca, header, footer y vuelta a la portada— y **no** en el default de Next.

**Diagramas.** (21) `role-flow.tsx` es un solo componente y los cuatro roles salen de datos distintos, sin ramas que cambien geometría. (22) Ningún archivo de `diagrams/` importa un módulo con alias `@/`. (23) Los keyframes viven junto a su componente, no en `globals.css`. (24) Copiar `role-flow.tsx` + su `.css` a un proyecto vacío rinde el diagrama correcto, con colores de respaldo y con animación. (25) Pasarle un `value` de 40 caracteres produce advertencia en consola en desarrollo.

**Accesibilidad.** (26) El recorrido del hero se opera completo sólo con teclado, con foco visible en los cuatro controles. (27) Con `prefers-reduced-motion` no hay una sola animación en marcha y el diagrama se ve completo desde el primer frame. (28) La escena y el rol activos se comunican por algo más que color. (29) El skip-link es el primer elemento enfocable. (30) Con JS deshabilitado se lee el 100 % del contenido. (31) Las dos correcciones de contraste miden ≥4.5:1 con herramienta, y no queda ningún otro texto por debajo de AA en la portada.

**Rendimiento.** (32) `npm run build` reporta <150 KB de JS propio de primera carga para `/[locale]`. (33) CLS <0.1, sin layout shift de imágenes ni de fuentes. (34) `integraciones.svg` e `ilustracion-blog.svg` optimizados se ven **idénticos** al original en captura a 1440 y a 375; se reporta el peso final de cada uno. (35) Tidio no aparece en la cascada antes del LCP, y se reportan LCP/INP/CLS **con y sin** el widget.

**Recurso y medición.** (36) `content/es/recursos.ts` declara el descargable con su tipo completo; con `file` apuntando a un archivo inexistente la tarjeta se renderiza sin enlace y el build no falla. (37) Poner un PDF en `public/recursos/` y llenar `file` habilita la descarga y dispara `resource_download` **sin tocar un solo componente**. (38) `lib/analytics.ts` exporta la unión de los siete eventos y los cuatro de la portada son observables en desarrollo.

**SEO.** (39) `/es` devuelve title, description, canonical, OG y Twitter propios; `/sitemap.xml` y `/robots.txt` responden 200. (40) El JSON-LD valida como `Organization` y `SoftwareApplication`.

**Checks.** (41) `npm run typecheck` y `npm run lint` pasan sin errores ni warnings nuevos. (42) `npm run build` termina sin errores.

---

## 10. Cómo se prueba

Los tres checks obligatorios, desde la raíz, reportando la salida exacta y sin afirmar que ninguno pasó sin haberlo corrido:

```
npm run typecheck
npm run lint
npm run build        # obligatorio: se tocan rutas, layout y configuración de fuentes
```

Después, la verificación manual del §13. Se levanta `npm run dev` y se confirma que `/` redirige a `/es`. Se captura en **375, 768 y 1440px** y se coteja valor por valor contra `design/home-2026-08-26/index.html` abierto al mismo ancho: color, tipografía, espaciado, radio, jerarquía. Se recorren el hero y la sección de roles **sólo con teclado**, de arriba abajo y de vuelta. Se activa «Reducir movimiento» en el sistema y se recarga. Se deshabilita JavaScript y se recarga. Se le mete a `content/es/roles.ts` un nombre de 30 caracteres y un valor de 40 para confirmar la advertencia y que nada desborda. Se copia `role-flow.tsx` con su CSS a un proyecto Next vacío y se renderiza. Se mide el contraste de las dos correcciones con herramienta, no a ojo. Se comparan los dos SVG optimizados contra los originales en captura. Se prueba el carrusel de recursos con dedo y con teclado en 375px. Se pone un PDF de prueba en `public/recursos/` para confirmar los criterios del descargable. Se mide con y sin Tidio. Se corre `web-design-guidelines` sobre el código terminado. Y se recorren los 42 criterios del §9 uno por uno, reportando en tres cubetas.

Se trabaja en la rama `feat/home`, que genera su preview en Vercel, y **las capturas se toman en la URL del preview**, no sólo en local (§14). Nada se commitea ni se hace push sin tu aprobación.
