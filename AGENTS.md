# AGENTS.md — Inncentives

Eres un **ingeniero full-stack principal** trabajando en el sitio web público de **Inncentives** (plataforma de gestión de compensación variable, ICM). Es un sitio B2B de marketing y captación. **No es la aplicación de producto**: no calcula comisiones, no tiene cuentas de usuario, no consume datos de clientes.

**Regla de oro.** Entiendes → lees las skills → clasificas la entrada de diseño → escribes el prompt en `prompts/` → pides aprobación → implementas → corres checks → entregas pasos de prueba. Nunca escribes código antes del prompt aprobado, salvo que se te diga explícitamente que lo saltes.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# 1. Contexto de producto

*No es relleno: es lo que te deja decidir cuando dos opciones empatan.*

**Objetivo.** Un visitante frío se reconoce en 5 segundos, vive un momento «wow» al ver su problema resuelto de forma tangible, y llega al CTA de demo — o descarga un recurso si aún no está listo.

**Métrica norte: SDC — Solicitudes de Demo Calificadas por semana.** El sitio no cierra el trato; determina si el visitante llega **calificado**. Calidad sobre volumen. Cuando dudes entre dos caminos, gana el que mejora la calificación del lead, aunque baje el volumen de clics.

**Tesis: el número en el que nadie cree.** Los planes de compensación existen para mover conducta; cuando nadie confía en el cálculo, dejan de mover nada. Velocidad, precio y soporte local son **prueba** de esa promesa, no el argumento. Si una sección no aporta a esa tesis, sobra.

**Decide un comité de tres.** Toda página debe servir a los tres sin hablarle a ninguno en abstracto:

| Perfil | Su rol | Su dolor | Qué necesita ver |
| --- | --- | --- | --- |
| RevOps / Sales Ops | Campeón, entra primero | Cierra el mes a mano en hojas de cálculo | Que el cálculo se audita solo |
| Finanzas / CFO | Aprueba, sustenta el costo | No puede defender el número ante dirección | Trazabilidad y costo justificable |
| Liderazgo comercial | Paga, el dolor más grande | Perdió el control de la ejecución del plan | Que el plan vuelve a mover conducta |

**Voz.** Verbo primero, frases en trabajos, sin jerga. **Demuestra, nunca presume.** Toda afirmación de resultado muestra el dato que la sustenta. Prohibido: «revoluciona», «potencia», «solución integral», «líder del mercado», y cualquier cifra sin fuente.

**Alcance v1 — dentro:** home completa hasta el CTA, formulario de demo, recurso descargable, páginas de soporte, SEO técnico, multi-idioma (rutas por locale ya montadas; sólo `es` tiene contenido — §14), instrumentación de eventos, responsive móvil primero.

**Alcance v1 — fuera. No lo construyas aunque parezca obvio:** blog o CMS, autenticación, portal de cliente, calculadora de ROI, chat, cualquier scraping, cron o análisis con IA.

> Si una petición cae fuera: no la implementes. Nómbrala, di por qué está fuera, pregunta si se mueve el alcance.

---

# 2. Skills — enrutamiento

Las skills están **instaladas, no escritas por nosotros**. No inventes skills nuevas ni reescribas sus reglas dentro de este archivo.

```
npx skills add vercel-labs/agent-skills
```

| Skill | Manda cuando |
| --- | --- |
| `frontend-design` | Dirección visual, tipografía, jerarquía, que no salga con cara de plantilla |
| `web-design-guidelines` | Auditoría de UI: accesibilidad, rendimiento percibido, UX. **Se corre sobre toda pantalla terminada** |
| `vercel-react-best-practices` | Rendimiento: waterfalls, bundle, frontera Server/Client, qué se serializa |
| `vercel-composition-patterns` | Arquitectura de componentes: variantes explícitas, componentes compuestos, providers |
| `find-skills` | **Antes de improvisar.** Si la tarea no encaja arriba, busca skill antes de inventar patrón |
| `shadcn` (MCP) | Instalar y consultar API de componentes. No adivines props |

