import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  normalizarParticipante,
  obtenerEventos,
  crearEventoApi,
  eliminarEventoApi,
  obtenerParticipantes,
} from "./api";

describe("normalizarParticipante", () => {
  it("normaliza eventoId antiguo a eventoIds y aplica valores por defecto", () => {
    const res = normalizarParticipante({
      id: "p-1",
      nombreCompleto: "Ana Torres",
      codigoOCorreo: "ana@u.edu",
      eventoId: "evt-1",
    });

    expect(res.eventoIds).toEqual(["evt-1"]);
    expect(res.eventoId).toBe("evt-1");
    expect(res.asistio).toBe(false);
    expect(res.activo).toBe(true);
    expect(res.motivoInactivo).toBe("");
    expect(res.ultimaInscripcionAt).toBe(0);
  });

  it("respeta eventoIds cuando ya viene como arreglo", () => {
    const res = normalizarParticipante({
      id: "p-2",
      nombreCompleto: "Luis Soto",
      codigoOCorreo: "luis@u.edu",
      eventoIds: ["evt-1", "evt-2"],
      asistio: true,
      activo: false,
      motivoInactivo: "Inasistencia reiterada",
      ultimaInscripcionAt: "1700000000",
    });

    expect(res.eventoIds).toEqual(["evt-1", "evt-2"]);
    expect(res.asistio).toBe(true);
    expect(res.activo).toBe(false);
    expect(res.motivoInactivo).toBe("Inasistencia reiterada");
    expect(res.ultimaInscripcionAt).toBe(1700000000);
  });
});

describe("servicios API de eventos y participantes", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("obtenerEventos realiza GET a /eventos y devuelve el listado", async () => {
    const eventosMock = [{ id: "evt-1", titulo: "Taller React" }];
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => eventosMock,
    });

    const data = await obtenerEventos();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/eventos",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
      })
    );
    expect(data).toEqual(eventosMock);
  });

  it("crearEventoApi envía POST con activo boleano", async () => {
    const creadoMock = { id: "evt-2", titulo: "Seminario IA", activo: true };
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => creadoMock,
    });

    const res = await crearEventoApi({
      id: "evt-2",
      titulo: "Seminario IA",
      activo: undefined,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/eventos",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          id: "evt-2",
          titulo: "Seminario IA",
          activo: true,
        }),
      })
    );
    expect(res).toEqual(creadoMock);
  });

  it("eliminarEventoApi envía DELETE y retorna true cuando responde ok", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200 });

    const eliminado = await eliminarEventoApi("evt-9");
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:3001/eventos/evt-9", {
      method: "DELETE",
    });
    expect(eliminado).toBe(true);
  });

  it("eliminarEventoApi lanza error si la respuesta no es ok", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false, status: 404 });

    await expect(eliminarEventoApi("evt-inexistente")).rejects.toThrow(
      "No se pudo eliminar el evento en json-bd."
    );
  });

  it("obtenerParticipantes normaliza cada registro recibido", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [
        {
          id: "p-10",
          nombreCompleto: "María Rojas",
          codigoOCorreo: "maria@u.edu",
          eventoId: "evt-1",
        },
      ],
    });

    const lista = await obtenerParticipantes();
    expect(lista).toHaveLength(1);
    expect(lista[0].eventoIds).toEqual(["evt-1"]);
  });
});