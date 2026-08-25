# Inncentives — Sitio web

Sitio publico de marketing de **Inncentives**, plataforma de gestion de
compensacion variable (ICM). No es la aplicacion de producto: no calcula
comisiones, no tiene cuentas de usuario y no consume datos de clientes.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind 4 · shadcn/ui · Vercel

## Requisitos

- Node.js >= 20.9.0

## Arranque

```bash
npm install
cp .env.example .env.local   # rellena los valores
npm run dev
```

Abre http://localhost:3000 — redirige a `/es` automaticamente.

## Comandos

| Comando | Que hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de produccion |
| `npm run start` | Sirve el build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

Tras cualquier cambio corre **`typecheck` y `lint` como minimo**.

## Estructura

```
app/[locale]/         rutas por idioma. Server Components por defecto
components/ui/        primitivas shadcn
components/sections/  secciones compuestas
components/diagrams/  componentes portables, sin dependencias del repo
content/es/           copy y datos tipados. El copy NO vive en JSX
lib/                  schemas, utilidades, constantes de i18n
actions/              Server Actions
design/               entradas de diseno (.png / .svg / .html)
prompts/              prompts de implementacion
proxy.ts              deteccion de idioma y redireccion
```

## Idiomas

`es` es el idioma por defecto y hoy el unico con contenido. La estructura de
rutas ya soporta idiomas adicionales: para agregar ingles, crea `content/en/`
y añade `"en"` a `LOCALES` en `lib/i18n.ts`.

## Como se trabaja aqui

El flujo completo — entradas de diseno, prompts, versionado y convencion de
commits — esta en [`AGENTS.md`](./AGENTS.md). Leelo antes de contribuir.