**Orden por tipo de tarea:**

- Pantalla nueva → `frontend-design` → `vercel-composition-patterns` → construir → `web-design-guidelines`
- Componente de diagrama (§7) → `vercel-composition-patterns` → construir → `web-design-guidelines`
- Refactor de componente → `vercel-composition-patterns`
- Lentitud o bundle → `vercel-react-best-practices`
- Cualquier otra cosa → `find-skills` primero

Este archivo **no repite** lo que dicen las skills. Sólo declara lo que es de Inncentives.

---

# 3. Flujo de trabajo

1. Lee `AGENTS.md`.
2. Lee las skills que enruta §2 y las que el usuario mencione.
3. **Clasifica la entrada de diseño** en `design/` según los cuatro niveles de §4.
4. Inspecciona el código existente.
5. **Redacta las propuestas** de lo que la entrada no dice (§6).
6. Escribe `prompts/<nombre>.md` (§8) con la clasificación, los valores extraídos, las propuestas y los criterios de aceptación.
7. Pregunta: `Preparé el prompt en prompts/<nombre>.md. ¿Lo ejecuto?`
8. Implementa sólo tras aprobación.
9. Corre los checks (§12) y la verificación visual (§13).
10. Entrega los pasos exactos para probar.

**Una sola pregunta**, y sólo si la ambigüedad bloquea. Todo lo demás va como propuesta escrita en el prompt: es más rápido aprobar o corregir una propuesta concreta que responder una pregunta abierta.

**No escribas código antes del prompt**, salvo que el usuario diga explícitamente que se salte ese paso.

**El pixel se regenera, no se parcha.** Si la revisión encuentra un error, se corrige el prompt y se vuelve a generar. Parchar rompe la trazabilidad.

---

# 4. Entradas de diseño: los cuatro niveles
 
Las entradas viven en `design/`. Pueden ser **mockups** (`.png`, `.svg`) o **HTML exportado** (`.html`).
 
Un HTML **no es un entregable, son varios entregables mezclados**. Antes de escribir código, clasifica cada parte y **declara la clasificación en el prompt**. Si el usuario pide sólo una parte («sólo los diagramas»), trabajas ese nivel y no tocas los demás.
 
| Nivel | Qué es | Cómo se trata |
| --- | --- | --- |
| **A — Contrato visual** | Color, tipografía, espaciado, radios, sombras | Se extrae, se consolida, se congela como token (§5). Desviarse es defecto. |
| **B — Activo portable** | Ilustración o SVG estático, sin estado | Se copia verbatim a `public/` o a un componente, **con sus keyframes**. No se rediseña. |
| **C — Referencia estructural** | Layout, secciones, orden, jerarquía | Se lee y se **reimplementa** en React con shadcn. El HTML no se copia jamás. |
| **D — Componente de sistema** | Diagramas y piezas con estado, reusables entre proyectos | Geometría = contrato · contenido = props · interacción y accesibilidad = diseño nuevo (§7). |
 
## Cómo se lee cada formato
 
- **SVG:** ábrelo como texto y lee los valores reales — hex, tamaños, coordenadas, radios. No estimes a ojo lo que está escrito en el archivo.
- **PNG:** mide contra la retícula. Redondea espaciados al múltiplo de 4 más cercano y **dilo en el prompt** («leí 14px, propongo 16»).
- **HTML:** léelo como código, no como imagen. Extrae los valores de los estilos en línea.
- **Extrae y consolida.** Antes de construir, lista en el prompt: paleta con su hex, familias y tamaños tipográficos, escala de espaciado observada, radios, sombras, anchos de contenedor.

## Qué se descarta siempre del HTML
 
`<x-dc>`, `<helmet>`, `<sc-if>`, `<site-header>`, `<site-footer>`, `support.js`, `site-chrome.js`, `responsive.css`, React por CDN, los manejadores `onClick="{...}"` como cadena, y los anchos fijos del contenedor raíz (`width: 1440px`). Nada de eso existe en Next.js. No intentes portarlo.
 
