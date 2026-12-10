import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  ArrowLeft,
  Home,
  Pencil,
  Trash2,
  BookOpen,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { MOCK_EVENTOS, MOCK_PARTICIPANTES } from "./data/mockData";
import {
  obtenerEventos,
  obtenerParticipantes,
  crearEventoApi,
  actualizarEventoApi,
  crearParticipanteApi,
  actualizarParticipanteApi,
  eliminarParticipanteApi,
  normalizarParticipante,
} from "./services/api";
import SidebarDrawer from "./components/layout/SidebarDrawer";
import ModalCrearEvento from "./components/eventos/ModalCrearEvento";
import ModalCrearParticipante from "./components/participantes/ModalCrearParticipante";
import ModalEditarParticipante from "./components/participantes/ModalEditarParticipante";
import ModalEstadoParticipante from "./components/participantes/ModalEstadoParticipante";
import InscripcionBusquedaView from "./components/inscripcion/InscripcionBusquedaView";
import SeleccionCursosView, {
  obtenerEventoIdsParticipante,
} from "./components/inscripcion/SeleccionCursosView";
import EventosPage from "./pages/EventosPage";

function getIniciales(nombre = "") {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || "")
    .join("");
}

function ParticipantesView({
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

    // Priorizar los últimos inscritos a un curso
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
      {/* Cabecera */}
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

      {/* Buscador de participantes */}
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

      {/* Cuadrícula de Cards (máximo 12) */}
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
                  {/* Franja de alerta superior si está vetado */}
                  {estaVetado && (
                    <div className="-mx-4 -mt-4 px-4 py-1.5 bg-burgundy text-white text-[11px] font-extrabold tracking-wide uppercase flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Participante vetado · Acceso denegado
                      </span>
                    </div>
                  )}

                  {/* Cabecera de la card */}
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

                  {/* Recuadro destacado con el motivo del veto */}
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

                  {/* Cursos asociados */}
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

                {/* Pie de card: Editar / Vetar o Reactivar / Eliminar */}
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

      {/* Modal de confirmación previo para eliminar participante (cuando cumple condiciones) */}
      {participanteAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setParticipanteAEliminar(null)}
            className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
          />
          <div className="relative z-10 bg-white w-full max-w-md rounded-2xl p-6 shadow-xl space-y-4 border border-stone-gray">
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
                className="p-1.5 rounded-lg hover:bg-stone-gray/60 cursor-pointer"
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

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setParticipanteAEliminar(null)}
                className="px-4 py-2 rounded-xl border border-stone-gray text-xs font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onEliminarParticipante?.(participanteAEliminar.id);
                  setParticipanteAEliminar(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-burgundy hover:opacity-95 cursor-pointer"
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

function AcercaPlaceholder({ onIrAInicio }) {
  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-navy/60">
            Inicio / Acerca de
          </p>
          <h1 className="text-2xl font-bold text-ink-navy">
            Acerca del Proyecto
          </h1>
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

      <div className="bg-white rounded-2xl p-6 border border-stone-gray space-y-2">
        <p className="text-sm text-ink-navy/80">
          Plataforma web para la gestión de eventos académicos y control de
          asistencia en sala, desarrollada con React y Tailwind CSS.
        </p>
      </div>
    </div>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [notifAbierta, setNotifAbierta] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [eventos, setEventos] = useState(MOCK_EVENTOS);
  const [participantes, setParticipantes] = useState(() =>
    MOCK_PARTICIPANTES.map(normalizarParticipante)
  );
  const [errorApi, setErrorApi] = useState("");
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
  const [modalCrearParticipanteAbierto, setModalCrearParticipanteAbierto] =
    useState(false);
  const [participanteEditando, setParticipanteEditando] = useState(null);
  const [participanteEstadoModal, setParticipanteEstadoModal] = useState(null);
  const [eventoIdFiltro, setEventoIdFiltro] = useState(null);
  const [rangoInicialEventos, setRangoInicialEventos] = useState("hoy");
  const [participanteSeleccionadoId, setParticipanteSeleccionadoId] =
    useState(null);

  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        const [evs, parts] = await Promise.all([
          obtenerEventos(),
          obtenerParticipantes(),
        ]);
        if (!activo) return;
        setEventos(evs);
        setParticipantes(parts);
        setErrorApi("");
      } catch {
        if (!activo) return;
        setErrorApi(
          "No se pudo conectar con json-bd (http://localhost:3001). Mostrando datos locales; inicia el servidor con `npm run json-bd`."
        );
      }
    }

    cargarDatos();
    return () => {
      activo = false;
    };
  }, []);

  const participanteActual =
    participantes.find((p) => p.id === participanteSeleccionadoId) || null;

  const handleToggleAsistencia = async (participanteId) => {
    const actual = participantes.find((p) => p.id === participanteId);
    if (!actual) return;
    const nuevoAsistio = !actual.asistio;

    setParticipantes((prev) =>
      prev.map((p) =>
        p.id === participanteId ? { ...p, asistio: nuevoAsistio } : p
      )
    );

    try {
      await actualizarParticipanteApi(participanteId, { asistio: nuevoAsistio });
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleEstadoEvento = async (eventoId) => {
    const actual = eventos.find((ev) => ev.id === eventoId);
    if (!actual) return;
    const nuevoActivo = actual.activo === false ? true : false;

    setEventos((prev) =>
      prev.map((ev) =>
        ev.id === eventoId ? { ...ev, activo: nuevoActivo } : ev
      )
    );

    try {
      await actualizarEventoApi(eventoId, { activo: nuevoActivo });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditarEvento = async (eventoActualizado) => {
    const limpio = { ...eventoActualizado, id: eventoActualizado.id };
    setEventos((prev) =>
      prev.map((ev) => (ev.id === limpio.id ? limpio : ev))
    );

    try {
      await actualizarEventoApi(limpio.id, limpio);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBuscarTop = (e) => {
    const valor = e.target.value;
    setBusqueda(valor);
    if (valor.trim() !== "") {
      setRangoInicialEventos("hoy");
      navigate("/");
    }
  };

  const handleCrearEvento = async (nuevoEvento) => {
    setModalCrearAbierto(false);
    try {
      const guardado = await crearEventoApi(nuevoEvento);
      setEventos((prev) => [guardado, ...prev]);
    } catch {
      setEventos((prev) => [nuevoEvento, ...prev]);
    }
  };

  const handleCrearParticipante = async (nuevoParticipante) => {
    setModalCrearParticipanteAbierto(false);
    const base = normalizarParticipante({
      ...nuevoParticipante,
      eventoIds: [],
      eventoId: null,
      asistio: false,
      activo: true,
      motivoInactivo: "",
      ultimaInscripcionAt: 0,
    });

    try {
      const creado = await crearParticipanteApi(base);
      setParticipantes((prev) => [creado, ...prev]);
      setParticipanteSeleccionadoId(creado.id);
      navigate("/inscripcion/cursos");
    } catch {
      setParticipantes((prev) => [base, ...prev]);
      setParticipanteSeleccionadoId(base.id);
      navigate("/inscripcion/cursos");
    }
  };

  const handleGuardarEdicionParticipante = async (participanteActualizado) => {
    setParticipantes((prev) =>
      prev.map((p) =>
        p.id === participanteActualizado.id ? participanteActualizado : p
      )
    );
    setParticipanteEditando(null);

    try {
      await actualizarParticipanteApi(participanteActualizado.id, {
        nombreCompleto: participanteActualizado.nombreCompleto,
        codigoOCorreo: participanteActualizado.codigoOCorreo,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmarEstadoParticipante = async (
    participanteId,
    { activo, motivoInactivo }
  ) => {
    setParticipantes((prev) =>
      prev.map((p) =>
        p.id === participanteId ? { ...p, activo, motivoInactivo } : p
      )
    );
    setParticipanteEstadoModal(null);

    try {
      await actualizarParticipanteApi(participanteId, {
        activo,
        motivoInactivo,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEliminarParticipante = async (participanteId) => {
    const objetivo = participantes.find((p) => p.id === participanteId);
    if (!objetivo || obtenerEventoIdsParticipante(objetivo).length > 0) return;

    setParticipantes((prev) => prev.filter((p) => p.id !== participanteId));

    try {
      await eliminarParticipanteApi(participanteId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeleccionarParticipanteParaCursos = (participanteId) => {
    const target = participantes.find((p) => p.id === participanteId);
    if (target?.activo === false) return;
    setParticipanteSeleccionadoId(participanteId);
    navigate("/inscripcion/cursos");
  };

  const handleGuardarInscripciones = async (participanteId, nuevosEventoIds) => {
    const objetivo = participantes.find((p) => p.id === participanteId);
    if (!objetivo || objetivo.activo === false) return;

    const ahora = Date.now();
    const actuales = obtenerEventoIdsParticipante(objetivo);
    const combinados = Array.from(new Set([...actuales, ...nuevosEventoIds]));
    const cambios = {
      eventoIds: combinados,
      eventoId: combinados[0] ?? objetivo.eventoId ?? null,
      ultimaInscripcionAt: ahora,
    };

    setParticipantes((prev) =>
      prev.map((p) => (p.id === participanteId ? { ...p, ...cambios } : p))
    );

    try {
      await actualizarParticipanteApi(participanteId, cambios);
    } catch (err) {
      console.error(err);
    }
  };

  const handleIrAParticipantesEvento = (eventoId) => {
    setEventoIdFiltro(eventoId ?? null);
    navigate("/participantes");
  };

  const handleVolverATodosLosEventos = () => {
    setEventoIdFiltro(null);
    setRangoInicialEventos("todos");
    navigate("/");
  };

  const irAInicio = () => {
    setRangoInicialEventos("hoy");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-stone-gray text-ink-navy">
      {/* Barra superior con menú, barra de búsqueda y notificaciones */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-gray px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMenuAbierto(true)}
          className="flex items-center gap-3 px-2.5 py-1.5 rounded-xl hover:bg-stone-gray/60 transition cursor-pointer shrink-0"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5 text-ink-navy" />
          <span className="font-bold text-sm sm:text-base text-ink-navy">
            Gestión de Eventos Académicos
          </span>
        </button>

        {/* Derecha: Buscar + Campana de notificaciones */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="relative w-40 sm:w-64 md:w-96 lg:w-[28rem]">
            <Search className="w-4 h-4 text-ink-navy/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={handleBuscarTop}
              placeholder="Buscar"
              aria-label="Buscar eventos"
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-stone-gray/40 border border-stone-gray text-xs sm:text-sm text-ink-navy placeholder:text-ink-navy/50 focus:outline-none focus:bg-white focus:border-ink-navy transition"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifAbierta((prev) => !prev)}
              aria-label="Notificaciones"
              className="p-2 rounded-xl border border-stone-gray bg-white hover:bg-stone-gray/50 text-ink-navy transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            {notifAbierta && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-stone-gray shadow-lg p-4 z-40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-ink-navy">
                    Notificaciones
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifAbierta(false)}
                    className="text-[11px] font-semibold text-burgundy hover:underline cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
                <p className="text-xs text-ink-navy/70">
                  Sin notificaciones nuevas por el momento.
                </p>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Menú lateral desplegable */}
      <SidebarDrawer
        isOpen={menuAbierto}
        onClose={() => setMenuAbierto(false)}
        rutaActiva={pathname}
        onOpenNuevoEvento={() => {
          navigate("/");
          setModalCrearAbierto(true);
        }}
        onOpenNuevoParticipante={() => setModalCrearParticipanteAbierto(true)}
        onIrAEventos={irAInicio}
        onIrAParticipantes={() => {
          setEventoIdFiltro(null);
          navigate("/participantes");
        }}
        onIrAInscripcion={() => navigate("/inscripcion")}
        onIrAAcerca={() => navigate("/acerca")}
      />

      {/* Área principal */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-4">
        {errorApi && (
          <div className="p-3 rounded-xl bg-white border border-burgundy/40 text-xs font-semibold text-burgundy flex items-center justify-between gap-2">
            <span>{errorApi}</span>
            <button
              type="button"
              onClick={() => setErrorApi("")}
              className="underline cursor-pointer shrink-0"
            >
              Ocultar
            </button>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <EventosPage
                eventos={eventos}
                participantes={participantes}
                busqueda={busqueda}
                rangoInicial={rangoInicialEventos}
                onToggleAsistencia={handleToggleAsistencia}
                onToggleEstadoEvento={handleToggleEstadoEvento}
                onEditarEvento={handleEditarEvento}
                onIrAParticipantesEvento={handleIrAParticipantesEvento}
              />
            }
          />
          <Route
            path="/participantes"
            element={
              <ParticipantesView
                participantes={participantes}
                eventos={eventos}
                eventoIdFiltro={eventoIdFiltro}
                onVolverATodosLosEventos={handleVolverATodosLosEventos}
                onToggleAsistencia={handleToggleAsistencia}
                onEditarParticipante={(p) => setParticipanteEditando(p)}
                onAbrirEstadoParticipante={(p) =>
                  setParticipanteEstadoModal(p)
                }
                onEliminarParticipante={handleEliminarParticipante}
                onIrAInicio={irAInicio}
              />
            }
          />
          <Route
            path="/inscripcion"
            element={
              <InscripcionBusquedaView
                participantes={participantes}
                eventos={eventos}
                onSeleccionarParticipante={
                  handleSeleccionarParticipanteParaCursos
                }
                onIrAInicio={irAInicio}
              />
            }
          />
          <Route
            path="/inscripcion/cursos"
            element={
              <SeleccionCursosView
                participante={participanteActual}
                eventos={eventos}
                participantes={participantes}
                onGuardarInscripciones={handleGuardarInscripciones}
                onVolverBusqueda={() => navigate("/inscripcion")}
                onIrAInicio={irAInicio}
              />
            }
          />
          <Route
            path="/acerca"
            element={<AcercaPlaceholder onIrAInicio={irAInicio} />}
          />
        </Routes>
      </main>

      {/* Modal para crear un evento nuevo */}
      <ModalCrearEvento
        abierto={modalCrearAbierto}
        onCerrar={() => setModalCrearAbierto(false)}
        onCrear={handleCrearEvento}
      />

      {/* Modal para crear un participante nuevo */}
      <ModalCrearParticipante
        abierto={modalCrearParticipanteAbierto}
        onCerrar={() => setModalCrearParticipanteAbierto(false)}
        onCrear={handleCrearParticipante}
      />

      {/* Modal para editar un participante existente */}
      <ModalEditarParticipante
        abierto={Boolean(participanteEditando)}
        participante={participanteEditando}
        onCerrar={() => setParticipanteEditando(null)}
        onGuardar={handleGuardarEdicionParticipante}
      />

      {/* Modal para vetar o reactivar un participante con motivo */}
      <ModalEstadoParticipante
        abierto={Boolean(participanteEstadoModal)}
        participante={participanteEstadoModal}
        onCerrar={() => setParticipanteEstadoModal(null)}
        onConfirmarEstado={handleConfirmarEstadoParticipante}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}