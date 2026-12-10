import { useMemo, useState } from "react";
import { Check, Home, Save, Search } from "lucide-react";
import { obtenerEventoIdsParticipante } from "./participanteUtils";

const TIPOS_FILTRO = [
  { key: "Todos", label: "Todos" },
  { key: "Taller", label: "Talleres" },
  { key: "Conferencia", label: "Conferencias" },
  { key: "Seminario", label: "Seminarios" },
];

export default function SeleccionCursosView({
  participante,
  eventos = [],
  participantes = [],
  onGuardarInscripciones,
  onVolverBusqueda,
  onIrAInicio,
}) {
  const [tipoFiltro, setTipoFiltro] = useState("Todos");
  const [seleccionadosIds, setSeleccionadosIds] = useState([]);
  const [mensajeEstado, setMensajeEstado] = useState("");
  const [participanteIdPrevio, setParticipanteIdPrevio] = useState(
    participante?.id ?? null
  );

  const participanteIdActual = participante?.id ?? null;
  if (participanteIdActual !== participanteIdPrevio) {
    setParticipanteIdPrevio(participanteIdActual);
    setTipoFiltro("Todos");
    setSeleccionadosIds([]);
    setMensajeEstado("");
  }

  const idsYaInscritos = useMemo(
    () => obtenerEventoIdsParticipante(participante),
    [participante]
  );

  const inscritosPorEvento = useMemo(() => {
    const mapa = {};
    for (const ev of eventos) {
      mapa[ev.id] = 0;
    }
    for (const p of participantes) {
      const ids = obtenerEventoIdsParticipante(p);
      for (const id of ids) {
        if (mapa[id] !== undefined) {
          mapa[id] += 1;
        }
      }
    }
    return mapa;
  }, [eventos, participantes]);

  const cursosDisponibles = useMemo(() => {
    const setYaInscritos = new Set(idsYaInscritos);

    return eventos.filter((ev) => {
      if (ev.activo === false) return false;
      if (setYaInscritos.has(ev.id)) return false;
      if (tipoFiltro !== "Todos" && ev.tipo !== tipoFiltro) return false;
      return true;
    });
  }, [eventos, idsYaInscritos, tipoFiltro]);

  if (!participante) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-stone-gray space-y-3">
        <h1 className="text-xl font-bold text-ink-navy">
          Selecciona un participante primero
        </h1>
        <p className="text-xs text-ink-navy/75">
          Ve a la sección de Inscripción para buscar o elegir a un participante
          antes de asignar cursos.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onVolverBusqueda}
            className="px-4 py-2 rounded-xl bg-burgundy text-white text-xs font-semibold cursor-pointer"
          >
            Buscar participante
          </button>
          <button
            type="button"
            onClick={onIrAInicio}
            className="px-4 py-2 rounded-xl border border-stone-gray text-ink-navy text-xs font-semibold cursor-pointer"
          >
            Ir al inicio
          </button>
        </div>
      </div>
    );
  }

  const toggleSeleccionCurso = (eventoId, tieneCupo, yaMarcado) => {
    if (!tieneCupo && !yaMarcado) return;
    setMensajeEstado("");
    setSeleccionadosIds((prev) =>
      prev.includes(eventoId)
        ? prev.filter((id) => id !== eventoId)
        : [...prev, eventoId]
    );
  };

  const handleGuardarCambios = () => {
    if (seleccionadosIds.length === 0) {
      setMensajeEstado("Selecciona al menos un curso para guardar.");
      return;
    }
    onGuardarInscripciones?.(participante.id, seleccionadosIds);
    setSeleccionadosIds([]);
    setMensajeEstado("Inscripciones guardadas correctamente.");
  };

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-navy/60">
            Inicio / Inscripción / Selección de cursos
          </p>
          <h1 className="text-2xl font-bold text-ink-navy">
            Seleccionar cursos para {participante.nombreCompleto}
          </h1>
          <p className="text-xs text-ink-navy/70 mt-0.5">
            {participante.codigoOCorreo} · Cursos ya inscritos:{" "}
            <strong>{idsYaInscritos.length}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onIrAInicio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-gray bg-white text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Ir al inicio
          </button>

          <button
            type="button"
            onClick={onVolverBusqueda}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ink-navy text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            Buscar participante
          </button>
        </div>
      </div>

      {/* Barra de filtros por tipo */}
      <div className="bg-white p-3.5 rounded-2xl border border-stone-gray flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {TIPOS_FILTRO.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTipoFiltro(item.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                tipoFiltro === item.key
                  ? "bg-ink-navy text-white"
                  : "bg-stone-gray/60 text-ink-navy/80 hover:bg-stone-gray"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-ink-navy/70">
          Cursos disponibles (no inscritos):{" "}
          <strong>{cursosDisponibles.length}</strong>
        </span>
      </div>

      {mensajeEstado && (
        <div className="p-3 rounded-xl bg-white border border-burgundy/40 text-xs font-semibold text-burgundy">
          {mensajeEstado}
        </div>
      )}

      {/* Tabla de cursos disponibles */}
      <div className="bg-white rounded-2xl border border-stone-gray overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-gray/40 border-b border-stone-gray text-ink-navy font-bold">
                <th className="py-3 px-4">Curso / Evento</th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-3">Fecha y horario</th>
                <th className="py-3 px-3">Lugar</th>
                <th className="py-3 px-3 text-center">Inscritos / Cupo</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-gray">
              {cursosDisponibles.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 px-4 text-center text-ink-navy/70"
                  >
                    No hay cursos disponibles en este filtro en los que el
                    participante aún no esté inscrito.
                  </td>
                </tr>
              ) : (
                cursosDisponibles.map((ev) => {
                  const inscritosBase = inscritosPorEvento[ev.id] || 0;
                  const estaSeleccionado = seleccionadosIds.includes(ev.id);
                  const inscritosProyectados =
                    inscritosBase + (estaSeleccionado ? 1 : 0);
                  const cupoMax = Number(ev.cupoMaximo) || 0;
                  const tieneCupo = inscritosBase < cupoMax;

                  return (
                    <tr
                      key={ev.id}
                      className={`transition ${
                        estaSeleccionado
                          ? "bg-burgundy/5"
                          : "hover:bg-stone-gray/25"
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-ink-navy">
                        {ev.titulo}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy text-white">
                          {ev.tipo}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-ink-navy/80 whitespace-nowrap">
                        {ev.fecha} · {ev.horaInicio} - {ev.horaFin} h
                      </td>
                      <td className="py-3 px-3 text-ink-navy/80">
                        {ev.lugarCorto || ev.lugar}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-semibold ${
                            !tieneCupo && !estaSeleccionado
                              ? "bg-burgundy/15 text-burgundy"
                              : "bg-stone-gray/60 text-ink-navy"
                          }`}
                        >
                          {inscritosProyectados} / {cupoMax}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {!tieneCupo && !estaSeleccionado ? (
                          <span className="px-3 py-1.5 rounded-lg bg-stone-gray/70 text-ink-navy/50 font-semibold inline-block">
                            Sin cupo
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              toggleSeleccionCurso(
                                ev.id,
                                tieneCupo,
                                estaSeleccionado
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                              estaSeleccionado
                                ? "bg-ink-navy text-white"
                                : "bg-burgundy/10 text-burgundy border border-burgundy/30 hover:bg-burgundy hover:text-white"
                            }`}
                          >
                            {estaSeleccionado && <Check className="w-3.5 h-3.5" />}
                            {estaSeleccionado ? "Seleccionado" : "Seleccionar"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pie de tabla solo con Guardar cambios */}
        <div className="p-4 bg-stone-gray/25 border-t border-stone-gray flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-ink-navy/80">
            Cursos seleccionados: <strong>{seleccionadosIds.length}</strong>
          </div>

          <button
            type="button"
            onClick={handleGuardarCambios}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-burgundy text-white font-semibold hover:opacity-95 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}