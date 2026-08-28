# Prompt — Hallazgos de `web-design-guidelines` en la portada

| | |
| --- | --- |
| **Versión** | v1 |
| **Entrada de origen** | Ninguna. Auditoría de código, no mockup: `web-design-guidelines` sobre las seis pantallas terminadas |
| **Nivel §4 que aplica** | Ninguno. El contrato visual no se toca; si un color o un espaciado cambia, es defecto |
| **Qué cambió** | Primera versión |
| **Rama** | `feat/home-accesibilidad` |

---

## 1. Objetivo

La skill `web-design-guidelines` es obligatoria sobre toda pantalla terminada (AGENTS §2) y la salté en la entrega del home. Al correrla aparecieron 11 hallazgos. Este prompt los cierra.

Ninguno es visible en una captura, y por eso ninguno se iba a encontrar solo. Afectan a quien navega con teclado, a quien llega por un ancla, a quien tiene el teléfono en horizontal y a quien mira los números moverse.

No le habla a ninguno de los tres perfiles: si el trabajo sale bien, nadie lo nota. Su criterio de éxito es que la portada se vea exactamente igual.

## 2. Skills leídas

| Skill | Qué aportó |
| --- | --- |
| `web-design-guidelines` | La auditoría completa: los 11 hallazgos con su archivo y línea |
| `vercel-react-best-practices` | `rendering-hydration-no-flicker` es lo que decide H1: leer la URL después de hidratar provoca un salto visible, y eso tiene costo |

## 3. Los 11 hallazgos, verificados sobre el código actual

Reverificados tras el refactor de contenido, que tocó 15 archivos.

### Grupo A — una línea, sin decisión de por medio

| # | Archivo | Regla | Qué pasa hoy |
| --- | --- | --- | --- |
| A1 | `components/layout/site-header.tsx:65` | «Never `transition: all`» | Anima toda propiedad que cambie, incluida la sombra pesada del estado con scroll |
| A2 | `app/[locale]/page.tsx:201` | ídem | Tarjeta de funciones |
| A3 | `components/ui/in-view.tsx:108` | ídem | Dentro de `motion-safe`, pero sigue siendo `all` |
| A4 | `app/globals.css` | «`scroll-margin-top` en anclas» | El header pegajoso tapa el destino de todo salto por ancla |
| A5 | `app/[locale]/layout.tsx` | «`<meta name="theme-color">`» | No existe; la barra del navegador móvil no acompaña al fondo |
| A6 | `resultados.tsx:44`, `page.tsx:149` | «`tabular-nums` en columnas de números» | Los números animados cambian de ancho mientras cuentan |
| A7 | `app/[locale]/page.tsx:173` | «Imágenes con dimensiones» | `height: "auto"` en línea sobre los logos de partners anula la reserva de alto. Es la misma trampa que ya mordió con el logo de Locsa |

### Grupo B — cambian comportamiento

| # | Archivo | Regla | Qué pasa hoy |
| --- | --- | --- | --- |
| B1 | `components/sections/recursos.tsx:96` | «Gestos con alternativa de teclado» | En teléfono el carrusel se mueve sólo arrastrando: las tarjetas de artículo no tienen nada enfocable, así que con teclado no se llega a la segunda ni a la tercera |
| B2 | `components/layout/site-header.tsx:126` | «Estados de los controles» | El botón del menú declara `aria-expanded` pero no dice que abre un diálogo |
| B3 | `app/globals.css` | «`env(safe-area-inset-*)`» | El header y el gutter llegan al borde: en teléfono apaisado con muesca, el logo puede quedar debajo |
| B4 | `components/sections/roles.tsx:41` | «La URL refleja el estado» | El rol activo vive sólo en `useState`: no se puede enlazar «Roles, pestaña Finanzas» |

## 4. Código existente inspeccionado

