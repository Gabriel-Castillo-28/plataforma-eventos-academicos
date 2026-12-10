import { useState } from "react";
import {
  X,
  Plus,
  Calendar,
  CalendarPlus,
  Users,
  UserPlus,
  ClipboardList,
  Info,
} from "lucide-react";

export default function SidebarDrawer({
  isOpen,
  onClose,
  onOpenNuevoEvento,
  onOpenNuevoParticipante,
  onOpenInscribirParticipante,
  onIrAEventos,
  onIrAParticipantes,
  onIrAInscripcion,
  onIrAAcerca,
  rutaActiva = "/",
}) {
  const [crearDesplegado, setCrearDesplegado] = useState(false);

  if (!isOpen) return null;

  const cerrarMenu = () => {
    setCrearDesplegado(false);
    onClose?.();
  };

  const ejecutarYcerrar = (accion) => {
    setCrearDesplegado(false);
    onClose?.();
    accion?.();
  };

  const manejarInscripcion = onIrAInscripcion || onOpenInscribirParticipante;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Fondo oscuro */}
      <div
        onClick={cerrarMenu}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      {/* Panel lateral borgoña */}
      <aside className="relative z-10 w-72 max-w-[85vw] bg-burgundy text-white h-full shadow-2xl p-5 flex flex-col justify-between">
        <div className="space-y-6">
          {/* Cabecera: EA + Eventos Académicos + Panel Operativo + Cerrar */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/15">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center font-extrabold text-sm tracking-wide shrink-0">
                EA
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight truncate">
                  Eventos Académicos
                </p>
                <p className="text-xs text-white/80 leading-tight mt-0.5 truncate">
                  Panel Operativo
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={cerrarMenu}
              aria-label="Cerrar menú"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Botón principal blanco: + Crear */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setCrearDesplegado((prev) => !prev)}
              className="w-full py-2.5 px-4 rounded-xl bg-white text-burgundy font-bold text-sm shadow-sm hover:bg-white/95 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Crear</span>
            </button>

            {crearDesplegado && (
              <div className="bg-black/15 rounded-xl p-1.5 space-y-1 border border-white/15">
                <button
                  type="button"
                  onClick={() => ejecutarYcerrar(onOpenNuevoEvento)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white hover:bg-white/15 transition cursor-pointer text-left"
                >
                  <CalendarPlus className="w-4 h-4 text-white/90 shrink-0" />
                  <span>Nuevo evento</span>
                </button>

                <button
                  type="button"
                  onClick={() => ejecutarYcerrar(onOpenNuevoParticipante)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white hover:bg-white/15 transition cursor-pointer text-left"
                >
                  <UserPlus className="w-4 h-4 text-white/90 shrink-0" />
                  <span>Nuevo participante</span>
                </button>
              </div>
            )}
          </div>

          {/* MENÚ PRINCIPAL */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/70 px-3 mb-2">
              Menú principal
            </p>

            <button
              type="button"
              onClick={() => ejecutarYcerrar(onIrAEventos)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer text-left ${
                rutaActiva === "/"
                  ? "bg-white/20 border border-white/30 text-white"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Eventos</span>
            </button>

            <button
              type="button"
              onClick={() => ejecutarYcerrar(onIrAParticipantes)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer text-left ${
                rutaActiva === "/participantes"
                  ? "bg-white/20 border border-white/30 text-white"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Participantes</span>
            </button>

            <button
              type="button"
              onClick={() => ejecutarYcerrar(manejarInscripcion)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer text-left ${
                rutaActiva === "/inscripcion" ||
                rutaActiva === "/inscripcion/cursos"
                  ? "bg-white/20 border border-white/30 text-white"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>Inscripción</span>
            </button>

            <button
              type="button"
              onClick={() => ejecutarYcerrar(onIrAAcerca)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer text-left ${
                rutaActiva === "/acerca"
                  ? "bg-white/20 border border-white/30 text-white"
                  : "text-white/90 hover:bg-white/10"
              }`}
            >
              <Info className="w-4 h-4 shrink-0" />
              <span>Acerca de</span>
            </button>
          </div>
        </div>

        {/* Pie */}
        <div className="pt-4 border-t border-white/15 text-xs text-white/75">
          React + Tailwind CSS
        </div>
      </aside>
    </div>
  );
}