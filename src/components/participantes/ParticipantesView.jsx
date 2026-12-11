import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Home,
  Pencil,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { obtenerEventoIdsParticipante } from "../inscripcion/participanteUtils";

function getIniciales(nombre = "") {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || "")
    .join("");
}

export default function ParticipantesView({
  participantes,
  eventos,
  eventoIdFiltro,
  onVolverATodosLosEventos,
  onToggleAsistencia,
  onEditarParticipante,
  onAbrirEstadoParticipante,
  onEliminarParticipante,
  onIrAInicio,
}) {
  const [busquedaLocal, setBusquedaLocal] = useState("");
  const [avisoEliminacion, setAvisoEliminacion] = useState("");
  const [participanteAEliminar, setParticipanteAEliminar] = useState(null);

  const eventoActual = eventoIdFiltro
    ? eventos.find((e) => e.id === eventoIdFiltro)
    : null;

  const cardsVisibles = useMemo(() => {
    const q = busquedaLocal.trim().toLowerCase();

    const filtrados = participantes.filter((p) => {
      if (
        eventoIdFiltro &&
        !obtenerEventoIdsParticipante(p).includes(eventoIdFiltro)
      ) {
        return false;
      }

      if (!q) return true;

      return (
        (p.nombreCompleto || "").toLowerCase().includes(q) ||
        (p.codigoOCorreo || "").toLowerCase().includes(q)
      );
    });

    const ordenados = [...filtrados].sort((a, b) => {
      const aTiene = obtenerEventoIdsParticipante(a).length > 0 ? 1 : 0;
      const bTiene = obtenerEventoIdsParticipante(b).length > 0 ? 1 : 0;
      if (bTiene !== aTiene) return bTiene - aTiene;
      return (b.ultimaInscripcionAt || 0) - (a.ultimaInscripcionAt || 0);
    });

    return ordenados.slice(0, 12);
  }, [participantes, eventoIdFiltro, busquedaLocal]);

  const solicitarEliminar = (participante) => {
    const idsCursos = obtenerEventoIdsParticipante(participante);
    if (idsCursos.length > 0) {
      setAvisoEliminacion(
        `No se puede eliminar a ${participante.nombreCompleto} porque tiene ${idsCursos.length} curso(s) registrado(s).`
      );
      return;
    }
    setAvisoEliminacion("");
    setParticipanteAEliminar(participante);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-navy/60">
            Inicio / Participantes
            {eventoActual ? ` / ${eventoActual.tituloCorto}` : ""}
          </p>
          <h1 className="text-2xl font-bold text-ink-navy">
            {eventoActual
              ? `Inscritos — ${eventoActual.titulo}`
              : "Directorio de Participantes"}
          </h1>
          <p className="text-xs text-ink-navy/70 mt-0.5">
            Mostrando hasta 12 participantes (priorizando últimos inscritos a un
            curso).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {eventoIdFiltro && (
            <button
              type="button"
              onClick={onVolverATodosLosEventos}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ink-navy text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver a Todos los eventos
            </button>
          )}

          <button
            type="button"
            onClick={onIrAInicio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-gray bg-white text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Ir al inicio
          </button>
        </div>
      </div>

      <div className="bg-white p-3.5 rounded-2xl border border-stone-gray flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-navy/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busquedaLocal}
            onChange={(e) => setBusquedaLocal(e.target.value)}
            placeholder="Buscar participante por nombre o correo..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-gray/40 border border-stone-gray text-xs sm:text-sm text-ink-navy placeholder:text-ink-navy/50 focus:outline-none focus:bg-white focus:border-ink-navy transition"
          />
        </div>

        <span className="text-xs text-ink-navy/70 shrink-0">
          Mostrando <strong>{cardsVisibles.length}</strong> de{" "}
          <strong>{participantes.length}</strong>
        </span>
      </div>

      {avisoEliminacion && (
        <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs font-semibold text-burgundy flex items-center justify-between gap-2">
          <span>{avisoEliminacion}</span>
          <button
            type="button"
            onClick={() => setAvisoEliminacion("")}
            className="underline cursor-pointer shrink-0"
          >
            Entendido
          </button>
        </div>
      )}

      {cardsVisibles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-gray p-8 text-center text-sm text-ink-navy/70">
          No se encontraron participantes con ese criterio.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cardsVisibles.map((p) => {
            const idsCursos = obtenerEventoIdsParticipante(p);
            const tieneCursos = idsCursos.length > 0;
            const estaVetado = p.activo === false;
            const nombresCursos = idsCursos
              .map(
                (id) =>
                  eventos.find((e) => e.id === id)?.tituloCorto ||
                  eventos.find((e) => e.id === id)?.titulo
              )
              .filter(Boolean);
            const fotoUrl = p.foto || p.avatar || p.fotoUrl || "";

            return (
              <div
                key={p.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3.5 shadow-xs transition relative overflow-hidden ${
                  estaVetado
                    ? "bg-[#FDF6F6] border-2 border-burgundy"
                    : "bg-white border-stone-gray hover:border-ink-navy/30"
                }`}
              >
                <div className="space-y-3">
                  {estaVetado && (
                    <div className="-mx-4 -mt-4 px-4 py-1.5 bg-burgundy text-white text-[11px] font-extrabold tracking-wide uppercase flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Participante vetado · Acceso denegado
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {fotoUrl ? (
                        <img
                          src={fotoUrl}
                          alt={p.nombreCompleto}
                          className={`w-11 h-11 rounded-full object-cover border shrink-0 ${
                            estaVetado
                              ? "border-burgundy grayscale opacity-75"
                              : "border-stone-gray"
                          }`}
                        />
                      ) : (
                        <div
                          className={`w-11 h-11 rounded-full font-bold text-xs flex items-center justify-center border shrink-0 ${
                            estaVetado
                              ? "bg-burgundy/15 text-burgundy border-burgundy/40"
                              : "bg-ink-navy/10 text-ink-navy border-stone-gray"
                          }`}
                        >
                          {getIniciales(p.nombreCompleto) || "P"}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h2
                          className={`font-bold text-sm truncate ${
                            estaVetado ? "text-burgundy" : "text-ink-navy"
                          }`}
                        >
                          {p.nombreCompleto}
                        </h2>
                        <p className="text-xs text-ink-navy/70 truncate">
                          {p.codigoOCorreo}
                        </p>
                      </div>
                    </div>

                    {eventoIdFiltro && !estaVetado && (
                      <button
                        type="button"
                        onClick={() => onToggleAsistencia(p.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer ${
                          p.asistio
                            ? "bg-burgundy text-white"
                            : "bg-stone-gray text-ink-navy"
                        }`}
                      >
                        {p.asistio ? "En sala" : "Pendiente"}
                      </button>
                    )}
                  </div>

                  {estaVetado && (
                    <div className="p-2.5 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs space-y-0.5">
                      <p className="font-bold text-burgundy text-[11px] uppercase">
                        Motivo del veto:
                      </p>
                      <p className="text-ink-navy font-medium leading-snug">
                        {p.motivoInactivo || "Sin motivo especificado."}
                      </p>
                    </div>
                  )}

                  <div className="bg-stone-gray/35 rounded-xl p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-ink-navy/80">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-burgundy" />
                        Cursos registrados
                      </span>
                      <span>{idsCursos.length}</span>
                    </div>

                    {nombresCursos.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {nombresCursos.map((nombre, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-white border border-stone-gray text-[11px] font-medium text-ink-navy"
                          >
                            {nombre}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-ink-navy/60">
                        Sin cursos asignados aún
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-stone-gray flex flex-wrap items-center justify-between gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onEditarParticipante?.(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-stone-gray bg-white text-ink-navy font-semibold hover:bg-stone-gray/50 transition cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => onAbrirEstadoParticipante?.(p)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                      estaVetado
                        ? "bg-ink-navy text-white hover:opacity-95"
                        : "bg-burgundy/10 text-burgundy border border-burgundy/30 hover:bg-burgundy hover:text-white"
                    }`}
                  >
                    {estaVetado ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Reactivar
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Vetar
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => solicitarEliminar(p)}
                    disabled={tieneCursos}
                    title={
                      tieneCursos
                        ? "No se puede eliminar porque tiene cursos registrados"
                        : "Eliminar participante"
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl font-semibold transition ${
                      tieneCursos
                        ? "bg-stone-gray/50 text-ink-navy/35 cursor-not-allowed"
                        : "bg-stone-gray/80 text-ink-navy hover:bg-burgundy hover:text-white cursor-pointer"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {participanteAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            onClick={() => setParticipanteAEliminar(null)}
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
          />
          <div className="relative z-10 bg-white w-full max-w-md rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl space-y-4 border border-stone-gray max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
                  Confirmación
                </span>
                <h2 className="text-lg font-bold text-ink-navy mt-1">
                  ¿Eliminar este participante?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setParticipanteAEliminar(null)}
                className="p-1.5 rounded-lg hover:bg-stone-gray/60 cursor-pointer shrink-0"
                aria-label="Cerrar confirmación"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-ink-navy/80">
              Se eliminará permanentemente a{" "}
              <strong className="text-ink-navy">
                {participanteAEliminar.nombreCompleto}
              </strong>{" "}
              ({participanteAEliminar.codigoOCorreo}) del registro, ya que no
              tiene cursos asociados.
            </p>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setParticipanteAEliminar(null)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onEliminarParticipante?.(participanteAEliminar.id);
                  setParticipanteAEliminar(null);
                }}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold text-white bg-burgundy hover:opacity-95 cursor-pointer"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}