export function obtenerEventoIdsParticipante(participante) {
  if (!participante) return [];
  if (Array.isArray(participante.eventoIds)) {
    return participante.eventoIds;
  }
  return participante.eventoId ? [participante.eventoId] : [];
}