// src/lib/contacto.ts — a dónde llevan los botones de WhatsApp.
// booxtv.com          → canal de WhatsApp de BooxTV (sin mensaje).
// booxtv.com/s/<cod>  → chat del socio, con el mensaje ya escrito.
import contenido from "../data/contenido.json";
import datosSocios from "../data/socios.json";

export interface Socio { codigo: string; nombre: string; whatsapp: string }

export const socios: Socio[] = datosSocios.socios
  .map((s) => ({ ...s, whatsapp: String(s.whatsapp).replace(/\D/g, "") }))
  .filter((s) => s.whatsapp.length >= 12);

export function socioDe(url: URL): Socio | undefined {
  const m = url.pathname.match(/^\/s\/([^/]+)(\/|$)/);
  return m ? socios.find((s) => s.codigo === m[1]) : undefined;
}

/** ¿Es la página de inicio (booxtv.com o booxtv.com/s/<codigo>)? */
export const esInicio = (url: URL) => /^\/(s\/[^/]+\/?)?$/.test(url.pathname);

export function contacto(url: URL) {
  const socio = socioDe(url);
  const base = socio ? `/s/${socio.codigo}/` : "/";
  return {
    socio,
    /** Enlace a una sección de la página de inicio (#planes…), desde cualquier página. */
    seccion: (ancla: string) => (esInicio(url) ? ancla : base + ancla),
    /** Página de referidos (solo existe en las páginas de socio). */
    referidos: socio ? `${base}referidos/` : undefined,
    /** Enlace de WhatsApp; en la página de un socio lleva el mensaje escrito. */
    link: (mensaje = contenido.site.defaultMessage) =>
      socio
        ? `https://wa.me/${socio.whatsapp}?text=${encodeURIComponent(mensaje)}`
        : contenido.site.whatsappLink,
    /** Cómo se nombra el WhatsApp en los textos. */
    nombre: socio ? "WhatsApp" : "canal de WhatsApp",
  };
}
