"use client";

/**
 * Diagramas portables de la portada (AGENTS §7, nivel D).
 *
 * PORTABILIDAD — las cuatro reglas, y cómo se cumplen aquí:
 *
 *  1. Cero acoplamiento a los tokens del proyecto. Todo color entra como
 *     variable CSS con valor de respaldo (`var(--dg-brand, #2A3180)`), así que
 *     el componente se ve correcto en un repo que no tenga nuestros tokens.
 *     Para reteñirlo, el anfitrión define --dg-* en cualquier ancestro.
 *  2. Los keyframes viajan con el componente: `home-diagrams.css`, importado
 *     aquí. No hay una sola animación declarada en app/globals.css.
 *  3. Los límites de texto están en el tipo, no en un comentario. Con
 *     coordenadas fijas, un valor largo se sale del rect en silencio; por eso
 *     `RoleFlow` avisa en consola en desarrollo cuando un campo se pasa.
 *  4. Dependencias declaradas: sólo react. Sin librería de animación, sin
 *     utilidades del repo, sin imports con alias `@/`. Copiar este archivo y su
 *     CSS a otro proyecto es todo lo que hace falta.
 *
 * Los cuatro diagramas de rol del diseño comparten geometría exacta, así que
 * son UN componente con datos, no cuatro componentes.
 */

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";

import "./home-diagrams.css";

/* ------------------------------------------------------------------ paleta */

const brand = "var(--dg-brand, #2A3180)";
const accent = "var(--dg-accent, #F59B1B)";
const accentInk = "var(--dg-accent-ink, #8A5200)";
const ink = "var(--dg-ink, #1A1A1A)";
const muted = "var(--dg-muted, #6B6B6B)";
const surface = "var(--dg-surface, #FFFFFF)";
const warm = "var(--dg-surface-warm, #FAF8F5)";
const line = "var(--dg-line, rgba(42,49,128,.12))";
const lineSoft = "var(--dg-line-soft, rgba(42,49,128,.1))";
const font = "var(--dg-font, 'IBM Plex Sans', system-ui, sans-serif)";

/**
 * `prefers-reduced-motion` como suscripción. El componente es portable, así que
 * lleva su propia copia del hook en vez de importarla del proyecto.
 */
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
}

/* --------------------------------------------------------------- FitCanvas */

/**
 * Escala un lienzo de tamaño fijo al ancho disponible sin deformarlo.
 *
 * Se usa `transform: scale` y no `zoom`: zoom recalcula el layout y descuadra
 * las posiciones absolutas del lienzo.
 */
