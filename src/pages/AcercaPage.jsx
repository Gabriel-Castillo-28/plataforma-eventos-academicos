import { Home } from "lucide-react";

export default function AcercaPage({ onIrAInicio }) {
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