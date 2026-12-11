import { useState } from "react";
import { X } from "lucide-react";
import { sanearTexto, sanearUrl } from "../../utils/seguridad";

const TIPOS_EVENTO = ["Taller", "Conferencia", "Seminario"];
const FECHA_DEFECTO = "2026-12-09";

function crearEstadoInicial() {
  return {
    titulo: "",
    tituloCorto: "",
    tipo: "Taller",
    fecha: FECHA_DEFECTO,
    horaInicio: "09:00",
    horaFin: "11:00",
    lugar: "",
    lugarCorto: "",
    ponente: "",
    especialidadPonente: "",
    avatarPonente: "",
    imagenEvento: "",
    cupoMaximo: 30,
    descripcion: "",
    activo: true,
  };
}

export default function ModalCrearEvento({ abierto, onCerrar, onCrear }) {
  const [form, setForm] = useState(crearEstadoInicial);
  const [error, setError] = useState("");
  const [abiertoPrevio, setAbiertoPrevio] = useState(false);

  if (abierto && !abiertoPrevio) {
    setForm(crearEstadoInicial());
    setError("");
  }
  if (abierto !== abiertoPrevio) {
    setAbiertoPrevio(abierto);
  }

  if (!abierto) return null;

  const handleChange = (campo) => (e) => {
    const valor =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const tituloSaneado = sanearTexto(form.titulo);
    const tituloCortoSaneado = sanearTexto(form.tituloCorto);
    const lugarSaneado = sanearTexto(form.lugar);
    const lugarCortoSaneado = sanearTexto(form.lugarCorto);

    if (!tituloSaneado || !tituloCortoSaneado) {
      setError("El título y el título corto son obligatorios.");
      return;
    }

    const cupoNum = Number(form.cupoMaximo);
    if (Number.isNaN(cupoNum) || cupoNum < 1) {
      setError("El cupo máximo debe ser al menos 1.");
      return;
    }

    const idGenerado =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? `evt-${crypto.randomUUID().slice(0, 8)}`
        : `evt-${Date.now()}`;

    onCrear?.({
      ...form,
      id: idGenerado,
      titulo: tituloSaneado,
      tituloCorto: tituloCortoSaneado,
      lugar: lugarSaneado || "Por definir",
      lugarCorto: lugarCortoSaneado || lugarSaneado || "Por definir",
      ponente: sanearTexto(form.ponente) || "Por asignar",
      especialidadPonente:
        sanearTexto(form.especialidadPonente) || "Ponente invitado",
      avatarPonente: sanearUrl(form.avatarPonente),
      imagenEvento: sanearUrl(form.imagenEvento),
      descripcion: sanearTexto(form.descripcion),
      cupoMaximo: cupoNum,
      activo: Boolean(form.activo),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div
        onClick={onCerrar}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-white w-full max-w-2xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl border border-stone-gray max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto overflow-x-hidden space-y-4 sm:space-y-5">
        <div className="flex items-start justify-between gap-2.5 border-b border-stone-gray pb-3">
          <div className="min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
              Nuevo evento
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-ink-navy mt-1">
              Registrar evento académico
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="p-1.5 rounded-lg hover:bg-stone-gray/60 text-ink-navy cursor-pointer shrink-0"
            aria-label="Cerrar modal de nuevo evento"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs font-semibold text-burgundy">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Título completo *
              </label>
              <input
                type="text"
                value={form.titulo}
                onChange={handleChange("titulo")}
                placeholder="Ej. Taller de React y Tailwind CSS"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Título corto (tarjeta) *
              </label>
              <input
                type="text"
                value={form.tituloCorto}
                onChange={handleChange("tituloCorto")}
                placeholder="Ej. React y Tailwind"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 sm:gap-3.5">
            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">Tipo</label>
              <select
                value={form.tipo}
                onChange={handleChange("tipo")}
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray bg-white focus:outline-none focus:border-ink-navy text-ink-navy"
              >
                {TIPOS_EVENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">Fecha</label>
              <input
                type="date"
                value={form.fecha}
                onChange={handleChange("fecha")}
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:contents">
              <div className="min-w-0">
                <label className="block font-bold text-ink-navy mb-1">
                  Hora inicio
                </label>
                <input
                  type="time"
                  value={form.horaInicio}
                  onChange={handleChange("horaInicio")}
                  className="w-full min-w-0 px-2.5 sm:px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
                />
              </div>

              <div className="min-w-0">
                <label className="block font-bold text-ink-navy mb-1">
                  Hora fin
                </label>
                <input
                  type="time"
                  value={form.horaFin}
                  onChange={handleChange("horaFin")}
                  className="w-full min-w-0 px-2.5 sm:px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5">
            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">Lugar</label>
              <input
                type="text"
                value={form.lugar}
                onChange={handleChange("lugar")}
                placeholder="Ej. Laboratorio de Cómputo 301"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Lugar corto (tarjeta)
              </label>
              <input
                type="text"
                value={form.lugarCorto}
                onChange={handleChange("lugarCorto")}
                placeholder="Ej. Lab. Cómputo 301"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Cupo máximo
              </label>
              <input
                type="number"
                min={1}
                value={form.cupoMaximo}
                onChange={handleChange("cupoMaximo")}
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Ponente
              </label>
              <input
                type="text"
                value={form.ponente}
                onChange={handleChange("ponente")}
                placeholder="Nombre del ponente"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div className="min-w-0">
              <label className="block font-bold text-ink-navy mb-1">
                Especialidad del ponente
              </label>
              <input
                type="text"
                value={form.especialidadPonente}
                onChange={handleChange("especialidadPonente")}
                placeholder="Ej. Ing. de Sistemas"
                className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-ink-navy mb-1">
              Descripción
            </label>
            <textarea
              rows={3}
              value={form.descripcion}
              onChange={handleChange("descripcion")}
              placeholder="Resumen del temario, objetivos o dinámica del evento..."
              className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 font-semibold text-ink-navy cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={handleChange("activo")}
              className="rounded border-stone-gray text-burgundy focus:ring-burgundy"
            />
            Evento activo al publicarse
          </label>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-3 border-t border-stone-gray">
            <button
              type="button"
              onClick={onCerrar}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-stone-gray font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2 rounded-xl bg-burgundy text-white font-semibold hover:opacity-95 cursor-pointer"
            >
              Crear evento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}