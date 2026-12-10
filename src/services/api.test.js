import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import {
  normalizarParticipante,
  obtenerEventos,
  crearEventoApi,
  eliminarEventoApi,
  obtenerParticipantes,
} from "./api";

vi.mock("axios", () => {
  const clienteMock = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  };
  return {
    default: {
      create: vi.fn(() => clienteMock),
    },
    __clienteMock: clienteMock,
  };
});

const getClienteMock = async () => {
  const mod = await import("axios");
  return mod.__clienteMock;
};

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

describe("servicios API de eventos y participantes con Axios", () => {
  beforeEach(async () => {
    const cliente = await getClienteMock();
    cliente.get.mockReset();
    cliente.post.mockReset();
    cliente.patch.mockReset();
    cliente.delete.mockReset();
    expect(axios.create).toBeDefined();
  });

  it("obtenerEventos realiza GET a /eventos y devuelve el listado", async () => {
    const cliente = await getClienteMock();
    const eventosMock = [{ id: "evt-1", titulo: "Taller React" }];
    cliente.get.mockResolvedValueOnce({ data: eventosMock });

    const data = await obtenerEventos();
    expect(cliente.get).toHaveBeenCalledWith("/eventos");
    expect(data).toEqual(eventosMock);
  });

  it("crearEventoApi envía POST con activo boleano", async () => {
    const cliente = await getClienteMock();
    const creadoMock = { id: "evt-2", titulo: "Seminario IA", activo: true };
    cliente.post.mockResolvedValueOnce({ data: creadoMock });

    const res = await crearEventoApi({
      id: "evt-2",
      titulo: "Seminario IA",
      activo: undefined,
    });

    expect(cliente.post).toHaveBeenCalledWith("/eventos", {
      id: "evt-2",
      titulo: "Seminario IA",
      activo: true,
    });
    expect(res).toEqual(creadoMock);
  });

  it("eliminarEventoApi envía DELETE y retorna true cuando responde ok", async () => {
    const cliente = await getClienteMock();
    cliente.delete.mockResolvedValueOnce({ data: {} });

    const eliminado = await eliminarEventoApi("evt-9");
    expect(cliente.delete).toHaveBeenCalledWith("/eventos/evt-9");
    expect(eliminado).toBe(true);
  });

  it("eliminarEventoApi lanza error si la petición falla", async () => {
    const cliente = await getClienteMock();
    cliente.delete.mockRejectedValueOnce(new Error("Network Error"));

    await expect(eliminarEventoApi("evt-inexistente")).rejects.toThrow(
      "No se pudo eliminar el evento en json-bd."
    );
  });

  it("obtenerParticipantes normaliza cada registro recibido", async () => {
    const cliente = await getClienteMock();
    cliente.get.mockResolvedValueOnce({
      data: [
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