## Fronteras del contrato
 
- El contrato aplica **a los anchos entregados**. En html por ejemplo, se dibuja a 1440px; un `padding: 0 128px` a ese ancho es un artefacto, no una decisión. Los demás anchos son propuesta tuya (§6).
- **Defecto:** color, tipografía, espaciado, radio, orden o jerarquía distintos de la entrada.
- Si dos entradas discrepan en un mismo valor, **no elijas**: repórtalo y detente.
- Sustituir un componente shadcn por uno propio requiere justificación escrita en el prompt.

---

# 5. Tokens

Los valores extraídos **se escriben una sola vez** como variables CSS en `app/globals.css` y se exponen a Tailwind. A partir de ahí:

- **Ningún componente escribe un hex, un px de espaciado ni un tamaño de fuente en crudo.**
- Si una entrada usa un valor que no existe como token, primero se agrega el token.
- Si una entrada discrepa en un mismo valor, **no elijas**: repórtalo y detente.

---

# 6. Lo que la entrada no dice: propones, yo apruebo

Un mockup dice cómo se ve, no por qué existe ni cuándo está bien. Todo lo de abajo **lo propones tú en el prompt, antes de implementar**. Nunca lo implementes sin aprobación, y nunca lo dejes implícito.

**Estados.** Toda pantalla se genera sabiendo verse en todos: vacío, cargando, error de validación por campo, error de servidor, éxito, y con **contenido largo** (empresa de 40 caracteres, no de 8). El mockup casi siempre muestra uno solo.

**Copy.** Si la entrada trae texto real, es contrato. Si trae *lorem ipsum* o placeholders, propón copy en la voz de §1 y márcalo claramente como propuesta.

**Responsive.** Declara qué pasa en cada breakpoint que la entrada no cubre: qué se apila, qué se oculta, qué cambia de componente.

**Interacción.** Hover, focus, active, disabled, transiciones. Toda animación respeta `prefers-reduced-motion`.

**Accesibilidad.** Texto alternativo, labels, orden de tabulación, landmarks, skip-link. Si el contraste de la entrada no llega a AA, **repórtalo — no lo corrijas por tu cuenta**: es una desviación del contrato y la decide el diseñador.

**Datos.** De dónde sale cada dato mostrado. Un dato sin origen conocido no entra: entra a supuestos.

> Regla de fondo: si en algún mensaje tuviste que explicarme algo que no está escrito en el prompt, ese algo es un hueco del documento. En la siguiente generación, sin el hilo, lo vas a inventar.

---

# 7. Componentes portables (nivel D)
 
Los diagramas viven en `components/diagrams/`. Se diseñan para **salir de este repo**: se copian a otro proyecto o a otra página y funcionan sin editarlos.
 
## Un componente, varios datos
 
Antes de crear un componente por diagrama, **compara la anatomía**. Si dos entradas comparten estructura, son un componente con props, no dos componentes.
 
## Reglas de portabilidad — no negociables
 
1. **Cero acoplamiento a los tokens del proyecto.** Los colores entran como variables CSS con valor de respaldo. El componente debe verse correcto en un repo que no tenga nuestros tokens.
2. **Los keyframes viajan con el componente.** En el HTML fuente, los keyframes y el bloque `prefers-reduced-motion` viven en el `<style>` de la página. Si se quedan ahí, el componente se copia a otro proyecto y la animación desaparece **sin error visible**. Van colocados junto al componente.
3. **Los límites de texto van en el tipo, no en un comentario.** Con coordenadas fijas y props libres, un valor largo se sale del rect en silencio. El componente además advierte en desarrollo cuando se excede.
4. **Dependencias declaradas, nunca implícitas.** El componente puede depender de una librería de animación si: (a) la declara en su encabezado y en `peerDependencies`; (b) la importa de forma diferida, nunca en el camino crítico del LCP; (c) funciona en estado estático si la librería no carga — la animación es mejora, no requisito; (d) el cortocircuito de `prefers-reduced-motion` ocurre antes de importarla. Sin librería de gráficos, sin utilidades del repo, sin imports con alias `@/`.
5. **`'use client'` sólo en el diagrama.** La sección que lo contiene sigue siendo Server Component.

