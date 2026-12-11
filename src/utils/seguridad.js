const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function sanearTexto(valor = "") {
  if (typeof valor !== "string") return "";
  return valor
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanearUrl(url = "") {
  if (typeof url !== "string") return "";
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