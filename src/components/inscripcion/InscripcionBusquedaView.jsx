import { useMemo, useState } from "react";
import { Home, Search, ShieldAlert, UserCheck } from "lucide-react";
import { obtenerEventoIdsParticipante } from "./SeleccionCursosView";

function getIniciales(nombre = "") {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || "")
    .join("");
}

export default function InscripcionBusquedaView({
  participantes = [],
  eventos = [],
  onSeleccionarParticipante,
  onIrAInicio,
}) {
  const [filtroTexto, setFiltroTexto] = useState("");
  const [filtroEstadoCursos, setFiltroEstadoCursos] = useState("todos");

  const participantesFiltrados = useMemo(() => {
    const q = filtroTexto.trim().toLowerCase();

    return participantes.filter((p) => {
      const idsCursos = obtenerEventoIdsParticipante(p);

      if (filtroEstadoCursos === "sin_curso" && idsCursos.length > 0) {
        return false;
      }
      if (filtroEstadoCursos === "con_cursos" && idsCursos.length === 0) {
        return false;
      }

      if (!q) return true;

      return (
        (p.nombreCompleto || "").toLowerCase().includes(q) ||
        (p.codigoOCorreo || "").toLowerCase().includes(q)
      );
    });
  }, [participantes, filtroTexto, filtroEstadoCursos]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-navy/60">
            Inicio / Inscripción
          </p>
          <h1 className="text-2xl font-bold text-ink-navy">
            Inscripción a eventos y cursos
          </h1>
          <p className="text-xs text-ink-navy/70 mt-0.5">
            Busca un participante por nombre o correo y selecciónalo para
            asignarle uno o más cursos.
          </p>
        </div>

        <button
          type="button"
          onClick={onIrAInicio}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-gray bg-white text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 transition cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          Ir al inicio
        </button>
      </div>

      {/* Buscador y filtros rápidos */}
      <div className="bg-white p-4 rounded-2xl border border-stone-gray flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-navy/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filtroTexto}
            onChange={(e) => setFiltroTexto(e.target.value)}
            placeholder="Buscar participante por nombre o correo..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-gray/40 border border-stone-gray text-xs sm:text-sm text-ink-navy placeholder:text-ink-navy/50 focus:outline-none focus:bg-white focus:border-ink-navy transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: "todos", label: "Todos" },
            { id: "sin_curso", label: "Sin cursos" },
            { id: "con_cursos", label: "Con cursos" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltroEstadoCursos(tab.id)}
              className={`px-3 py-1.5 rounded-full font-semibold transition cursor-pointer ${
                filtroEstadoCursos === tab.id
                  ? "bg-ink-navy text-white"
                  : "bg-stone-gray/60 text-ink-navy/80 hover:bg-stone-gray"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de participantes */}
      <div className="bg-white rounded-2xl border border-stone-gray divide-y divide-stone-gray overflow-hidden">
        {participantesFiltrados.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-navy/70">
            No se encontraron participantes con ese criterio de búsqueda.
          </div>
        ) : (
          participantesFiltrados.map((p) => {
            const idsCursos = obtenerEventoIdsParticipante(p);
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
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm transition ${
                  estaVetado
                    ? "bg-burgundy/[0.06]"
                    : "hover:bg-stone-gray/20"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {fotoUrl ? (
                    <img
                      src={fotoUrl}
                      alt={p.nombreCompleto}
                      className={`w-11 h-11 rounded-full object-cover border shrink-0 ${
                        estaVetado
                          ? "border-burgundy/40 grayscale opacity-75"
                          : "border-stone-gray"
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-full font-bold text-xs flex items-center justify-center border shrink-0 ${
                        estaVetado
                          ? "bg-burgundy/15 text-burgundy border-burgundy/30"
                          : "bg-ink-navy/10 text-ink-navy border-stone-gray"
                      }`}
                    >
                      {getIniciales(p.nombreCompleto) || "P"}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink-navy truncate">
                        {p.nombreCompleto}
                      </p>

                      {estaVetado ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy text-white">
                          <ShieldAlert className="w-3 h-3" />
                          VETADO
                        </span>
                      ) : (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            idsCursos.length > 0
                              ? "bg-ink-navy/10 text-ink-navy"
                              : "bg-burgundy/10 text-burgundy"
                          }`}
                        >
                          {idsCursos.length > 0
                            ? `${idsCursos.length} curso(s)`
                            : "Sin cursos"}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-ink-navy/70 truncate">
                      {p.codigoOCorreo}
                      {nombresCursos.length > 0
                        ? ` · ${nombresCursos.join(", ")}`
                        : ""}
                    </p>

                    {estaVetado && p.motivoInactivo && (
                      <p className="text-xs font-semibold text-burgundy mt-0.5">
                        Motivo: {p.motivoInactivo}
                      </p>
                    )}
                  </div>
                </div>

                {estaVetado ? (
                  <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-burgundy/15 text-burgundy text-xs font-bold shrink-0 cursor-not-allowed">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Ingreso restringido
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSeleccionarParticipante?.(p.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-burgundy text-white text-xs font-semibold hover:opacity-95 transition shrink-0 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Seleccionar
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}