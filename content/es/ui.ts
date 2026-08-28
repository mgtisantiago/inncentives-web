/**
 * Copy del chrome del sitio: lo que se repite en toda página y no pertenece a
 * ninguna sección. Header, menú de teléfono, salto al contenido, y las dos
 * pantallas de sistema.
 */

export const UI = {
  /** Primer elemento enfocable del documento. */
  skipLink: "Saltar al contenido",

  header: {
    /** El logo es un enlace a la portada: necesita nombre accesible propio. */
    homeLabel: "Inncentives · inicio",
    logoAlt: "Inncentives",
    navLabel: "Principal",
    openMenu: "Abrir menú",
    menuTitle: "Menú",
    login: "Iniciar sesión",
    demo: "Agendar demo",
  },

  /**
   * Frontera de error de la ruta. Existe para que un fallo no muestre la
   * pantalla por defecto de Next, que está en inglés y no se parece al sitio.
   */
  error: {
    title: "Algo falló al cargar la página",
    body: "El error ya quedó registrado. Puedes reintentar sin perder el lugar.",
    retry: "Reintentar",
  },

  /**
   * Destino real de los enlaces del header: en v1 sólo existe la portada, y se
   * decidió dejar Producto, Soluciones, Casos y Recursos apuntando aquí en
   * lugar de crear páginas «en construcción» vacías.
   */
  notFound: {
    eyebrow: "ERROR 404",
    title: "Esta página todavía no existe",
    body: "Estamos construyendo el sitio por partes. Mientras tanto, la portada tiene el recorrido completo del producto.",
    cta: "Ir a la portada",
  },
} as const;
