const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanearTexto(valor = "") {
  if (typeof valor !== "string") return "";
  return valor
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanearUrl(url = "") {
  if (typeof url !== "string") return "";
  // eslint-disable-next-line no-control-regex
  const limpia = url.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (!limpia) return "";

  if (limpia.startsWith("/")) {
    return limpia.startsWith("//") ? "" : limpia;
  }

  try {
    const parsed = new URL(limpia);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function esCorreoValido(valor = "") {
  const limpio = sanearTexto(valor);
  return PATRON_CORREO.test(limpio);
}

export function obtenerFechaHoyISO(fechaBase = new Date()) {
  const anio = fechaBase.getFullYear();
  const mes = String(fechaBase.getMonth() + 1).padStart(2, "0");
  const dia = String(fechaBase.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}