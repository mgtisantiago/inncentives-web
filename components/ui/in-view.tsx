"use client";

/**
 * Las dos piezas que se animan al entrar en pantalla.
 *
 * Van juntas porque son el mismo componente con dos salidas: ambas observan el
 * viewport una sola vez y ambas se apagan por completo con
 * `prefers-reduced-motion`. Separarlas duplicaba el observer y el cortocircuito.
 */

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

/**
 * `prefers-reduced-motion` como suscripción, no como efecto que asigna estado.
 * Además de ser lo que pide el compilador de React, así el componente responde
 * si el usuario cambia la preferencia con la página abierta.
 */
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    // En el servidor no hay preferencia que leer: se asume que sí hay
    // movimiento y el cliente corrige en la hidratación.
    () => false,
  );
}

function useInView<T extends HTMLElement>(onEnter?: () => void) {
  const ref = useRef<T>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Sin IntersectionObserver el contenido se muestra, nunca se esconde.
    // En microtarea y no en el cuerpo del efecto: asignar estado de forma
    // sincrona ahi encadena renders.
    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => {
        setEntered(true);
        onEnter?.();
      });
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setEntered(true);
        onEnter?.();
        observer.disconnect();
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
    // onEnter se pasa siempre como función estable desde el punto de uso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { ref, entered };
}

/**
 * Aparición al entrar en pantalla.
 *
 * El contenido se renderiza siempre: la animación es sólo opacidad y
 * desplazamiento, así que sin JavaScript o con movimiento reducido el bloque
 * simplemente está ahí, visible.
 */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const { ref, entered } = useInView<HTMLDivElement>();

  const animate = !reduced;
  return (
    <Tag
      ref={ref}
      /* Se listan las dos propiedades que la entrada anima. `transition-all`
         pone al navegador a vigilar toda propiedad animable del elemento, y
         aquí sólo cambian estas dos. */
      className={cn(
        animate && "motion-safe:transition-[opacity,transform] motion-safe:duration-700",
        className,
      )}
      style={
        animate
          ? {
              opacity: entered ? 1 : 0,
              transform: entered ? "none" : "translateY(26px)",
              transitionDelay: `${delay}ms`,
              transitionTimingFunction: "cubic-bezier(.22,.61,.36,1)",
            }
          : undefined
      }
    >
      {children}
    </Tag>
  );
}

/**
 * Cifra que cuenta hasta su valor al entrar en pantalla.
 *
 * `value` es el texto final tal como debe leerse («+200K», «5→1», «98%»). Si no
 * tiene una parte numérica animable, o el usuario pidió menos movimiento, se
 * renderiza tal cual: el dato nunca depende de que la animación corra.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const [text, setText] = useState(value);
  const reduced = useReducedMotion();
  const { ref, entered } = useInView<HTMLSpanElement>();

  useEffect(() => {
    if (!entered || reduced) return;

    const match = value.match(/^([+$]?)([\d]{1,3}(?:,\d{3})*|\d+)([%K+]?)$/);
    if (!match) return;

    const [, prefix, digits, suffix] = match;
    const target = Number.parseFloat(digits.replace(/,/g, ""));
    const grouped = digits.includes(",");
    const format = (n: number) =>
      `${prefix}${grouped ? n.toLocaleString("es-MX") : String(n)}${suffix}`;

    let frame = 0;
    const start = performance.now();
    const duration = 1100;

    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      setText(format(Math.round(target * (1 - Math.pow(1 - k, 3)))));
      if (k < 1) frame = requestAnimationFrame(step);
    };

    // Sin `setText(0)` previo: el primer frame ya calcula el valor inicial, y
    // asignarlo aqui seria estado sincrono dentro del efecto.
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [entered, reduced, value]);

  /*
   * `tabular-nums` no es cosmético aquí: mientras cuenta, «98%» pasa por
   * «11%», «47%» y «83%», y con cifras proporcionales cada dígito mide
   * distinto, así que el bloque tiembla hasta llegar al final.
   */
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {text}
    </span>
  );
}