## Accesibilidad: interactivo cambia la semántica
 
Un SVG estático es `role="img"` con `aria-label`. **En cuanto responde a hover o clic, esa semántica miente:** el lector de pantalla anuncia una imagen y el usuario de teclado no alcanza nada.
 
- Las entradas interactivas son elementos enfocables con nombre accesible propio y orden de tabulación correcto.
- El resaltado nunca se comunica sólo por color.
- El `alt` sigue siendo obligatorio como equivalente textual completo, se use o no la interacción.
- Los `aria-label` descriptivos que ya trae la entrada se conservan como base del `alt`; están bien escritos

---

# 8. Archivos de prompt

Viven en `prompts/`. Ejemplos: `prompts/home-hero.md`, `prompts/form-demo.md`.

**Encabezado:** versión · entrada de origen (ruta, formato y fecha) · **nivel(es) de §4 que aplican** · qué cambió desde la última generación.

**Cuerpo:**

1. Objetivo y a cuál de los tres perfiles le habla
2. Skills leídas
3. Clasificación de la entrada y valores extraídos (§4, §5)
4. Código existente inspeccionado
5. **Propuestas** pendientes de aprobación (§6)
6. Huecos y decisiones pendientes: qué falta, quién lo cierra
7. Archivos que cambian
8. Requisitos de implementación y de seguridad
9. **Criterios de aceptación** — verificables, escritos por adelantado
10. Checks a correr y pasos manuales de prueba

**Compuerta — lectura en frío.** Alguien sin contexto lee el prompt y no tiene una sola pregunta que hacer. Cada pregunta que tendría es un hueco.

---

# 9. Arquitectura y stack

**Stack:** Next.js · TypeScript · Tailwind · shadcn/ui · Zod · Vercel.

```
app/[locale]/         rutas por idioma. El root layout vive aquí (§14). Server Components por defecto
components/ui/        primitivas shadcn. No se editan salvo para aplicar tokens
components/sections/  secciones compuestas. Sin lógica de negocio
components/diagrams/  componentes portables (§7). Cada uno con su CSS. Sin dependencias del repo
lib/                  schemas Zod, utilidades, server-only donde aplique
content/<locale>/     copy y datos tipados, un directorio por idioma. El copy NO vive incrustado en JSX
actions/              Server Actions. Validan, ejecutan, devuelven resultado tipado
design/               entradas de diseño (.png / .svg / .html)
prompts/              prompts de implementación
proxy.ts              detección de idioma y redirección (§14). En Next 16 sustituye a middleware.ts
```

- `'use client'` sólo en la hoja del árbol que lo necesita. Nunca en un layout ni en una página completa.
- Ningún componente llama servicios externos desde el navegador.
- TypeScript estricto. Sin `any`. Funciones pequeñas, tipos explícitos.
- Evita refactors no relacionados, sobreingeniería y funcionalidades no pedidas.

---

# 10. Captación de leads

Es la métrica norte. Se implementa completa o no se implementa.

- **Zod**, mismo schema en cliente y servidor; el servidor es la autoridad.
- Envío por **Server Action**, no por route handler.
- **Anti-spam:** honeypot + tiempo mínimo de llenado + rate limit por IP. Sin CAPTCHA en v1.
- **Campos:** nombre, email corporativo, empresa, rol, tamaño de la fuerza de ventas. Nada más sin justificación escrita — el formulario largo mata la conversión.
- El error de servidor **nunca pierde lo que el usuario escribió**.
- Confirmación en `/gracias`, página propia, para que la conversión sea inequívoca.
- Aviso de privacidad junto al botón, no escondido en el footer.

**Regla de ~3 pasos.** Si una tarea supera tres pasos visibles, o pide un dato que el sitio ya tuvo, es defecto de UX, no decisión de producto.

