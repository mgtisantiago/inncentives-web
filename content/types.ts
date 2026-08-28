/**
 * La forma del contenido del sitio, declarada una sola vez.
 *
 * Este archivo es el mecanismo que hace segura la traducción. Sin él, sumar
 * `content/en/` sería copiar archivos y confiar en que no falte nada; con él,
 * un idioma incompleto no compila y `npm run typecheck` dice qué campo falta,
 * por nombre. Es la única parte de la arquitectura de i18n que no depende de
 * que alguien se acuerde.
 *
 * Los tipos de los diagramas no se redeclaran aquí: son props de componentes
 * portables y su fuente es el propio componente (AGENTS §7).
 */

import type {
  ConceptCopy,
  JourneyCopy,
  RoleFlowData,
} from "@/components/diagrams/home-diagrams";

/* ------------------------------------------------------------------ piezas */

export type Media = {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
};

/** Las cuatro escenas del recorrido narrado del hero. */
export type JourneyStep = {
  readonly label: string;
  readonly title: string;
  readonly body: string;
};

export type FeatureIcon = "planes" | "calculo" | "auditoria" | "reporteo";

export type ConceptScene = "plan" | "calculo" | "reporteo";

/**
 * Las dos anatomías de tarjeta de «Recursos», como variantes explícitas y no
 * como un booleano `isFeatured`: el día que entre una tercera se agrega un
 * valor a la unión y el compilador señala dónde falta cubrirla.
 */
export type RecursoItem =
  | {
      readonly variant: "feature";
      readonly tag: string;
      readonly title: string;
      readonly body: string;
      readonly image: { readonly src: string; readonly width: number; readonly height: number };
      readonly download: { readonly file: string; readonly id: string };
    }
  | {
      readonly variant: "article";
      readonly tag: string;
      readonly date: string;
      readonly title: string;
      readonly body: string;
      readonly image: { readonly src: string; readonly width: number; readonly height: number };
      /** El activo de blog ya trae su placa incrustada; el de webinar no. */
      readonly plate: boolean;
    };

export type Role = {
  readonly key: string;
  readonly name: string;
  readonly desc: string;
  readonly features: readonly [string, string];
  readonly diagram: RoleFlowData;
};

export type NavLink = {
  readonly key: string;
  readonly label: string;
  readonly href: string;
};

/* ------------------------------------------------------------- por archivo */

export type HomeCopy = {
  readonly hero: {
    readonly title: string;
    readonly lead: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly caption: string;
  };
  readonly journey: readonly JourneyStep[];
  readonly experiencia: {
    readonly title: string;
    readonly lead: string;
    readonly stats: readonly {
      readonly eyebrow: string;
      readonly value: string;
      readonly label: string;
    }[];
  };
  readonly partners: {
    readonly title: string;
    readonly lead: string;
    readonly logos: readonly Media[];
  };
  readonly funciones: {
    readonly title: string;
    readonly lead: string;
    readonly cta: string;
    readonly ctaHref: string;
    readonly items: readonly {
      readonly icon: FeatureIcon;
      readonly title: string;
      readonly body: string;
    }[];
  };
  readonly ciclo: {
    readonly title: string;
    readonly lead: string;
    readonly panels: readonly {
      readonly scene: ConceptScene;
      readonly title: string;
      readonly body: string;
    }[];
  };
  readonly integraciones: {
    readonly title: string;
    readonly lead: string;
    readonly strip: Media;
  };
  readonly resultados: {
    readonly title: string;
    readonly lead: string;
    readonly logo: Media;
    readonly stats: readonly { readonly value: string; readonly label: string }[];
    readonly quote: string;
    readonly cta: string;
    readonly ctaHref: string;
  };
  readonly recursos: {
    readonly title: string;
    readonly lead: string;
    /** Nombre accesible del carrusel de teléfono, que es enfocable. */
    readonly carouselLabel: string;
    readonly items: readonly RecursoItem[];
  };
  readonly ctaFinal: {
    readonly title: string;
    readonly primary: string;
    readonly secondary: string;
    readonly secondaryHref: string;
  };
};

export type UiCopy = {
  readonly skipLink: string;
  readonly header: {
    readonly homeLabel: string;
    readonly logoAlt: string;
    readonly navLabel: string;
    readonly openMenu: string;
    readonly menuTitle: string;
    readonly login: string;
    readonly demo: string;
  };
  readonly error: { readonly title: string; readonly body: string; readonly retry: string };
  readonly notFound: {
    readonly eyebrow: string;
    readonly title: string;
    readonly body: string;
    readonly cta: string;
  };
};

export type NavCopy = {
  readonly links: readonly NavLink[];
  /** Destinos. No son idioma, pero viven con los enlaces que los usan. */
  readonly demoHref: string;
  readonly loginHref: string;
  readonly footer: { readonly legal: string; readonly byline: string };
};

export type SeoCopy = {
  readonly siteDescription: string;
  readonly home: {
    readonly title: string;
    readonly socialTitle: string;
    readonly ogLocale: string;
  };
  readonly organization: {
    readonly description: string;
    readonly parentName: string;
    readonly address: {
      readonly locality: string;
      readonly region: string;
      readonly country: string;
    };
  };
  readonly application: { readonly description: string; readonly subCategory: string };
};

/* ------------------------------------------------------------- el paquete */

export type SiteContent = {
  readonly home: HomeCopy;
  readonly roles: { readonly title: string; readonly items: readonly Role[] };
  readonly diagrams: { readonly concepto: ConceptCopy; readonly recorrido: JourneyCopy };
  readonly ui: UiCopy;
  readonly nav: NavCopy;
  readonly seo: SeoCopy;
};
