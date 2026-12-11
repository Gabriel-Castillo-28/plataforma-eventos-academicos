import {useMemo, useState } from "react";
import {
  Users,
  Pencil,
  Power,
  RotateCcw,
  Trash2,
  CheckCircle2,
  X,
} from "lucide-react";
import EventCard from "../components/eventos/EventCard";
import ModalEditarEvento from "../components/eventos/ModalEditarEvento";
import { obtenerFechaHoyISO } from "../utils/seguridad";

function diferenciaDias(fechaISO) {
  const hoyISO = obtenerFechaHoyISO();
  const base = new Date(`${hoyISO}T00:00:00`);
  const objetivo = new Date(`${fechaISO}T00:00:00`);
  const diffMs = objetivo - base;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export default function EventosPage({
  eventos,
  participantes,
  busqueda = "",
  rangoInicial = "hoy",
  onToggleAsistencia,
  onToggleEstadoEvento,
  onEditarEvento,
  onEliminarEvento,
  onIrAParticipantesEvento,
}) {
  const [rangoTiempo, setRangoTiempo] = useState(rangoInicial);
  const [rangoAnterior, setRangoAnterior] = useState(rangoInicial);
  const [tipoFiltro, setTipoFiltro] = useState("Todos");

  if (rangoInicial !== rangoAnterior) {
    setRangoAnterior(rangoInicial);
    setRangoTiempo(rangoInicial);
  }

  const [eventoSeleccionado, setEventoSeleccionado] = useState(null);
  const [eventoACambiarEstado, setEventoACambiarEstado] = useState(null);
  const [eventoAEditar, setEventoAEditar] = useState(null);
  const [eventoAEliminar, setEventoAEliminar] = useState(null);

  const estadisticasPorEvento = useMemo(() => {
    const mapa = {};
    for (const ev of eventos) {
      const inscritosEv = participantes.filter((p) => {
        const ids = Array.isArray(p.eventoIds)
          ? p.eventoIds
          : p.eventoId
            ? [p.eventoId]
            : [];
        return ids.includes(ev.id) || p.eventoId === ev.id;
      });
      const enSalaEv = inscritosEv.filter((p) => p.asistio).length;
      mapa[ev.id] = {
        enSala: enSalaEv,
        totalInscritos: inscritosEv.length,
        lista: inscritosEv,
      };
    }
    return mapa;
  }, [eventos, participantes]);

  const conteosRango = useMemo(() => {
    let hoy = 0;
    let tresDias = 0;
    let sieteDias = 0;

    for (const ev of eventos) {
      if (ev.activo === false) continue;
      const diff = diferenciaDias(ev.fecha);
      if (diff === 0) hoy++;
      if (diff >= 0 && diff <= 3) tresDias++;
      if (diff >= 0 && diff <= 7) sieteDias++;
    }

    return { hoy, tresDias, sieteDias, todos: eventos.length };
  }, [eventos]);

  const eventosFiltrados = useMemo(() => {
    return eventos.filter((ev) => {
      const estaActivo = ev.activo !== false;
      if (rangoTiempo !== "todos" && !estaActivo) return false;

      const diff = diferenciaDias(ev.fecha);

      if (rangoTiempo === "hoy" && diff !== 0) return false;
      if (rangoTiempo === "3dias" && (diff < 0 || diff > 3)) return false;
      if (rangoTiempo === "7dias" && (diff < 0 || diff > 7)) return false;

      if (tipoFiltro !== "Todos" && ev.tipo !== tipoFiltro) return false;

      if (busqueda.trim() !== "") {
        const q = busqueda.toLowerCase();
        const coincide =
          ev.titulo.toLowerCase().includes(q) ||
          ev.tituloCorto.toLowerCase().includes(q) ||
          ev.ponente.toLowerCase().includes(q) ||
          ev.lugar.toLowerCase().includes(q) ||
          ev.lugarCorto.toLowerCase().includes(q);
        if (!coincide) return false;
      }

      return true;
    });
  }, [eventos, rangoTiempo, tipoFiltro, busqueda]);

  const esVistaLista = rangoTiempo === "todos";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-ink-navy/60">Inicio / Eventos</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink-navy">
          Gestión de Eventos Académicos
        </h1>
      </div>

      {/* Filtros de tiempo + botón destacado "Todos los eventos" */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-stone-gray shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRangoTiempo("hoy")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              rangoTiempo === "hoy"
                ? "bg-ink-navy text-white"
                : "text-ink-navy/80 hover:bg-stone-gray/60"
            }`}
          >
            Hoy ({conteosRango.hoy})
          </button>

          <button
            type="button"
            onClick={() => setRangoTiempo("3dias")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              rangoTiempo === "3dias"
                ? "bg-ink-navy text-white"
                : "text-ink-navy/80 hover:bg-stone-gray/60"
            }`}
          >
            Próximos 3 días ({conteosRango.tresDias})
          </button>

          <button
            type="button"
            onClick={() => setRangoTiempo("7dias")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              rangoTiempo === "7dias"
                ? "bg-ink-navy text-white"
                : "text-ink-navy/80 hover:bg-stone-gray/60"
            }`}
          >
            Próximos 7 días ({conteosRango.sieteDias})
          </button>

          <button
            type="button"
            onClick={() => setRangoTiempo("todos")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
              rangoTiempo === "todos"
                ? "bg-burgundy text-white ring-2 ring-burgundy/30"
                : "bg-burgundy/10 text-burgundy border border-burgundy/30 hover:bg-burgundy hover:text-white"
            }`}
          >
            Todos los eventos ({conteosRango.todos})
          </button>
        </div>

        {/* Filtros por tipo */}
        <div className="flex flex-wrap items-center gap-1.5">
          {["Todos", "Taller", "Conferencia", "Seminario"].map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setTipoFiltro(tipo)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                tipoFiltro === tipo
                  ? "bg-ink-navy text-white"
                  : "bg-stone-gray/60 text-ink-navy/80 hover:bg-stone-gray"
              }`}
            >
              {tipo === "Todos" ? "Todos" : `${tipo}es`}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido: Cards para Hoy/3 días/7 días o Lista para "Todos los eventos" */}
      {eventosFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-stone-gray text-sm text-ink-navy/70">
          No hay eventos que coincidan con el filtro seleccionado.
        </div>
      ) : !esVistaLista ? (
        <section className="bg-white rounded-3xl p-4 sm:p-6 border border-stone-gray/80 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-stretch">
            {eventosFiltrados.map((ev) => {
              const stats = estadisticasPorEvento[ev.id] || {
                enSala: 0,
                totalInscritos: 0,
              };
              return (
                <div key={ev.id} className="w-full max-w-xs mx-auto flex">
                  <EventCard
                    evento={ev}
                    enSala={stats.enSala}
                    totalInscritos={stats.totalInscritos}
                    onVerDetalles={setEventoSeleccionado}
                    onEditarEvento={setEventoAEditar}
                    onSolicitarCambioEstado={setEventoACambiarEstado}
                  />
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-gray divide-y divide-stone-gray overflow-hidden">
          {eventosFiltrados.map((ev) => {
            const estaActivo = ev.activo !== false;
            const stats = estadisticasPorEvento[ev.id] || {
              enSala: 0,
              totalInscritos: 0,
            };
            const puedeEliminar = stats.totalInscritos === 0;

            return (
              <div
                key={ev.id}
                className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition ${
                  estaActivo
                    ? "hover:bg-stone-gray/25"
                    : "bg-stone-gray/25 opacity-70"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy text-white">
                      {ev.tipo}
                    </span>
                    {!estaActivo && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ink-navy/15 text-ink-navy">
                        Inactivo
                      </span>
                    )}
                    <h3 className="font-bold text-ink-navy truncate">
                      {ev.titulo}
                    </h3>
                  </div>
                  <p className="text-xs text-ink-navy/70">
                    {ev.fecha} · {ev.horaInicio} - {ev.horaFin} h · {ev.lugar} ·{" "}
                    <span className="font-medium">{ev.ponente}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-gray/60 text-ink-navy">
                    En sala: <strong>{stats.enSala}</strong>/{stats.totalInscritos}
                  </span>

                  <button
                    type="button"
                    onClick={() => onIrAParticipantesEvento(ev.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Inscritos
                  </button>

                  <button
                    type="button"
                    onClick={() => setEventoAEditar(ev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>

                  {estaActivo ? (
                    <button
                      type="button"
                      onClick={() => setEventoACambiarEstado(ev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-burgundy text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                    >
                      <Power className="w-3.5 h-3.5" />
                      Desactivar
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEventoACambiarEstado(ev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ink-navy text-white text-xs font-semibold hover:opacity-95 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reactivar
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!puedeEliminar}
                    onClick={() => {
                      if (puedeEliminar) {
                        setEventoAEliminar(ev);
                      }
                    }}
                    title={
                      puedeEliminar
                        ? "Eliminar evento"
                        : `No se puede eliminar: tiene ${stats.totalInscritos} inscrito(s)`
                    }
                    aria-label={
                      puedeEliminar
                        ? `Eliminar ${ev.titulo}`
                        : `No se puede eliminar ${ev.titulo}, tiene inscritos`
                    }
                    className={`p-2 rounded-lg border transition ${
                      puedeEliminar
                        ? "border-burgundy/35 bg-burgundy/10 text-burgundy hover:bg-burgundy hover:text-white cursor-pointer"
                        : "border-stone-gray bg-stone-gray/30 text-ink-navy/35 cursor-not-allowed"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de confirmación para Desactivar / Reactivar evento */}
      {eventoACambiarEstado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEventoACambiarEstado(null)}
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
          />
          <div className="relative z-10 bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4 border border-stone-gray">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
                  Confirmación
                </span>
                <h2 className="text-lg font-bold text-ink-navy mt-1">
                  {eventoACambiarEstado.activo !== false
                    ? "¿Desactivar este evento?"
                    : "¿Reactivar este evento?"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEventoACambiarEstado(null)}
                className="p-1.5 rounded-lg hover:bg-stone-gray/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-ink-navy/80">
              {eventoACambiarEstado.activo !== false ? (
                <>
                  El evento{" "}
                  <strong className="text-ink-navy">
                    {eventoACambiarEstado.titulo}
                  </strong>{" "}
                  pasará a estado <strong>Inactivo</strong> sin eliminarse del
                  registro.
                </>
              ) : (
                <>
                  El evento{" "}
                  <strong className="text-ink-navy">
                    {eventoACambiarEstado.titulo}
                  </strong>{" "}
                  volverá a estar <strong>Activo</strong>.
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEventoACambiarEstado(null)}
                className="px-4 py-2 rounded-xl border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleEstadoEvento(eventoACambiarEstado.id);
                  setEventoACambiarEstado(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold text-white hover:opacity-95 cursor-pointer ${
                  eventoACambiarEstado.activo !== false
                    ? "bg-burgundy"
                    : "bg-ink-navy"
                }`}
              >
                {eventoACambiarEstado.activo !== false
                  ? "Sí, desactivar"
                  : "Sí, reactivar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmación para Eliminar evento (solo si no tiene inscritos) */}
      {eventoAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEventoAEliminar(null)}
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
          />
          <div className="relative z-10 bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4 border border-stone-gray">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
                  Eliminar evento
                </span>
                <h2 className="text-lg font-bold text-ink-navy mt-1">
                  ¿Eliminar este evento?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEventoAEliminar(null)}
                className="p-1.5 rounded-lg hover:bg-stone-gray/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(estadisticasPorEvento[eventoAEliminar.id]?.totalInscritos || 0) >
            0 ? (
              <p className="text-sm text-burgundy font-medium">
                Este evento tiene{" "}
                <strong>
                  {estadisticasPorEvento[eventoAEliminar.id].totalInscritos}
                </strong>{" "}
                participante(s) inscrito(s) y no puede eliminarse mientras
                tenga inscritos.
              </p>
            ) : (
              <p className="text-sm text-ink-navy/80">
                Se eliminará permanentemente el evento{" "}
                <strong className="text-ink-navy">
                  {eventoAEliminar.titulo}
                </strong>{" "}
                (no tiene inscritos).
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEventoAEliminar(null)}
                className="px-4 py-2 rounded-xl border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
              >
                Cancelar
              </button>

              {(estadisticasPorEvento[eventoAEliminar.id]?.totalInscritos ||
                0) === 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onEliminarEvento?.(eventoAEliminar.id);
                    setEventoAEliminar(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-burgundy text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                >
                  Sí, eliminar
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de edición de evento (el id nunca se modifica) */}
      {eventoAEditar && (
        <ModalEditarEvento
          evento={eventoAEditar}
          totalInscritos={
            estadisticasPorEvento[eventoAEditar.id]?.totalInscritos || 0
          }
          onCerrar={() => setEventoAEditar(null)}
          onGuardar={(datosEditados) => {
            onEditarEvento?.({ ...datosEditados, id: eventoAEditar.id });
            setEventoAEditar(null);
          }}
        />
      )}

      {/* Modal rápido de Detalles y control "En sala" */}
      {eventoSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setEventoSeleccionado(null)}
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
          />
          <div className="relative z-10 bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy text-white">
                  {eventoSeleccionado.tipo}
                </span>
                <h2 className="text-xl font-bold text-ink-navy mt-1">
                  {eventoSeleccionado.titulo}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEventoSeleccionado(null)}
                className="p-1.5 rounded-lg hover:bg-stone-gray/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-ink-navy/80">
              {eventoSeleccionado.descripcion}
            </p>

            <div className="text-xs text-ink-navy/75 space-y-1 bg-stone-gray/40 p-3 rounded-xl">
              <p>
                <strong>Fecha y hora:</strong> {eventoSeleccionado.fecha} (
                {eventoSeleccionado.horaInicio} - {eventoSeleccionado.horaFin} h)
              </p>
              <p>
                <strong>Lugar:</strong> {eventoSeleccionado.lugar}
              </p>
              <p>
                <strong>Ponente:</strong> {eventoSeleccionado.ponente} (
                {eventoSeleccionado.especialidadPonente})
              </p>
              <p>
                <strong>Cupo máximo:</strong> {eventoSeleccionado.cupoMaximo}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-ink-navy">
                Control de asistencia en sala
              </h3>
              {(estadisticasPorEvento[eventoSeleccionado.id]?.lista || []).map(
                (p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-stone-gray text-xs"
                  >
                    <div>
                      <p className="font-semibold text-ink-navy">
                        {p.nombreCompleto}
                      </p>
                      <p className="text-ink-navy/60">{p.codigoOCorreo}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleAsistencia(p.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                        p.asistio
                          ? "bg-ink-navy text-white"
                          : "bg-stone-gray/70 text-ink-navy hover:bg-stone-gray"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {p.asistio ? "En sala" : "Marcar ingreso"}
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}