export function FitCanvas({
  width,
  height,
  children,
  className,
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const available = host.clientWidth;
      // clientWidth es 0 mientras el lienzo está oculto por media query:
      // conservar la escala anterior evita un colapso a 0 y su reflow.
      if (available > 0) setScale(Math.min(1, available / width));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ width: "100%", height: Math.round(height * scale), overflow: "hidden" }}
    >
      <div
        style={{
          width,
          height,
          transformOrigin: "top left",
          transform: `scale(${scale})`,
          fontFamily: font,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- RoleFlow (D) */

/**
 * Topes de texto. Van en el tipo y se verifican en desarrollo porque el
 * diagrama son coordenadas fijas: sin esto, un valor de 40 caracteres se sale
 * del rect y nadie se entera hasta que alguien lo ve en producción.
 */
const ROLE_LIMITS = {
  label: 14,
  value: 20,
  ruleTitle: 24,
  chip: 16,
  note: 34,
  outcome: 16,
  statLabel: 16,
  statValue: 20,
} as const;

export type RoleFlowData = {
  /** ≤ 24 caracteres */
  readonly tag: string;
  readonly title: string;
  readonly badge: string;
  /** Equivalente textual completo del diagrama. Obligatorio. */
  readonly alt: string;
  /** Exactamente 3. `label` ≤ 14, `value` ≤ 20 caracteres. */
  readonly inputs: readonly { readonly label: string; readonly value: string }[];
  /** ≤ 24 caracteres */
  readonly ruleTitle: string;
  /** Exactamente 3. `text` ≤ 16 caracteres. */
  readonly chips: readonly {
    readonly text: string;
    readonly highlight?: boolean;
  }[];
  /** ≤ 34 caracteres */
  readonly note: string;
  readonly icon: "calendar" | "check" | "clock" | "globe";
  /** Dos líneas de ≤ 16 caracteres cada una. */
  readonly outcome: readonly [string, string];
  /** Exactamente 2. `label` ≤ 16, `value` ≤ 20 caracteres. */
  readonly stats: readonly { readonly label: string; readonly value: string }[];
};

function warnIfOverflow(data: RoleFlowData) {
  if (process.env.NODE_ENV === "production") return;

  const over: string[] = [];
  const check = (field: string, text: string, limit: number) => {
    if (text.length > limit) {
      over.push(`${field}: ${text.length}/${limit} — "${text}"`);
    }
  };

  check("ruleTitle", data.ruleTitle, ROLE_LIMITS.ruleTitle);
  check("tag", data.tag, ROLE_LIMITS.ruleTitle);
  check("note", data.note, ROLE_LIMITS.note);
  data.inputs.forEach((input, i) => {
    check(`inputs[${i}].label`, input.label, ROLE_LIMITS.label);
    check(`inputs[${i}].value`, input.value, ROLE_LIMITS.value);
  });
  data.chips.forEach((chip, i) => check(`chips[${i}].text`, chip.text, ROLE_LIMITS.chip));
  data.outcome.forEach((l, i) => check(`outcome[${i}]`, l, ROLE_LIMITS.outcome));
  data.stats.forEach((stat, i) => {
    check(`stats[${i}].label`, stat.label, ROLE_LIMITS.statLabel);
    check(`stats[${i}].value`, stat.value, ROLE_LIMITS.statValue);
  });

  if (over.length > 0) {
    console.warn(
      `[RoleFlow] Texto más largo de lo que cabe en el diagrama; se va a salir del rect:\n  ${over.join("\n  ")}`,
    );
  }
}

const ROLE_ICONS: Record<RoleFlowData["icon"], ReactNode> = {
  calendar: (
    <>
      <rect x={613} y={181} width={34} height={31} rx={5} />
      <path d="M613 191 H647" />
      <path d="M621 176 V185" />
      <path d="M639 176 V185" />
    </>
  ),
  check: (
    <>
      <circle cx={630} cy={196} r={17} />
      <path d="M622 196 l6 6 l11 -12" />
    </>
  ),
  clock: (
    <>
      <circle cx={630} cy={196} r={17} />
      <path d="M630 185 V196 L638 201" />
    </>
  ),
  globe: (
    <>
      <circle cx={630} cy={196} r={17} />
      <ellipse cx={630} cy={196} rx={7.5} ry={17} />
      <path d="M613 196 H647" />
    </>
  ),
};

/** Ancho de chip calculado, no hardcodeado por variante: el texto cambia. */
const chipWidth = (text: string) => Math.round(text.length * 7.4 + 26);

export function RoleFlow({ data }: { data: RoleFlowData }) {
  warnIfOverflow(data);

  const connectors = [
    "M210 99 C240 99 234 150 262 150",
    "M210 181 C240 181 234 208 262 208",
    "M210 263 C240 263 234 266 262 266",
    "M548 196 H592",
  ];

  const chipRow2 = data.chips.slice(2);

  // Las posiciones se calculan antes del JSX: una variable reasignada durante
  // el render rompe con el compilador de React (y con StrictMode).
  const chipRow1 = data.chips.slice(0, 2).reduce<
    { chip: (typeof data.chips)[number]; x: number; width: number }[]
  >((placed, chip) => {
    const previous = placed.at(-1);
    const x = previous ? previous.x + previous.width + 10 : 284;
    placed.push({ chip, x, width: chipWidth(chip.text) });
    return placed;
  }, []);

  return (
    <svg
      className="dg"
      viewBox="0 0 696 508"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={data.alt}
      style={{ width: "100%", height: "100%", display: "block", fontFamily: font }}
    >
      {data.inputs.map((input, i) => {
        const y = 66 + i * 82;
        return (
          <g key={input.label + i}>
            <rect
              x={6}
              y={y}
              width={204}
              height={66}
              rx={13}
              fill={surface}
              stroke={line}
              strokeWidth={1.5}
            />
            <text
              x={26}
              y={y + 26}
              style={{ fontWeight: 600, fontSize: 10, letterSpacing: ".11em", fill: muted }}
            >
              {input.label}
            </text>
            <text x={26} y={y + 50} style={{ fontWeight: 600, fontSize: 16, fill: ink }}>
              {input.value}
            </text>
          </g>
        );
      })}

      <g fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.22))" strokeWidth={2} strokeLinecap="round">
        {connectors.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g
        fill="none"
        stroke={accent}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray="5 8"
        opacity={0.8}
      >
        {connectors.map((d, i) => (
          <path
            key={d}
            d={d}
            style={{ animation: `dg-flow-short 3.2s linear ${i * 0.5}s infinite` }}
          />
        ))}
      </g>

      <rect
        x={262}
        y={112}
        width={286}
        height={180}
        rx={16}
        fill={surface}
        stroke={line}
        strokeWidth={1.5}
      />
      <text x={284} y={142} style={{ fontWeight: 600, fontSize: 11, letterSpacing: ".13em", fill: brand }}>
        {data.ruleTitle}
      </text>

      {chipRow1.map(({ chip, x, width }) => {
        return (
          <g key={chip.text} style={chip.highlight ? { animation: "dg-glow 5.2s ease-in-out infinite" } : undefined}>
            <rect
              x={x}
              y={158}
              width={width}
              height={34}
              rx={10}
              fill={chip.highlight ? "var(--dg-accent-soft, rgba(245,155,27,.16))" : "var(--dg-brand-soft, rgba(42,49,128,.06))"}
              stroke={chip.highlight ? "var(--dg-accent-line, rgba(245,155,27,.4))" : lineSoft}
              strokeWidth={1.5}
            />
            <text
              x={x + width / 2}
              y={180}
              textAnchor="middle"
              style={{ fontWeight: 600, fontSize: 13, fill: chip.highlight ? accentInk : ink }}
            >
              {chip.text}
            </text>
          </g>
        );
      })}

      {chipRow2.map((chip) => {
        const width = chipWidth(chip.text);
        return (
          <g key={chip.text}>
            <rect
              x={284}
              y={202}
              width={width}
              height={34}
              rx={10}
              fill="var(--dg-brand-soft, rgba(42,49,128,.06))"
              stroke={lineSoft}
              strokeWidth={1.5}
            />
            <text x={284 + width / 2} y={224} textAnchor="middle" style={{ fontWeight: 600, fontSize: 13, fill: ink }}>
              {chip.text}
            </text>
          </g>
        );
      })}

      <text x={284} y={266} style={{ fontWeight: 400, fontSize: 12.5, fill: muted }}>
        {data.note}
      </text>

      <circle
        cx={630}
        cy={196}
        r={40}
        fill="none"
        stroke="var(--dg-accent-line, rgba(245,155,27,.4))"
        strokeWidth={1.5}
        style={{ animation: "dg-ring 3.8s ease-out infinite", transformBox: "fill-box", transformOrigin: "center" }}
      />
      <rect x={592} y={158} width={76} height={76} rx={20} fill={brand} />
      <g fill="none" stroke={surface} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {ROLE_ICONS[data.icon]}
      </g>
      <text x={630} y={262} textAnchor="middle" style={{ fontWeight: 600, fontSize: 13, fill: ink }}>
        {data.outcome[0]}
      </text>
      <text x={630} y={280} textAnchor="middle" style={{ fontWeight: 600, fontSize: 13, fill: ink }}>
        {data.outcome[1]}
      </text>

      <path d="M6 424 H690" stroke={line} strokeWidth={1.5} />
      {data.stats.map((stat, i) => {
        const isLast = i === data.stats.length - 1;
        return (
          <g key={stat.label}>
            <text
              x={isLast ? 690 : 6}
              y={456}
              textAnchor={isLast ? "end" : "start"}
              style={{ fontWeight: 600, fontSize: 10.5, letterSpacing: ".11em", fill: muted }}
            >
              {stat.label}
            </text>
            <text
              x={isLast ? 690 : 6}
              y={486}
              textAnchor={isLast ? "end" : "start"}
              style={{ fontWeight: 700, fontSize: 20, fill: ink }}
            >
              {stat.value}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------ ConceptFigure (D) */

export type ConceptScene = "plan" | "calculo" | "reporteo";

/**
 * Texto de las tres figuras. Entra por props y no vive aquí: el componente es
 * portable (§7) y el idioma lo decide quien lo usa. Sin valores por defecto a
 * propósito — un respaldo en español haría que un idioma incompleto se viera
 * correcto y hablara español a medias.
 *
 * Topes de caracteres, medidos contra el viewBox de 400×280: las etiquetas
 * cortas no pasan de 18, los pies de figura no pasan de 40.
 */
export type ConceptCopy = {
  readonly plan: { readonly alt: string; readonly top: string; readonly bottom: string };
  readonly calculo: {
    readonly alt: string;
    /** DATOS · REGLAS · RESULTADO, en ese orden de izquierda a derecha. */
    readonly steps: readonly [string, string, string];
    readonly footer: string;
  };
  readonly reporteo: {
    readonly alt: string;
    readonly top: string;
    /** Los cuatro destinos; el último se parte en dos líneas. */
    readonly targets: readonly [string, string, string, string, string];
    readonly footer: string;
  };
};

const labelStyle: CSSProperties = {
  fontWeight: 500, fontSize: 11,
  letterSpacing: ".1em",
  fill: ink,
};

export function ConceptFigure({ scene, copy }: { scene: ConceptScene; copy: ConceptCopy }) {
  return (
    <svg
      className="dg"
      viewBox="0 0 400 280"
      role="img"
      aria-label={copy[scene].alt}
      style={{
        width: "100%",
        height: "auto",
        maxWidth: 400,
        display: "block",
        overflow: "visible",
        fontFamily: font,
      }}
    >
      {scene === "plan" && (
        <>
          <text x={200} y={12} textAnchor="middle" style={labelStyle}>
            {copy.plan.top}
          </text>
          {[57, 135, 213, 291].map((x, i) => (
            <g
              key={x}
              style={{
                animation: `dg-drift 6s ease-in-out ${i * 0.7}s infinite`,
                transformBox: "fill-box",
                transformOrigin: "center",
              }}
            >
              <rect
                x={x}
                y={28}
                width={52}
                height={52}
                rx={15}
                fill={i === 2 ? "var(--dg-accent-soft, rgba(245,155,27,.14))" : "var(--dg-brand-soft, rgba(42,49,128,.07))"}
                stroke={i === 2 ? "var(--dg-accent-line, rgba(245,155,27,.5))" : "var(--dg-line-strong, rgba(42,49,128,.22))"}
                strokeWidth={1.5}
              />
            </g>
          ))}
          <g fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.2))" strokeWidth={1.5} strokeLinecap="round">
            <path d="M83 80 V100" />
            <path d="M161 80 V100" />
            <path d="M239 80 V100" />
            <path d="M317 80 V100" />
            <path d="M83 100 H317" />
            <path d="M200 100 V130" />
          </g>
          <path
            d="M194 124 L200 132 L206 124"
            fill="none"
            stroke="var(--dg-line-strong, rgba(42,49,128,.35))"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x={96} y={134} width={208} height={112} rx={20} fill={surface} stroke="var(--dg-line-strong, rgba(42,49,128,.26))" strokeWidth={1.5} />
          {[
            { y: 158, w: 156, fill: "var(--dg-brand-soft-2, rgba(42,49,128,.16))", d: 0 },
            { y: 186, w: 118, fill: "var(--dg-accent-bar, rgba(245,155,27,.6))", d: 0.9 },
            { y: 214, w: 88, fill: "var(--dg-brand-soft-2, rgba(42,49,128,.16))", d: 1.8 },
          ].map((bar) => (
            <rect
              key={bar.y}
              x={122}
              y={bar.y}
              width={bar.w}
              height={11}
              rx={5.5}
              fill={bar.fill}
              style={{ animation: `dg-glow 5.4s ease-in-out ${bar.d}s infinite` }}
            />
          ))}
          <text x={200} y={270} textAnchor="middle" style={labelStyle}>
            {copy.plan.bottom}
          </text>
        </>
      )}

      {scene === "calculo" && (
        <>
          <g fill="var(--dg-line-strong, rgba(42,49,128,.22))">
            {[84, 120, 156].map((cy, i) => (
              <circle
                key={cy}
                cx={48}
                cy={cy}
                r={8}
                style={{ animation: `dg-glow 4.8s ease-in-out ${i * 0.5}s infinite` }}
              />
            ))}
          </g>
          <g fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.22))" strokeWidth={1.5} strokeLinecap="round">
            <path d="M58 84 C88 84 92 120 116 120" />
            <path d="M58 120 H116" />
            <path d="M58 156 C88 156 92 120 116 120" />
          </g>
          <path
            d="M120 120 H150"
            fill="none"
            stroke="var(--dg-line-strong, rgba(42,49,128,.45))"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="4 9"
            style={{ animation: "dg-flow-short 2.4s linear infinite" }}
          />
          <circle
            cx={200}
            cy={120}
            r={45}
            fill="none"
            stroke="var(--dg-line-strong, rgba(42,49,128,.28))"
            strokeWidth={1.5}
            strokeDasharray="6 9"
            style={{ animation: "dg-spin 18s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}
          />
          <circle cx={200} cy={120} r={31} fill="var(--dg-brand-soft, rgba(42,49,128,.06))" />
          <rect
            x={188}
            y={108}
            width={24}
            height={24}
            rx={7}
            fill="none"
            stroke={accent}
            strokeWidth={2}
            style={{ animation: "dg-spin 12s linear infinite reverse", transformBox: "fill-box", transformOrigin: "center" }}
          />
          <path
            d="M250 120 H280"
            fill="none"
            stroke="var(--dg-accent-bar, rgba(245,155,27,.75))"
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="4 9"
            style={{ animation: "dg-flow-short 2.4s linear .6s infinite" }}
          />
          <rect x={294} y={92} width={56} height={56} rx={16} fill="var(--dg-accent-soft, rgba(245,155,27,.14))" stroke="var(--dg-accent-line, rgba(245,155,27,.5))" strokeWidth={1.5} />
          <path d="M310 120 L318 129 L334 111" fill="none" stroke={accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <g style={labelStyle} textAnchor="middle">
            <text x={48} y={196}>{copy.calculo.steps[0]}</text>
            <text x={200} y={196}>{copy.calculo.steps[1]}</text>
            <text x={322} y={196}>{copy.calculo.steps[2]}</text>
          </g>
          <g style={{ animation: "dg-spin 9s linear infinite", transformBox: "fill-box", transformOrigin: "center" }}>
            <circle cx={200} cy={234} r={14} fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.3))" strokeWidth={1.5} strokeDasharray="52 14" />
            <path d="M200 220 L206 226" fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.3))" strokeWidth={1.5} strokeLinecap="round" />
          </g>
          <text x={200} y={272} textAnchor="middle" style={{ fontWeight: 400, fontSize: 12, fill: muted }}>
            {copy.calculo.footer}
          </text>
        </>
      )}

      {scene === "reporteo" && (
        <>
          <text x={200} y={16} textAnchor="middle" style={labelStyle}>
            {copy.reporteo.top}
          </text>
          {[0, 1.8].map((delay) => (
            <circle
              key={delay}
              cx={200}
              cy={76}
              r={34}
              fill="none"
              stroke="var(--dg-accent-line, rgba(245,155,27,.35))"
              strokeWidth={1.5}
              style={{ animation: `dg-ring 3.6s ease-out ${delay}s infinite`, transformBox: "fill-box", transformOrigin: "center" }}
            />
          ))}
          <circle cx={200} cy={76} r={34} fill="var(--dg-brand-soft, rgba(42,49,128,.07))" stroke="var(--dg-line-strong, rgba(42,49,128,.26))" strokeWidth={1.5} />
          <circle cx={200} cy={76} r={11} fill={accent} opacity={0.85} />
          <g fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.4))" strokeWidth={2} strokeLinecap="round" strokeDasharray="4 9">
            {[
              "M200 110 C200 154 52 146 52 174",
              "M200 110 C200 154 148 146 148 174",
              "M200 110 C200 154 252 146 252 174",
              "M200 110 C200 154 348 146 348 174",
            ].map((d, i) => (
              <path key={d} d={d} style={{ animation: `dg-flow-short 3s linear ${i * 0.5}s infinite` }} />
            ))}
          </g>
          <circle cx={52} cy={196} r={19} fill="var(--dg-brand-soft-2, rgba(42,49,128,.1))" stroke="var(--dg-line-strong, rgba(42,49,128,.24))" strokeWidth={1.5} style={{ animation: "dg-glow 5s ease-in-out infinite" }} />
          <rect x={129} y={177} width={38} height={38} rx={11} fill="var(--dg-accent-soft, rgba(245,155,27,.14))" stroke="var(--dg-accent-line, rgba(245,155,27,.5))" strokeWidth={1.5} style={{ animation: "dg-glow 5s ease-in-out .6s infinite" }} />
          <path d="M252 175 L269 186 L269 206 L252 217 L235 206 L235 186 Z" fill="var(--dg-brand-soft-2, rgba(42,49,128,.1))" stroke="var(--dg-line-strong, rgba(42,49,128,.24))" strokeWidth={1.5} strokeLinejoin="round" style={{ animation: "dg-glow 5s ease-in-out 1.2s infinite" }} />
          <rect x={332} y={180} width={32} height={32} rx={7} fill="var(--dg-brand-soft-2, rgba(42,49,128,.1))" stroke="var(--dg-line-strong, rgba(42,49,128,.24))" strokeWidth={1.5} transform="rotate(45 348 196)" style={{ animation: "dg-glow 5s ease-in-out 1.8s infinite" }} />
          <g style={{ fontWeight: 400, fontSize: 11, fill: ink }} textAnchor="middle">
            <text x={52} y={243}>{copy.reporteo.targets[0]}</text>
            <text x={148} y={243}>{copy.reporteo.targets[1]}</text>
            <text x={252} y={243}>{copy.reporteo.targets[2]}</text>
            <text x={348} y={243}>{copy.reporteo.targets[3]}</text>
            <text x={348} y={257}>{copy.reporteo.targets[4]}</text>
          </g>
          <text x={200} y={276} textAnchor="middle" style={{ fontWeight: 400, fontSize: 12, fill: ink }}>
            {copy.reporteo.footer}
          </text>
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------- HeroJourney (D) */

export type JourneyStep = {
  readonly label: string;
  readonly title: string;
  readonly body: string;
};

type Phase = "intro" | "tell" | "show";

const INTRO_MS = 1000;
const TELL_MS = 10000;
const SHOW_MS = 5000;

/**
 * Geometría de las tarjetas de dato: cuatro posiciones fijas por escena,
 * idénticas en las cuatro. No es idioma, así que se queda dentro del
 * componente; lo que entra por props es únicamente el texto.
 */
type ChipSlot = { pos: CSSProperties; delay: number };

const CHIP_SLOTS: readonly [ChipSlot, ChipSlot, ChipSlot, ChipSlot] = [
  { pos: { left: 56, top: 112, width: 216 }, delay: 0.15 },
  { pos: { left: 96, top: 372, width: 200 }, delay: 0.45 },
  { pos: { right: 56, top: 140, width: 212 }, delay: 0.3 },
  { pos: { right: 96, top: 396, width: 206 }, delay: 0.6 },
];

/**
 * Las barras de avance sí cambian por escena —son parte de lo que narra el
 * diagrama— así que van por escena y por ranura, aparte del texto.
 */
const CHIP_BARS: readonly (readonly [number, number, number, number])[] = [
  [0.58, 0.82, 0.34, 0.18],
  [0.92, 0.7, 1, 0.66],
  [1, 0.75, 1, 1],
  [0.9, 0.98, 1, 0.85],
];

/** Marca de aviso por escena y ranura: dos tarjetas de cada escena la llevan. */
const CHIP_WARNS: readonly (readonly [boolean, boolean, boolean, boolean])[] = [
  [false, false, true, true],
  [false, true, false, false],
  [false, false, false, true],
  [false, false, false, true],
];

type SceneChipData = {
  pos: CSSProperties;
  tag: string;
  label: string;
  value: string;
  bar: number;
  delay: number;
  warn?: boolean;
};

/**
 * Texto del recorrido narrado. Entra por props: el componente es portable
 * (§7) y no puede tener un idioma dentro.
 *
 * Topes medidos contra el lienzo de 1440×620 y contra la composición apilada
 * de 375: `tag` no pasa de 12 caracteres, `label` de 22, `value` de 14. Por
 * encima de eso el texto se sale de su tarjeta sin aviso del compilador, así
 * que el componente lo revisa en desarrollo.
 */
export type JourneyChip = {
  readonly tag: string;
  readonly label: string;
  readonly value: string;
};

export type JourneyRow = readonly [label: string, value: string];

export type JourneyCopy = {
  /** Cuatro tarjetas por escena, en el mismo orden que `steps`. */
  readonly chips: readonly (readonly [JourneyChip, JourneyChip, JourneyChip, JourneyChip])[];
  /** Las tres tarjetas de origen del escenario final. */
  readonly sources: { readonly tag: string; readonly rows: readonly JourneyRow[] };
  readonly rules: { readonly tag: string; readonly rows: readonly JourneyRow[] };
  readonly period: { readonly tag: string; readonly rows: readonly JourneyRow[] };
  readonly engine: {
    readonly title: string;
    readonly value: string;
    readonly label: string;
    /** Sólo en la composición apilada, donde no cabe `label`. */
    readonly labelStacked: string;
    readonly formula: string;
  };
  readonly result: {
    readonly title: string;
    readonly live: string;
    readonly liveStacked: string;
    readonly eyebrow: string;
    readonly symbol: string;
    /** La parte fija del importe; los dos últimos dígitos giran. */
    readonly amountPrefix: string;
    /** El importe completo, para la composición apilada, que no anima. */
    readonly amountStacked: string;
    readonly currency: string;
    readonly note: readonly [before: string, strong: string, after: string];
    readonly approved: string;
    readonly why: string;
  };
  /** Las tres personas del listado. El chip sale de `warn`, no se repite. */
  readonly people: readonly {
    readonly initials: string;
    readonly name: string;
    readonly amount: string;
    readonly warn?: boolean;
  }[];
  readonly stacked: {
    readonly sourcesTitle: string;
    readonly chips: readonly { readonly text: string; readonly warn: boolean }[];
  };
  readonly controls: {
    readonly intro: string;
    readonly done: string;
    readonly prev: string;
    readonly next: string;
    readonly play: string;
    readonly pause: string;
    readonly restart: string;
    /**
     * Patrón del nombre accesible de cada punto: «Escena 2 de 4: …».
     *
     * Es una plantilla con marcadores y no una función porque el componente es
     * cliente: una función no cruza la frontera Server/Client. Y es una
     * plantilla completa, no tres fragmentos concatenados, porque el orden de
     * las palabras cambia de un idioma a otro.
     *
     * Marcadores: {n}, {total}, {title}.
     */
    readonly scene: string;
  };
};

/** Topes de texto de las tarjetas, verificados en desarrollo. */
const CHIP_LIMITS = { tag: 12, label: 22, value: 14 } as const;

function warnIfChipOverflow(chip: JourneyChip, scene: number, index: number) {
  if (process.env.NODE_ENV === "production") return;
  for (const field of ["tag", "label", "value"] as const) {
    const text = chip[field];
    if (text.length > CHIP_LIMITS[field]) {
      console.warn(
        `[HeroJourney] chips[${scene}][${index}].${field}: ${text.length}/${CHIP_LIMITS[field]} — "${text}". Se sale de la tarjeta.`,
      );
    }
  }
}

function sceneChips(copy: JourneyCopy, scene: number): readonly SceneChipData[] {
  const chips = copy.chips[scene];
  if (!chips) return [];
  return chips.map((chip, i) => {
    warnIfChipOverflow(chip, scene, i);
    return {
      ...CHIP_SLOTS[i],
      ...chip,
      bar: CHIP_BARS[scene]?.[i] ?? 0.5,
      warn: CHIP_WARNS[scene]?.[i] ?? false,
    };
  });
}

function SceneChip({
  chip,
  index,
}: {
  chip: SceneChipData;
  index: number;
}) {
  const tone = chip.warn ? accent : brand;
  return (
    <div
      style={{
        position: "absolute",
        ...chip.pos,
        animation: `dg-drift ${7 + index * 0.8}s ease-in-out ${index * 0.4}s infinite`,
      }}
    >
      <div
        style={{
          animation: `dg-chip-in .95s cubic-bezier(.16,1,.3,1) ${chip.delay}s both`,
          borderRadius: 14,
          background: "var(--dg-surface-veil, rgba(255,255,255,.94))",
          border: `1px solid ${line}`,
          boxShadow: "0 22px 44px -28px var(--dg-shadow, rgba(42,49,128,.6))",
          padding: "13px 15px 14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 9 }}>
          <span style={{ width: 6, height: 6, borderRadius: 2, background: tone }} />
          <span style={{ fontWeight: 600, fontSize: 9, lineHeight: 1, letterSpacing: ".16em", color: tone }}>
            {chip.tag}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, whiteSpace: "nowrap" }}>
          <span style={{ fontWeight: 400, fontSize: 11, lineHeight: 1.3, color: ink }}>{chip.label}</span>
          <span style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.2, color: chip.warn ? accentInk : ink }}>
            {chip.value}
          </span>
        </div>
        <div style={{ marginTop: 10, height: 4, borderRadius: 99, background: "var(--dg-brand-soft, rgba(42,49,128,.09))", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.round(chip.bar * 100)}%`,
              borderRadius: 99,
              background: tone,
              transformOrigin: "left center",
              animation: `dg-chip-bar 1.1s cubic-bezier(.16,1,.3,1) ${chip.delay + 0.25}s both`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

const ctrlButton: CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: "50%",
  border: 0,
  background: "transparent",
  color: brand,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export function HeroJourney({
  steps,
  caption,
  copy,
}: {
  steps: readonly JourneyStep[];
  caption: string;
  copy: JourneyCopy;
}) {
  const liveId = useId();
  const [step, setStep] = useState(1);
  const [phase, setPhase] = useState<Phase>("intro");
  const [playing, setPlaying] = useState(true);
  const [doneState, setDone] = useState(false);
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  /*
   * Con movimiento reducido el recorrido no se reproduce solo: se entrega el
   * diagrama completo desde el primer frame. Se deriva del hook en vez de
   * asignarse en un efecto, así que no hay un instante en que la animación
   * arranque antes de que la preferencia se lea.
   */
  const reduced = useReducedMotion();
  const done = doneState || reduced;

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || done || reduced || !visible) return;

    const delay = phase === "intro" ? INTRO_MS : phase === "tell" ? TELL_MS : SHOW_MS;
    const timer = window.setTimeout(() => {
      if (phase === "intro") {
        setStep(1);
        setPhase("tell");
      } else if (phase === "tell") {
        setPhase("show");
      } else if (step >= steps.length) {
        setDone(true);
        setPlaying(false);
      } else {
        setStep(step + 1);
        setPhase("tell");
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, step, playing, done, reduced, visible, steps.length]);

  const goTo = useCallback((nextStep: number, nextPhase: Phase) => {
    setStep(nextStep);
    setPhase(nextPhase);
    setDone(false);
  }, []);

  const telling = phase === "tell" && !done;
  const current = steps[Math.min(step, steps.length) - 1];

  /**
   * Un grupo del diagrama está revelado cuando su escena ya pasó. Durante la
   * narración el diagrama se atenúa para que el texto tenga el escenario.
   */
  const group = (k: number, absolute: boolean): CSSProperties => {
    const base: CSSProperties = {
      ...(absolute ? { position: "absolute", inset: 0 } : null),
      transition: "opacity .75s ease, transform .75s cubic-bezier(.2,.7,.3,1), filter .6s ease",
    };
    if (done || phase === "intro") return base;
    const revealed = step > k || (step === k && phase === "show");
    if (!revealed) {
      return { ...base, opacity: 0, transform: "translateY(16px) scale(.985)", pointerEvents: "none" };
    }
    if (phase === "tell") return { ...base, opacity: 0.16, filter: "blur(2px)" };
    return base;
  };

  const dot = (k: number): CSSProperties => {
    const intro = phase === "intro";
    const active = step === k && !done && !intro;
    const passed = done || intro || step > k;
    return {
      position: "relative",
      display: "block",
      width: active ? 26 : 14,
      height: 4,
      borderRadius: 99,
      background: active ? accent : passed ? "var(--dg-brand-mid, rgba(42,49,128,.42))" : "var(--dg-brand-soft, rgba(42,49,128,.14))",
      transition: "all .45s cubic-bezier(.16,1,.3,1)",
    };
  };

  const onPrev = () => {
    if (phase === "intro") return;
    if (done) return goTo(steps.length, "tell");
    if (phase === "show") return goTo(step, "tell");
    if (step === 1) return goTo(1, "intro");
    goTo(step - 1, "tell");
  };

  const onNext = () => {
    if (done) return;
    if (phase === "intro") return goTo(1, "tell");
    if (phase === "tell") return goTo(step, "show");
    if (step >= steps.length) {
      setDone(true);
      setPlaying(false);
      return;
    }
    goTo(step + 1, "tell");
  };

  const onToggle = () => {
    if (done) {
      setStep(1);
      setPhase("intro");
      setDone(false);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  };

  return (
    <div ref={rootRef} className="dg">
      {/* Escritorio: el lienzo de 1440×620 escalado al ancho disponible. */}
      <FitCanvas width={1440} height={620} className="dg-lg">
        <div style={{ position: "relative", width: 1440, height: 620, overflow: "hidden", background: surface }}>
          <div style={group(1, true)}>
            <svg viewBox="0 0 1440 620" style={{ position: "absolute", inset: 0, width: 1440, height: 620, overflow: "visible" }}>
              {[
                "M244 182 C 330 194, 384 222, 494 248",
                "M212 352 C 300 354, 388 268, 494 264",
                "M256 516 C 350 506, 392 322, 494 282",
              ].map((d, i) => (
                <g key={d}>
                  <path d={d} fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.16))" strokeWidth={1.5} />
                  <path
                    d={d}
                    fill="none"
                    stroke={accent}
                    strokeWidth={1.75}
                    strokeDasharray="16 204"
                    style={{ animation: `dg-flow-dash 3.4s linear ${i * 0.9}s infinite` }}
                  />
                </g>
              ))}
            </svg>

            <div style={{ position: "absolute", left: 56, top: 84 }}>
              <div style={{ fontWeight: 700, fontSize: 20, lineHeight: 1, letterSpacing: ".24em", color: brand }}>
                {steps[0]?.label}
              </div>
            </div>

            {[
              { left: 56, top: 132, width: 200, dur: 7, delay: 0, tone: accent, bar: false, ...copy.sources },
              { left: 26, top: 308, width: 182, dur: 8.5, delay: 0.6, tone: "var(--dg-accent-mid, rgba(245,155,27,.55))", bar: false, ...copy.rules },
              { left: 56, top: 480, width: 196, dur: 6.4, delay: 1.2, tone: "var(--dg-accent-soft-2, rgba(245,155,27,.3))", bar: true, ...copy.period },
            ].map((card) => (
              <div
                key={card.tag}
                style={{
                  position: "absolute",
                  left: card.left,
                  top: card.top,
                  width: card.width,
                  animation: `dg-drift ${card.dur}s ease-in-out ${card.delay}s infinite`,
                }}
              >
                <div style={{ borderRadius: 13, background: surface, border: `1px solid ${line}`, padding: "11px 13px 12px", boxShadow: "0 12px 26px -18px var(--dg-shadow, rgba(42,49,128,.4))" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 2, background: card.tone }} />
                    <span style={{ fontWeight: 500, fontSize: 9, lineHeight: 1, letterSpacing: ".16em", color: brand }}>{card.tag}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {card.rows.map(([name, value]) => (
                      <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontWeight: 400, fontSize: 10.5, lineHeight: 1.35, color: ink, whiteSpace: "nowrap" }}>
                        <span>{name}</span>
                        <span style={{ fontWeight: 500 }}>{value}</span>
                      </div>
                    ))}
                    {card.bar ? (
                      <div style={{ height: 3, borderRadius: 99, background: "var(--dg-brand-soft, rgba(42,49,128,.13))", overflow: "hidden" }}>
                        <div style={{ width: "71%", height: "100%", background: "var(--dg-accent-bar, rgba(245,155,27,.75))" }} />
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              left: 494,
              top: 56,
              width: 890,
              height: 420,
              background: surface,
              overflow: "hidden",
              display: "grid",
              gridTemplateColumns: "296px 1px 1fr",
              ...group(2, false),
            }}
          >
            <div style={{ position: "relative", padding: "28px 26px", display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden", background: warm }}>
              <div style={{ position: "absolute", inset: 0, height: 180, background: "linear-gradient(180deg,transparent,var(--dg-accent-soft, rgba(245,155,27,.18)),transparent)", animation: "dg-sweep 4.6s cubic-bezier(.4,0,.6,1) infinite" }} />
              <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 5 }}>
                <div style={{ fontWeight: 700, fontSize: 20, lineHeight: 1, letterSpacing: ".24em", color: brand }}>{steps[1]?.label}</div>
                <div style={{ fontWeight: 400, fontSize: 12, lineHeight: 1.4, color: ink, maxWidth: 180 }}>{copy.engine.title}</div>
              </div>
              <div style={{ position: "relative", alignSelf: "center", width: 150, height: 150, borderRadius: "50%", border: `1px solid ${line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", inset: -1, borderRadius: "50%", border: "1.5px solid transparent", borderTopColor: accent, borderRightColor: "var(--dg-accent-mid, rgba(245,155,27,.35))", animation: "dg-tick 4.6s linear infinite" }} />
                <div style={{ position: "absolute", inset: 18, borderRadius: "50%", border: `1px dashed ${line}`, animation: "dg-counter-spin 30s linear infinite" }} />
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 24, lineHeight: 1, color: brand, letterSpacing: "-.02em" }}>{copy.engine.value}</span>
                  <span style={{ fontWeight: 500, fontSize: 8, lineHeight: 1, letterSpacing: ".14em", color: brand, whiteSpace: "nowrap" }}>{copy.engine.label}</span>
                </div>
              </div>
              <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 7 }}>
                <div style={{ fontWeight: 700, fontSize: 10, lineHeight: 1.5, color: ink, whiteSpace: "nowrap" }}>{copy.engine.formula}</div>
                <div style={{ display: "flex", gap: 5 }}>
                  <div style={{ flex: 1, height: 3, borderRadius: 99, background: accent, transformOrigin: "left", animation: "dg-bar-grow 3.6s ease-in-out infinite" }} />
                  <div style={{ flex: 1, height: 3, borderRadius: 99, background: "var(--dg-brand-soft, rgba(42,49,128,.16))" }} />
                  <div style={{ flex: 1, height: 3, borderRadius: 99, background: "var(--dg-brand-soft, rgba(42,49,128,.16))" }} />
                </div>
              </div>
            </div>

            <div style={{ background: "linear-gradient(180deg,transparent,var(--dg-line-strong, rgba(42,49,128,.14)),transparent)" }} />

            <div style={{ padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between", ...group(3, false) }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <div style={{ fontWeight: 700, fontSize: 20, lineHeight: 1, letterSpacing: ".24em", color: brand }}>{steps[2]?.label}</div>
                  <div style={{ fontWeight: 400, fontSize: 12, lineHeight: 1.4, color: ink }}>{copy.result.title}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 12px", borderRadius: 999, background: "var(--dg-accent-soft, rgba(245,155,27,.1))", border: "1px solid var(--dg-accent-line, rgba(245,155,27,.26))", whiteSpace: "nowrap" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: accent, animation: "dg-shimmer 1.8s ease-in-out infinite" }} />
                  <span style={{ fontWeight: 600, fontSize: 10, lineHeight: 1, letterSpacing: ".08em", color: accentInk }}>{copy.result.live}</span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                <span style={{ fontWeight: 500, fontSize: 9, lineHeight: 1, letterSpacing: ".18em", color: brand }}>{copy.result.eyebrow}</span>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 3, height: 52, color: ink }}>
                  <span style={{ fontWeight: 500, fontSize: 26, lineHeight: "52px", color: muted, height: 52 }}>{copy.result.symbol}</span>
                  <span style={{ fontWeight: 700, fontSize: 52, lineHeight: "52px", letterSpacing: "-.045em", height: 52 }}>{copy.result.amountPrefix}</span>
                  {[
                    { digits: ["2", "3", "4", "5", "6"], anim: "dg-roll 7s cubic-bezier(.7,0,.3,1) infinite" },
                    { digits: ["0", "2", "4", "6", "8"], anim: "dg-roll 1.4s steps(1,end) infinite" },
                  ].map((reel, i) => (
                    <span key={i} style={{ height: 52, overflow: "hidden", display: "block", flex: "none" }}>
                      <span style={{ display: "flex", flexDirection: "column", animation: reel.anim }}>
                        {reel.digits.map((d) => (
                          <span key={d} style={{ fontWeight: 700, fontSize: 52, lineHeight: "52px", letterSpacing: "-.045em" }}>{d}</span>
                        ))}
                      </span>
                    </span>
                  ))}
                  <span style={{ fontWeight: 500, fontSize: 12, lineHeight: "52px", letterSpacing: ".12em", color: muted, height: 52, paddingLeft: 6 }}>{copy.result.currency}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <div style={{ flex: "0 0 150px", height: 5, borderRadius: 99, background: "var(--dg-brand-soft, rgba(42,49,128,.13))", overflow: "hidden" }}>
                    <div style={{ height: "100%", borderRadius: 99, background: accent, transformOrigin: "left", animation: "dg-bar-grow 6s ease-in-out infinite" }} />
                  </div>
                  <span style={{ fontWeight: 400, fontSize: 11, lineHeight: 1.35, color: muted, whiteSpace: "nowrap" }}>
                    {copy.result.note[0]}
                    <b style={{ color: ink, fontWeight: 600, padding: "0 3px" }}>{copy.result.note[1]}</b>
                    {copy.result.note[2]}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", borderTop: `1px solid ${lineSoft}` }}>
                {copy.people.map((row, i) => (
                  <div
                    key={row.initials}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto auto",
                      alignItems: "center",
                      gap: 12,
                      padding: "9px 0",
                      borderBottom: i === copy.people.length - 1 ? undefined : `1px solid ${lineSoft}`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <span style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--dg-brand-soft, rgba(42,49,128,.08))", border: "1px solid var(--dg-line-strong, rgba(42,49,128,.2))", color: brand, fontWeight: 600, fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {row.initials}
                      </span>
                      <span style={{ fontWeight: 500, fontSize: 12.5, lineHeight: 1.2, color: ink }}>{row.name}</span>
                    </div>
                    <span style={{ fontWeight: 500, fontSize: 12.5, lineHeight: 1, color: ink }}>{row.amount}</span>
                    <span
                      style={{
                        fontWeight: 600, fontSize: 10.5, lineHeight: 1,
                        color: row.warn ? accentInk : muted,
                        background: row.warn ? "var(--dg-accent-soft, rgba(245,155,27,.12))" : warm,
                        border: `1px solid ${row.warn ? "var(--dg-accent-line, rgba(245,155,27,.3))" : line}`,
                        borderRadius: 999,
                        padding: "5px 10px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.warn ? copy.result.why : copy.result.approved}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ position: "absolute", left: 56, bottom: 32, fontWeight: 400, fontSize: 12, lineHeight: 1.45, color: ink, maxWidth: 1184, ...group(4, false) }}>
            {caption}
          </div>

          {/* Velo: apaga el diagrama mientras el texto tiene el escenario. */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(75% 65% at 50% 50%, var(--dg-veil, rgba(255,255,255,.97)), var(--dg-veil-2, rgba(255,255,255,.82)))",
              backdropFilter: telling ? "blur(3px)" : "blur(0px)",
              transition: "opacity .7s cubic-bezier(.16,1,.3,1), backdrop-filter .7s ease",
              opacity: telling ? 1 : 0,
              pointerEvents: "none",
              zIndex: 20,
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 30,
              transition: "opacity .5s ease, transform .8s cubic-bezier(.16,1,.3,1), filter .5s ease",
              opacity: telling ? 1 : 0,
              transform: `scale(${telling ? 1 : 1.06})`,
              filter: telling ? "blur(0px)" : "blur(8px)",
              pointerEvents: "none",
            }}
          >
            {telling && (
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                {/* Retícula de puntos, atenuada en el centro para no competir
                    con el texto. */}
                <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(var(--dg-dot, rgba(42,49,128,.10)) 1px, transparent 1px)", backgroundSize: "26px 26px", maskImage: "radial-gradient(66% 56% at 50% 50%, transparent 40%, #000 100%)", WebkitMaskImage: "radial-gradient(66% 56% at 50% 50%, transparent 40%, #000 100%)", opacity: 0.6 }} />

                {/* Las dos manchas de color que dan profundidad a la escena. */}
                <div
                  style={{
                    position: "absolute",
                    left: -100,
                    top: -80,
                    width: 430,
                    height: 430,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, var(--dg-accent-glow, rgba(245,155,27,.2)), transparent 68%)",
                    animation: "dg-drift 11s ease-in-out infinite",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    right: -120,
                    bottom: -100,
                    width: 470,
                    height: 470,
                    borderRadius: "50%",
                    background: "radial-gradient(circle, var(--dg-brand-glow, rgba(42,49,128,.16)), transparent 68%)",
                    animation: "dg-drift 13s ease-in-out 1.4s infinite",
                  }}
                />

                {/* Las dos líneas de flujo que cruzan la escena por detrás del
                    texto: son lo que hace que la pausa narrada siga sintiéndose
                    parte del diagrama y no una diapositiva aparte. */}
                <svg viewBox="0 0 1440 620" width={1440} height={620} style={{ position: "absolute", inset: 0, display: "block" }}>
                  {[
                    { d: "M250 196 C 520 96, 920 96, 1190 196", delay: 0 },
                    { d: "M250 436 C 520 536, 920 536, 1190 436", delay: 1.2 },
                  ].map((curve) => (
                    <g key={curve.d}>
                      <path d={curve.d} fill="none" stroke="var(--dg-line-strong, rgba(42,49,128,.14))" strokeWidth={1.5} />
                      <path
                        d={curve.d}
                        fill="none"
                        stroke={accent}
                        strokeWidth={1.75}
                        strokeDasharray="16 204"
                        style={{ animation: `dg-flow-dash 3.4s linear ${curve.delay}s infinite` }}
                      />
                    </g>
                  ))}
                </svg>

                {sceneChips(copy, Math.min(step, steps.length) - 1).map((chip, i) => (
                  <SceneChip key={chip.tag} chip={chip} index={i} />
                ))}
              </div>
            )}
            <div
              id={liveId}
              aria-live="polite"
              aria-atomic="true"
              style={{ position: "relative", zIndex: 2, maxWidth: 900, padding: "0 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, textAlign: "center", boxSizing: "border-box" }}
            >
              <div
                style={{
                  font: "700 64px/1.08 var(--dg-font-heading, 'Space Grotesk', 'IBM Plex Sans', system-ui, sans-serif)",
                  letterSpacing: "-.03em",
                  color: ink,
                  textWrap: "balance",
                  animation: telling ? "dg-title-in 1.15s cubic-bezier(.16,1,.3,1) both" : undefined,
                }}
              >
                {telling ? current.title : ""}
              </div>
              <div
                style={{
                  fontWeight: 400, fontSize: 24, lineHeight: 1.55,
                  color: ink,
                  maxWidth: 760,
                  textWrap: "pretty",
                  animation: telling ? "dg-body-in 1.6s cubic-bezier(.16,1,.3,1) both" : undefined,
                }}
              >
                {telling ? current.body : ""}
              </div>
            </div>
          </div>

          <div
            style={{ position: "absolute", right: 44, bottom: 32, display: "flex", alignItems: "center", gap: 18, padding: "8px 10px 8px 20px", borderRadius: 999, background: "var(--dg-surface-veil, rgba(255,255,255,.9))", border: `1px solid ${lineSoft}`, boxShadow: "0 18px 40px -22px var(--dg-shadow, rgba(42,49,128,.5))", backdropFilter: "blur(10px)", zIndex: 40 }}
            // El autoplay se detiene en cuanto el foco entra en los controles y
            // no se reanuda solo: si no, el temporizador pelea contra el
            // usuario de teclado mientras intenta leer.
            onFocusCapture={() => setPlaying(false)}
          >
            <span style={{ fontWeight: 600, fontSize: 10, lineHeight: 1, letterSpacing: ".18em", color: brand, whiteSpace: "nowrap" }}>
              {phase === "intro" ? copy.controls.intro : done ? copy.controls.done : current.label}
            </span>

            <ol style={{ display: "flex", alignItems: "center", gap: 5, listStyle: "none", margin: 0, padding: 0 }}>
              {steps.map((s, i) => (
                <li key={s.label} style={dot(i + 1)} aria-current={step === i + 1 && !done ? "step" : undefined}>
                  <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
                    {copy.controls.scene
                      .replace("{n}", String(i + 1))
                      .replace("{total}", String(steps.length))
                      .replace("{title}", s.title)}
                  </span>
                </li>
              ))}
            </ol>

            <div style={{ width: 1, height: 20, background: line }} />

            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
              <button type="button" onClick={onPrev} aria-label={copy.controls.prev} style={ctrlButton}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={onToggle}
                aria-label={done ? copy.controls.restart : playing ? copy.controls.pause : copy.controls.play}
                style={{ ...ctrlButton, width: 38, height: 38, background: brand, color: surface, boxShadow: "0 10px 20px -10px var(--dg-shadow, rgba(42,49,128,.9))" }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {done ? (
                    <>
                      <path d="M20 11a8 8 0 10-2.3 6.3" />
                      <path d="M20 5.5V11h-5.5" />
                    </>
                  ) : playing ? (
                    <>
                      <path d="M9.5 5v14" />
                      <path d="M14.5 5v14" />
                    </>
                  ) : (
                    <path d="M7.5 4.8l11 7.2-11 7.2z" fill="currentColor" />
                  )}
                </svg>
              </button>
              <button type="button" onClick={onNext} aria-label={copy.controls.next} style={ctrlButton}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </FitCanvas>

      {/*
       * El recorrido completo en texto. Existe siempre, se cuente o no la
       * narración: sin esto, sin JavaScript no habría una sola de las cuatro
       * escenas en el documento, y un lector de pantalla sólo alcanzaría la que
       * estuviera en curso.
       */}
      <ol
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      >
        {steps.map((s) => (
          <li key={s.label}>
            {s.label}. {s.title}. {s.body}
          </li>
        ))}
      </ol>

      {/* Pantallas chicas: la composición apilada del diseño, con texto real. */}
      <HeroStack steps={steps} copy={copy} />
    </div>
  );
}

const Arrow = () => (
  <div style={{ display: "flex", justifyContent: "center", padding: "2px 0" }}>
    <svg width="16" height="34" viewBox="0 0 16 34" fill="none" style={{ display: "block" }} aria-hidden="true">
      <path d="M8 1v32" stroke="var(--dg-line-strong, rgba(42,49,128,.18))" strokeWidth={1.5} />
      <path d="M8 1v32" stroke={accent} strokeWidth={2} strokeDasharray="8 26" style={{ animation: "dg-flow-dash 2.6s linear infinite" }} />
      <path d="M3.5 27L8 32.5 12.5 27" stroke="var(--dg-line-strong, rgba(42,49,128,.3))" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  </div>
);

function HeroStack({ steps, copy }: { steps: readonly JourneyStep[]; copy: JourneyCopy }) {
  const card: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    background: warm,
    borderRadius: 16,
    padding: "22px 20px",
    boxSizing: "border-box",
  };
  const eyebrow: CSSProperties = {
    fontWeight: 700, fontSize: 10, lineHeight: 1,
    letterSpacing: ".16em",
    // El naranja sobre blanco daba 2.20:1 y no pasa AA a este tamaño.
    color: accentInk,
  };

  return (
    <div className="dg-sm" style={{ flexDirection: "column", gap: 0, width: "100%", fontFamily: font }}>
      <div style={card}>
        <span style={eyebrow}>{steps[0]?.label}</span>
        <span style={{ fontWeight: 600, fontSize: 17, lineHeight: 1.35, color: ink }}>{copy.stacked.sourcesTitle}</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {copy.sources.rows.map(([name, value]) => (
            <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: surface, border: `1px solid ${lineSoft}`, borderRadius: 11, padding: "13px 15px" }}>
              <span style={{ fontWeight: 500, fontSize: 12.5, lineHeight: 1.3, color: muted, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
              <span style={{ fontWeight: 700, fontSize: 14, lineHeight: 1, color: ink, flex: "none" }}>{value}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {copy.stacked.chips.map((chip) => (
            <span
              key={chip.text}
              style={{
                fontWeight: 600, fontSize: 11, lineHeight: 1,
                color: chip.warn ? accentInk : brand,
                background: chip.warn ? "var(--dg-accent-soft, rgba(245,155,27,.14))" : "var(--dg-brand-soft, rgba(42,49,128,.09))",
                borderRadius: 999,
                padding: "8px 12px",
              }}
            >
              {chip.text}
            </span>
          ))}
        </div>
      </div>

      <Arrow />

      <div style={{ ...card, background: brand, gap: 16, padding: "24px 20px", position: "relative", overflow: "hidden" }}>
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, height: 150, background: "linear-gradient(180deg,transparent,var(--dg-accent-soft, rgba(245,155,27,.18)),transparent)", animation: "dg-sweep 4.6s cubic-bezier(.4,0,.6,1) infinite", pointerEvents: "none" }} />
        <span style={{ position: "relative", fontWeight: 700, fontSize: 10, lineHeight: 1, letterSpacing: ".16em", color: accent }}>{steps[1]?.label}</span>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ position: "relative", width: 86, height: 86, flex: "none", borderRadius: "50%", border: "1px solid rgba(255,255,255,.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", inset: -1, borderRadius: "50%", border: "2px solid transparent", borderTopColor: accent, borderRightColor: "var(--dg-accent-mid, rgba(245,155,27,.4))", animation: "dg-tick 4.6s linear infinite" }} />
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 19, lineHeight: 1, color: surface }}>{copy.engine.value}</span>
              <span style={{ fontWeight: 600, fontSize: 7.5, lineHeight: 1, letterSpacing: ".14em", color: "rgba(255,255,255,.75)" }}>{copy.engine.labelStacked}</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
            <span style={{ fontWeight: 600, fontSize: 16, lineHeight: 1.35, color: surface }}>{copy.engine.title}</span>
            <span style={{ fontWeight: 500, fontSize: 11.5, lineHeight: 1.4, color: "rgba(255,255,255,.75)" }}>{copy.engine.formula}</span>
            <div style={{ display: "flex", gap: 5 }}>
              <div style={{ flex: 1, height: 3, borderRadius: 99, background: accent, transformOrigin: "left", animation: "dg-bar-grow 3.6s ease-in-out infinite" }} />
              <div style={{ flex: 1, height: 3, borderRadius: 99, background: "rgba(255,255,255,.2)" }} />
              <div style={{ flex: 1, height: 3, borderRadius: 99, background: "rgba(255,255,255,.2)" }} />
            </div>
          </div>
        </div>
      </div>

      <Arrow />

      <div style={{ ...card, gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span style={eyebrow}>{steps[2]?.label}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 9.5, lineHeight: 1, letterSpacing: ".06em", color: brand, background: "var(--dg-brand-soft, rgba(42,49,128,.09))", borderRadius: 999, padding: "7px 10px", flex: "none" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: accent, animation: "dg-shimmer 1.8s ease-in-out infinite" }} />
            {copy.result.liveStacked}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ fontWeight: 600, fontSize: 10, lineHeight: 1, letterSpacing: ".13em", color: muted }}>{copy.result.eyebrow}</span>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontWeight: 800, fontSize: 40, lineHeight: 1, letterSpacing: "-.03em", color: ink }}>{copy.result.amountStacked}</span>
            <span style={{ fontWeight: 600, fontSize: 12, lineHeight: 1, color: muted }}>{copy.result.currency}</span>
          </div>
          <span style={{ fontWeight: 400, fontSize: 12.5, lineHeight: 1.5, color: muted }}>
            {copy.result.note[0]}
            <strong style={{ fontWeight: 700, color: brand }}>{copy.result.note[1]}</strong>
            {copy.result.note[2]}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {copy.people.slice(0, 2).map((person, i) => {
            const row = {
              initials: person.initials,
              name: person.name,
              /* La segunda fila muestra el chip en vez del importe: es la que
                 hace visible que un número se puede cuestionar. */
              right: i === 1 ? copy.result.why : person.amount,
              chip: i === 1,
            };
            return (
            <div key={row.initials} style={{ display: "flex", alignItems: "center", gap: 11, background: surface, border: `1px solid ${lineSoft}`, borderRadius: 11, padding: "12px 14px" }}>
              <span style={{ width: 30, height: 30, borderRadius: "50%", background: row.chip ? "var(--dg-brand-soft, rgba(42,49,128,.14))" : brand, color: row.chip ? brand : surface, fontWeight: 700, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                {row.initials}
              </span>
              <span style={{ flex: 1, minWidth: 0, fontWeight: 600, fontSize: 13, lineHeight: 1.3, color: ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.name}</span>
              {row.chip ? (
                <span style={{ fontWeight: 600, fontSize: 11, lineHeight: 1, color: accentInk, background: "var(--dg-accent-soft, rgba(245,155,27,.14))", borderRadius: 999, padding: "7px 10px", flex: "none" }}>{row.right}</span>
              ) : (
                <span style={{ fontWeight: 700, fontSize: 13, lineHeight: 1, color: ink, flex: "none" }}>{row.right}</span>
              )}
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * El mismo dato de rol, apilado para pantallas chicas.
 *
 * El SVG de 696×508 se lee bien desde tableta, pero al ancho de un teléfono su
 * tipografía cae por debajo de 6px reales. El diseño resuelve eso con una
 * composición distinta, no con un zoom: es la que va aquí. Consume exactamente
 * el mismo `RoleFlowData`, así que no hay una segunda fuente de verdad.
 */
export function RoleFlowStack({ data }: { data: RoleFlowData }) {
  const connector = (
    <div
      aria-hidden="true"
      style={{
        width: 2,
        height: 20,
        flex: "none",
        alignSelf: "center",
        background: `repeating-linear-gradient(180deg, ${accent} 0 5px, transparent 5px 13px)`,
      }}
    />
  );

  return (
    <div className="dg" style={{ display: "flex", flexDirection: "column", gap: 14, fontFamily: font }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {data.inputs.map((input) => (
          <div
            key={input.label + input.value}
            style={{ background: surface, border: `1px solid ${line}`, borderRadius: 12, padding: "11px 14px", display: "flex", flexDirection: "column", gap: 3 }}
          >
            <span style={{ fontWeight: 600, fontSize: 10, lineHeight: 1.2, letterSpacing: ".11em", color: muted }}>
              {input.label}
            </span>
            <span style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.3, color: ink }}>{input.value}</span>
          </div>
        ))}
      </div>

      {connector}

      <div style={{ background: surface, border: `1px solid ${line}`, borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ fontWeight: 600, fontSize: 11, lineHeight: 1.2, letterSpacing: ".13em", color: brand }}>
          {data.ruleTitle}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {data.chips.map((chip) => (
            <span
              key={chip.text}
              style={{
                border: `1px solid ${chip.highlight ? "var(--dg-accent-line, rgba(245,155,27,.4))" : lineSoft}`,
                background: chip.highlight ? "var(--dg-accent-soft, rgba(245,155,27,.16))" : "var(--dg-brand-soft, rgba(42,49,128,.06))",
                color: chip.highlight ? accentInk : ink,
                borderRadius: 10,
                padding: "7px 12px",
                fontWeight: 600,
                fontSize: 13,
                lineHeight: 1,
              }}
            >
              {chip.text}
            </span>
          ))}
        </div>
        <span style={{ fontWeight: 400, fontSize: 12.5, lineHeight: 1.4, color: muted }}>{data.note}</span>
      </div>

      {connector}

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 52, height: 52, flex: "none", borderRadius: 16, background: brand, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="24" height="24" viewBox="592 158 76 76" fill="none" stroke={surface} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block" }}>
            {ROLE_ICONS[data.icon]}
          </svg>
        </span>
        <span style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.35, color: ink, textWrap: "pretty" }}>
          {data.outcome.join(" ")}
        </span>
      </div>

      <div style={{ borderTop: `1px solid ${line}`, paddingTop: 14, display: "flex", justifyContent: "space-between", gap: 16 }}>
        {data.stats.map((stat, i) => (
          <div
            key={stat.label}
            style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, textAlign: i === data.stats.length - 1 ? "right" : "left" }}
          >
            <span style={{ fontWeight: 600, fontSize: 10, lineHeight: 1.2, letterSpacing: ".11em", color: muted }}>
              {stat.label}
            </span>
            <span style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.2, color: ink }}>{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