- `app/globals.css` — `@theme inline` con los tokens; `html { overflow-x: clip }` ya está. Es donde entran A4 y B3.
- `components/layout/site-header.tsx` — sticky, cambia de fondo pasados 24px, altura 76px arriba y 68px encogido. Ese 68 es el que fija `scroll-padding-top`.
- `components/sections/roles.tsx` — la barra de pestañas se pega a 68px; `STICKY_TOP` ya lo declara. Un `scroll-padding-top` global tiene que convivir con ese sticky.
- `components/ui/in-view.tsx` — `Reveal` y `CountUp`, ambos con `useReducedMotion`.
- `components/sections/recursos.tsx` — la rejilla se vuelve carrusel con `scroll-snap` de CSS, sin librería. Ahí entra B1.

## 5. Propuestas — pendientes de aprobación

### P1 · `transition-all` → propiedades explícitas (A1, A2, A3)

Se listan las que de verdad cambian:

- header: `background-color`, `box-shadow`, `padding`
- tarjeta de funciones: `transform`, `box-shadow`, `border-color`
- `Reveal`: `opacity`, `transform`

No es cosmético. `transition: all` hace que el navegador vigile toda propiedad animable del elemento, y en el header eso incluye la sombra grande del estado con scroll — la propiedad más cara de las tres.

### P2 · `scroll-padding-top: 5rem` en `html` (A4)

Una línea en `globals.css`. Cubre los dos anclas que existen —`#contenido` del skip-link y `#producto` del CTA secundario— y las secciones que serán destino cuando existan más páginas.

5rem = 80px: los 68 del header encogido más 12 de aire. **Propuesta**, no medición del diseño: el mockup no cubre este caso.

### P3 · `<meta name="theme-color" content="#ffffff">` (A5)

El sitio no tiene modo oscuro, así que es un solo valor y no un par por esquema. Va en el layout.

### P4 · `tabular-nums` en los números que cuentan (A6)

En `CountUp` y en las tres estadísticas de experiencia. Hoy «98%» pasa por «11%», «47%», «83%» y cada dígito tiene ancho distinto: el bloque tiembla mientras cuenta. Con cifras tabulares el ancho queda fijo desde el primer frame.

### P5 · Quitar `height: "auto"` de los logos de partners (A7)

Se queda `width: "auto"`, que es lo que evita el aviso de proporción de `next/image`. Las clases `max-h-12 max-w-[170px] object-contain` ya limitan el alto.

### P6 · El carrusel se vuelve alcanzable con teclado (B1)

`tabIndex={0}`, `role="group"` y `aria-label` sobre el contenedor con scroll. Un contenedor con scroll y foco responde a las flechas de fábrica: no hace falta JavaScript ni `Carousel` de shadcn — que arrastraría `embla-carousel-react`, ~10 KB, para dar lo que el navegador ya hace.

Se agrega también un `focus-visible` visible en el contenedor: si se puede enfocar, se tiene que ver enfocado.

### P7 · `aria-haspopup="dialog"` en el botón del menú (B2)

Junto al `aria-expanded` que ya está. No se usa `aria-controls` porque el panel sólo existe en el DOM cuando está abierto — apuntar a un id inexistente es peor que no apuntar.

### P8 · Áreas seguras en el gutter y el header (B3)

`padding-inline` con `max()` entre el gutter actual y `env(safe-area-inset-*)`. En pantallas sin muesca, `env()` vale 0 y no cambia nada; en un teléfono apaisado, el contenido se despega de la cámara.

## 6. Huecos y decisiones pendientes