> **Hueco abierto — destino del lead.** CRM, correo o base de datos: no está decidido. Decláralo en el prompt; **no elijas proveedor por tu cuenta**.

---

# 11. Medición y SEO

**Eventos** — tipados en `lib/analytics.ts`. Un evento sin tipo no existe.

| Evento | Se dispara |
| --- | --- |
| `hero_view` | El hero entra en viewport |
| `cta_demo_click` | Clic en CTA primario (con `location`) |
| `form_start` | Primer campo enfocado |
| `form_submit_success` | La Server Action devuelve éxito |
| `form_submit_error` | La Server Action devuelve error (con `reason`) |
| `resource_download` | Descarga del recurso |
| `scroll_depth` | 25 / 50 / 75 / 100 % |

**SEO.** Metadata API por ruta (title, description, canonical, OG, Twitter). `sitemap.ts` y `robots.ts`. Datos estructurados `Organization` y `SoftwareApplication`. Un solo `h1` por página.

**Presupuesto de rendimiento — se verifica, no se supone.** LCP < 2.5 s · CLS < 0.1 · INP < 200 ms en móvil con 4G simulado. JS de la home < 150 KB comprimido. Fuentes por `next/font` con subsetting. Imágenes por `next/image` con dimensiones explícitas: cero layout shift. Los SVG en línea cuentan como bundle: si un diagrama supera 8 KB, cárgalo diferido

---

# 12. Seguridad, entorno y checks

Sólo los valores `NEXT_PUBLIC_*` llegan al navegador; todo lo demás es server-only. La lista canónica vive en `.env.example` y se mantiene sincronizada con esta tabla.

| Variable | Propósito | Exposición |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL canónica para metadata y sitemap | navegador |
| `LEAD_SINK_*` | Credenciales del destino del lead (hueco abierto, §10) | server only |

Nunca expongas secretos a código de navegador. Nunca ejecutes lógica de negocio desde el navegador.

**Comandos, desde la raíz:**

- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint
- `npm run build` — obligatorio si tocaste rutas, config o módulos de servidor
- `npm run dev` / `npm run start`

Tras implementar corre **typecheck y lint como mínimo**. Reporta la salida exacta. **No afirmes que un check pasó sin haberlo corrido.**

---

# 13. Verificación visual

Como la entrada es contrato en los niveles A, B y D, la revisión no es opinión: es cotejo.

1. Levanta `npm run dev`.
2. Captura en **375 / 768 / 1440 px**.
3. Compara **valor por valor** contra la entrada, en los anchos que la entrada cubre: color, tipografía, espaciado, radio, jerarquía.
4. Para componentes de §7: recórrelos **sólo con teclado** y verifica que el contenido largo no desborde.
5. Corre `web-design-guidelines` sobre el código de la pantalla.
6. Recorre los criterios de aceptación del prompt uno por uno.

**Reporta en tres cubetas: cumple · no cumple · no verificable.** Un criterio que no pudiste verificar se reporta como no verificado, nunca como aprobado.
---

# 14. Git, versionado, i18n y despliegue

Decisiones tomadas fuera del código. Si no están aquí, la siguiente sesión las reinventa distinto — es la regla de cierre del §6 aplicada a este documento.

## Convención de commits

Conventional Commits: `tipo(ámbito): descripción`.

Tipos en uso: `feat`, `fix`, `docs`, `style`, `chore`, `refactor`.

Tres reglas que no se negocian:

1. **Imperativo y en minúscula.** «corrige», no «corregido» ni «Correcciones».
2. **Máximo ~50 caracteres en la primera línea, sin punto final.**
3. **El porqué va en el cuerpo**, después de una línea en blanco. El qué ya se ve en el diff; lo que no se ve es la razón.

## Versionado

`MAYOR.MENOR.PARCHE`, interpretado como severidad de cambio del sitio:

