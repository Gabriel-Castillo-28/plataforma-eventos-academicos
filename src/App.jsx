import { useEffect, useState } from "react";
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
} from "lucide-react";
import { MOCK_EVENTOS, MOCK_PARTICIPANTES } from "./data/mockData";
import {
  obtenerEventos,
  obtenerParticipantes,
  crearEventoApi,
  actualizarEventoApi,
  eliminarEventoApi,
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
import ParticipantesView from "./components/participantes/ParticipantesView";
import InscripcionBusquedaView from "./components/inscripcion/InscripcionBusquedaView";
import SeleccionCursosView from "./components/inscripcion/SeleccionCursosView";
import { obtenerEventoIdsParticipante } from "./components/inscripcion/participanteUtils";
import EventosPage from "./pages/EventosPage";
import AcercaPage from "./pages/AcercaPage";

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

  const handleEliminarEvento = async (eventoId) => {
    const tieneInscritos = participantes.some((p) =>
      obtenerEventoIdsParticipante(p).includes(eventoId)
    );
    if (tieneInscritos) return;

    setEventos((prev) => prev.filter((ev) => ev.id !== eventoId));

    try {
      await eliminarEventoApi(eventoId);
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
      <header className="sticky top-0 z-30 bg-burgundy text-white border-b border-burgundy px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setMenuAbierto(true)}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-white/10 transition cursor-pointer shrink-0"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5 text-white" />
          <span className="hidden lg:inline font-bold text-base text-white">
            Gestión de Eventos Académicos
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 flex-1 lg:flex-initial justify-end">
          <div className="relative flex-1 max-w-xs sm:max-w-sm lg:w-[28rem] lg:max-w-none">
            <Search className="w-4 h-4 text-white/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={handleBuscarTop}
              placeholder="Buscar"
              aria-label="Buscar eventos"
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 rounded-xl bg-white/15 border border-white/25 text-xs sm:text-sm text-white placeholder:text-white/70 focus:outline-none focus:bg-white/20 focus:border-white transition"
            />
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setNotifAbierta((prev) => !prev)}
              aria-label="Notificaciones"
              className="p-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            {notifAbierta && (
              <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white text-ink-navy rounded-2xl border border-stone-gray shadow-lg p-4 z-40 space-y-2">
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

      <main className="max-w-7xl mx-auto p-3 sm:p-6 space-y-4">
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
                onEliminarEvento={handleEliminarEvento}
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
            element={<AcercaPage onIrAInicio={irAInicio} />}
          />
        </Routes>
      </main>

      <ModalCrearEvento
        abierto={modalCrearAbierto}
        onCerrar={() => setModalCrearAbierto(false)}
        onCrear={handleCrearEvento}
      />

      <ModalCrearParticipante
        abierto={modalCrearParticipanteAbierto}
        onCerrar={() => setModalCrearParticipanteAbierto(false)}
        onCrear={handleCrearParticipante}
      />

      <ModalEditarParticipante
        abierto={Boolean(participanteEditando)}
        participante={participanteEditando}
        onCerrar={() => setParticipanteEditando(null)}
        onGuardar={handleGuardarEdicionParticipante}
      />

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
