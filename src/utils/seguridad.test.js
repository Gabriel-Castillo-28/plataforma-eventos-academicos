import { describe, expect, it } from "vitest";
import {
  esCorreoValido,
  obtenerFechaHoyISO,
  sanearTexto,
  sanearUrl,
} from "./seguridad";

describe("src/utils/seguridad.js", () => {
  describe("sanearTexto", () => {
    it("recorta espacios iniciales y finales y colapsa espacios internos múltiples", () => {
      expect(sanearTexto("   Ana   María   Quispe   ")).toBe("Ana María Quispe");
    });

    it("elimina etiquetas HTML y caracteres de control maliciosos", () => {
      const entrada =
        '  <img src=x onerror="alert(1)">Taller\u0000 de <script>evil()</script>\u0007React\u001F  ';
      expect(sanearTexto(entrada)).toBe("Taller de React");
    });

    it("devuelve una cadena vacía para entradas vacías, nulas o no textuales", () => {
      expect(sanearTexto("")).toBe("");
      expect(sanearTexto("   \t\n  ")).toBe("");
      expect(sanearTexto(null)).toBe("");
      expect(sanearTexto(undefined)).toBe("");
      expect(sanearTexto(42)).toBe("");
      expect(sanearTexto({})).toBe("");
    });
  });

  describe("sanearUrl", () => {
    it("conserva URLs válidas con protocolo http y https", () => {
      expect(sanearUrl("https://ejemplo.edu.pe/foto.png")).toBe(
        "https://ejemplo.edu.pe/foto.png"
      );
      expect(sanearUrl("http://localhost:3001/avatar.jpg")).toBe(
        "http://localhost:3001/avatar.jpg"
      );
    });

    it("permite rutas relativas internas seguras pero rechaza rutas protocol-relative", () => {
      expect(sanearUrl("  /imagenes/evento-1.webp  ")).toBe(
        "/imagenes/evento-1.webp"
      );
      expect(sanearUrl("//atacante.example/script.js")).toBe("");
    });

    it("bloquea esquemas peligrosos, protocolos no permitidos y cadenas inválidas", () => {
      expect(sanearUrl("javascript:alert('xss')")).toBe("");
      expect(sanearUrl("JAVASCRIPT:void(0)")).toBe("");
      expect(sanearUrl("data:text/html;base64,PHNjcmlwdD4=")).toBe("");
      expect(sanearUrl("vbscript:msgbox(1)")).toBe("");
      expect(sanearUrl("file:///etc/passwd")).toBe("");
      expect(sanearUrl("ftp://servidor.local/archivo.zip")).toBe("");
      expect(sanearUrl("texto sin protocolo")).toBe("");
      expect(sanearUrl("")).toBe("");
      expect(sanearUrl(null)).toBe("");
      expect(sanearUrl(undefined)).toBe("");
    });
  });

  describe("esCorreoValido", () => {
    it("acepta direcciones de correo válidas y limpia espacios circundantes", () => {
      expect(esCorreoValido("estudiante@continental.edu.pe")).toBe(true);
      expect(esCorreoValido("  docente.sistemas+2026@uni.edu  ")).toBe(true);
    });

    it("rechaza correos inválidos, incompletos o vacíos", () => {
      expect(esCorreoValido("")).toBe(false);
      expect(esCorreoValido("   ")).toBe(false);
      expect(esCorreoValido("20241099")).toBe(false);
      expect(esCorreoValido("sin-arroba.com")).toBe(false);
      expect(esCorreoValido("usuario@")).toBe(false);
      expect(esCorreoValido("@dominio.edu.pe")).toBe(false);
      expect(esCorreoValido("usuario@dominio")).toBe(false);
      expect(esCorreoValido("usuario@dominio.c")).toBe(false);
      expect(esCorreoValido("usuario mal@dominio.com")).toBe(false);
      expect(esCorreoValido(null)).toBe(false);
      expect(esCorreoValido(undefined)).toBe(false);
    });
  });

  describe("obtenerFechaHoyISO", () => {
    it("formatea la fecha local en YYYY-MM-DD con relleno de ceros", () => {
      const fecha = new Date(2026, 2, 7); // 7 de marzo de 2026 en hora local
      expect(obtenerFechaHoyISO(fecha)).toBe("2026-03-07");
    });

    it("retorna una fecha válida en formato ISO corto cuando no recibe argumentos", () => {
      const resultado = obtenerFechaHoyISO();
      expect(resultado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});