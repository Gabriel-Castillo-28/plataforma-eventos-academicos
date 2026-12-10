const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const detalle = await response.text().catch(() => "");
    throw new Error(
      `Error HTTP ${response.status} en ${endpoint}${detalle ? `: ${detalle}` : ""}`
    );
  }

  if (response.status === 204) return null;
  return response.json();
}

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
  return request("/eventos");
}

export async function crearEventoApi(nuevoEvento) {
  return request("/eventos", {
    method: "POST",
    body: JSON.stringify({
      ...nuevoEvento,
      activo: nuevoEvento.activo !== false,
    }),
  });
}

export async function actualizarEventoApi(eventoId, cambios) {
  return request(`/eventos/${eventoId}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
}

// --- PARTICIPANTES ---
export async function obtenerParticipantes() {
  const data = await request("/participantes");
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

  const creado = await request("/participantes", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return normalizarParticipante(creado);
}

export async function actualizarParticipanteApi(participanteId, cambios) {
  const actualizado = await request(`/participantes/${participanteId}`, {
    method: "PATCH",
    body: JSON.stringify(cambios),
  });
  return normalizarParticipante(actualizado);
}

export async function eliminarParticipanteApi(participanteId) {
  return request(`/participantes/${participanteId}`, {
    method: "DELETE",
  });
}

export async function eliminarEventoApi(eventoId) {
  const res = await fetch(`${API_BASE_URL}/eventos/${eventoId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error("No se pudo eliminar el evento en json-bd.");
  }
  return true;
}