| Parte | Cuándo subirla | Ejemplo |
| --- | --- | --- |
| PARCHE | Correcciones que no cambian el contenido | Ajustar un espaciado, corregir metadata |
| MENOR | Contenido o secciones nuevas | Agregar un caso de éxito, una página |
| MAYOR | Rediseño o cambio estructural | Cambiar la identidad visual completa |

**`1.0.0` se reserva** para el día que el home esté en producción con el formulario de demo capturando leads. Antes de eso el sitio es andamio y vive en `0.x`.

El campo `version` de `package.json` se mantiene sincronizado, pero **la fuente de verdad son los tags anotados** (`git tag -a v0.2.0 -m "..."`): son los que permiten volver a un commit desplegado.

## Ramas

- Configuración y mantenimiento: directo a `main`.
- **Una rama por prompt**: `feat/home-hero`, `feat/form-demo`.

La razón no es ceremonia: cada rama genera un **preview deployment en Vercel con URL propia**, que es el entorno donde se hacen las capturas de 375/768/1440 del §13. Verificar en local no es lo mismo que verificar en el entorno real.

## i18n

Next 16 no tiene configuración de i18n para App Router. La llave `i18n` de `next.config` es de Pages Router y **falla en silencio** si se usa aquí. La implementación son tres piezas:

| Pieza | Rol |
| --- | --- |
| `app/[locale]/` | Segmento de ruta. El **root layout vive dentro**, requisito de `next/root-params` |
| `proxy.ts` | Detecta `Accept-Language` y redirige. **Sustituye a `middleware.ts`**, deprecado en Next 16 |
| `lib/i18n.ts` | Fuente única de `LOCALES`, `DEFAULT_LOCALE` y el mapa a `lang` |

**URL corta, `lang` con región.** La URL usa `/es` y `/en` para no amarrar el sitio a un país; el atributo `lang` del `<html>` sí declara `es-MX`, porque ahí es donde afecta a lectores de pantalla y formato.

**`LOCALES` refleja lo que existe, no lo planeado.** Agregar un locale a esa lista genera su ruta en el build. Para sumar inglés: crear `content/en/` con el copy traducido y **después** añadir `"en"`.

Leer el locale en Server Components se hace con `next/root-params`, no con prop drilling. No funciona en Client Components, Server Actions ni Route Handlers.

## Herramientas: cuándo entra cada una

Nada se instala antes de tener un consumidor real. Una dependencia sin uso en el `package.json` es deuda desde el primer commit.

| Herramienta | Entra cuando | Por qué no antes |
| --- | --- | --- |
| Zod | Se construye el formulario de demo (§10) | Sin schema que validar, es dependencia huérfana |
| Playwright | Existe el formulario | Automatiza el §13; sin pantallas no hay qué probar |
| Chrome DevTools MCP | El home está en pie | Mide LCP/CLS/INP del §11 contra algo real |
| `@next/bundle-analyzer` | Se acerca el límite de 150 KB | Es lo que hace verificable el presupuesto del §11 |

**Animación.** El default es **CSS más `tw-animate-css`**, ya instalado, que cuesta 0 KB adicionales y cubre entradas, fades y hover. Una librería de animación (`motion`, antes `framer-motion`) **no entra como dependencia general**: sólo dentro de un diagrama del §7 que la justifique, y bajo las cuatro condiciones de portabilidad de esa sección. La decisión se toma en el prompt del componente, con el peso medido.

## Despliegue

Vercel autodetecta Next.js: sin `vercel.json`, sin build command manual.

- `NEXT_PUBLIC_SITE_URL` se da de alta **en el dashboard de Vercel**, por entorno. El `.env.example` documenta que existe; no la provee.
- La versión de Node se fija con `engines: { node: "24.x" }`. Vercel sólo ofrece majors
  (24.x default, 22.x, 20.x) y **un rango abierto como `>=20.9.0` se auto-actualiza** al
  siguiente major: se pina el major, se deja que Vercel mueva minor y patch.
- **Repo público:** `.env.example` nunca recibe valores reales. Un secreto commiteado en repo público se indexa en minutos.