| # | Hueco | Quién lo cierra |
| --- | --- | --- |
| **H1** | **El rol activo en la URL (B4). Mi propuesta es no hacerlo en v1.** Las tres formas de lograrlo tienen costo: `useSearchParams` vuelve dinámica una página hoy estática; leer la URL tras hidratar hace que la pestaña salte de RevOps a la elegida a la vista del usuario (`rendering-hydration-no-flicker`); `nuqs` es una dependencia nueva para un solo consumidor. A cambio, hoy nadie puede enlazar a un rol porque la home es una sola página y los roles no son destino. La regla es genérica; aquí el beneficio es bajo y todo camino se paga. Revisarlo cuando exista `/soluciones` | Tú |
| H2 | El `scroll-padding-top` de 5rem es propuesta mía, no dato del diseño. Si prefieres otro valor, se cambia en una línea | Tú, o se acepta el propuesto |
| H3 | Los hallazgos de contenido y copy de la guía —voz activa, Title Case en botones, mensajes de error con el siguiente paso— **no entran aquí**: el copy es contrato del diseño (§6) y cambiarlo es decisión del diseñador, no defecto | Tú |

## 7. Archivos que cambian

- `app/globals.css` — P2, P8
- `app/[locale]/layout.tsx` — P3
- `app/[locale]/page.tsx` — P1 (tarjeta), P4 (estadísticas), P5 (logos)
- `components/layout/site-header.tsx` — P1, P7, P8
- `components/ui/in-view.tsx` — P1, P4
- `components/sections/resultados.tsx` — P4
- `components/sections/recursos.tsx` — P6

**Sin tocar:** `components/diagrams/*`, `content/*`, `lib/*`, `components/ui/` de shadcn (sus `transition-all` son de la librería; editarlos se pierde en el próximo `shadcn add --overwrite`).

## 8. Requisitos de implementación y seguridad

1. **Cero cambios visuales en reposo.** Lo que cambia es cómo se transiciona, no cómo se ve.
2. Toda transición sigue respetando `prefers-reduced-motion`.
3. Nada nuevo en el navegador: sin dependencias, sin variables de entorno, sin red.
4. Sin refactors de paso: lo que no esté en §7, no se toca.

## 9. Criterios de aceptación

| # | Criterio | Cómo se verifica |
| --- | --- | --- |
| C1 | Cero `transition-all` fuera de `components/ui/` | `grep -rn "transition-all" app components \| grep -v components/ui` sin resultados |
| C2 | Un salto a `#producto` deja el título por debajo del header, no tapado | Medición del `getBoundingClientRect().top` del destino tras el salto: > 68 |
| C3 | El `theme-color` existe y coincide con el fondo | Inspección del `<head>` |
| C4 | El bloque de estadísticas no cambia de ancho mientras cuenta | Medir el ancho del `<dt>` en tres momentos del conteo: idéntico |
| C5 | Los logos de partners no provocan desplazamiento de layout | CLS de la sección en 0 |
| C6 | El carrusel de recursos se recorre sólo con teclado | Tabular hasta él y mover con flechas: `scrollLeft` cambia |
| C7 | El contenedor del carrusel enfocado se ve enfocado | Captura del estado `:focus-visible` |
| C8 | El botón de menú anuncia que abre un diálogo | `aria-haspopup="dialog"` y `aria-expanded` correctos abierto y cerrado |
| C9 | En pantalla con muesca simulada, el logo no queda bajo la cámara | Captura a 844×390 con `env()` simulado |
| C10 | La portada se ve igual | Capturas a 375/768/1440 contra las de antes, comparadas píxel a píxel contra el piso de ruido de las animaciones |
| C11 | Movimiento reducido sigue en 0 animaciones | Medición con `prefers-reduced-motion` activo |
| C12 | `typecheck`, `lint` y `build` limpios | Salida pegada en la entrega |

## 10. Checks y prueba manual

```bash
npm run typecheck
npm run lint
npm run build
```

Manual, en `npm run dev`:

1. Clic en «Ver cómo funciona»: el título de la sección queda visible bajo el header, no debajo de él.
2. Tab desde el inicio hasta el carrusel de recursos en 375px; con las flechas se llega a la tercera tarjeta.
3. Abrir y cerrar el menú de teléfono con teclado; el foco vuelve al botón.
4. Ver contar las estadísticas: el bloque no se mueve.
5. Movimiento reducido activo: nada se anima, todo llega en su estado final.
