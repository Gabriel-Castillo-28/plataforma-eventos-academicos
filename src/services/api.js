import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

const clienteApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function normalizarParticipante(p) {
  const eventoIds = Array.isArray(p.eventoIds)
    ? p.eventoIds
    : p.eventoId
      ? [p.eventoId]
      : [];

  return {
    ...p,
    eventoIds,
    eventoId: p.eventoId ?? eventoIds[0] ?? null,
    asistio: Boolean(p.asistio),
    activo: p.activo !== false,
    motivoInactivo: p.motivoInactivo || "",
    ultimaInscripcionAt: Number(p.ultimaInscripcionAt) || 0,
  };
}

// --- EVENTOS ---
export async function obtenerEventos() {
  const { data } = await clienteApi.get("/eventos");
  return data;
}

export async function crearEventoApi(nuevoEvento) {
  const { data } = await clienteApi.post("/eventos", {
    ...nuevoEvento,
    activo: nuevoEvento.activo !== false,
  });
  return data;
}

export async function actualizarEventoApi(eventoId, cambios) {
  const { data } = await clienteApi.patch(`/eventos/${eventoId}`, cambios);
  return data;
}

export async function eliminarEventoApi(eventoId) {
  try {
    await clienteApi.delete(`/eventos/${eventoId}`);
    return true;
  } catch {
    throw new Error("No se pudo eliminar el evento en json-bd.");
  }
}

// --- PARTICIPANTES ---
export async function obtenerParticipantes() {
  const { data } = await clienteApi.get("/participantes");
  return Array.isArray(data) ? data.map(normalizarParticipante) : [];
}

export async function crearParticipanteApi(nuevoParticipante) {
  const payload = normalizarParticipante({
    ...nuevoParticipante,
    eventoIds: [],
    eventoId: null,
    asistio: false,
    activo: true,
    motivoInactivo: "",
    ultimaInscripcionAt: 0,
  });

  const { data } = await clienteApi.post("/participantes", payload);
  return normalizarParticipante(data);
}

export async function actualizarParticipanteApi(participanteId, cambios) {
  const { data } = await clienteApi.patch(
    `/participantes/${participanteId}`,
    cambios
  );
  return normalizarParticipante(data);
}

export async function eliminarParticipanteApi(participanteId) {
  const { data } = await clienteApi.delete(`/participantes/${participanteId}`);
  return data ?? null;
}