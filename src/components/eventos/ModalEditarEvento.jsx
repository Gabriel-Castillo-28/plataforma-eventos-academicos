import { useEffect, useState } from "react";
import { X } from "lucide-react";

const TIPOS_EVENTO = ["Taller", "Conferencia", "Seminario"];

export default function ModalEditarEvento({
  evento,
  totalInscritos = 0,
  onCerrar,
  onGuardar,
}) {
  const [form, setForm] = useState(() => ({
    titulo: evento.titulo || "",
    tituloCorto: evento.tituloCorto || "",
    tipo: evento.tipo || "Taller",
    fecha: evento.fecha || "",
    horaInicio: evento.horaInicio || "",
    horaFin: evento.horaFin || "",
    lugar: evento.lugar || "",
    lugarCorto: evento.lugarCorto || "",
    ponente: evento.ponente || "",
    especialidadPonente: evento.especialidadPonente || "",
    avatarPonente: evento.avatarPonente || "",
    imagenEvento: evento.imagenEvento || "",
    cupoMaximo: evento.cupoMaximo ?? 30,
    descripcion: evento.descripcion || "",
    activo: evento.activo !== false,
  }));

  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      titulo: evento.titulo || "",
      tituloCorto: evento.tituloCorto || "",
      tipo: evento.tipo || "Taller",
      fecha: evento.fecha || "",
      horaInicio: evento.horaInicio || "",
      horaFin: evento.horaFin || "",
      lugar: evento.lugar || "",
      lugarCorto: evento.lugarCorto || "",
      ponente: evento.ponente || "",
      especialidadPonente: evento.especialidadPonente || "",
      avatarPonente: evento.avatarPonente || "",
      imagenEvento: evento.imagenEvento || "",
      cupoMaximo: evento.cupoMaximo ?? 30,
      descripcion: evento.descripcion || "",
      activo: evento.activo !== false,
    });
    setError("");
  }, [evento]);

  const handleChange = (campo) => (e) => {
    const valor =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.tituloCorto.trim()) {
      setError("El título y el título corto son obligatorios.");
      return;
    }
    const cupoNum = Number(form.cupoMaximo);
    if (Number.isNaN(cupoNum) || cupoNum < 1) {
      setError("El cupo máximo debe ser al menos 1.");
      return;
    }

    onGuardar({
      ...evento,
      ...form,
      id: evento.id, // Blindaje explícito: el id jamás cambia
      titulo: form.titulo.trim(),
      tituloCorto: form.tituloCorto.trim(),
      lugar: form.lugar.trim(),
      lugarCorto: form.lugarCorto.trim(),
      ponente: form.ponente.trim(),
      especialidadPonente: form.especialidadPonente.trim(),
      descripcion: form.descripcion.trim(),
      cupoMaximo: cupoNum,
    });
  };

  const cupoMenorAInscritos = Number(form.cupoMaximo) < totalInscritos;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onCerrar}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-white w-full max-w-2xl rounded-3xl p-6 shadow-2xl border border-stone-gray max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-stone-gray pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
                Editar evento
              </span>
              <span className="text-[11px] font-mono text-ink-navy/60 bg-stone-gray/60 px-2 py-0.5 rounded-md">
                ID: {evento.id} (fijo)
              </span>
            </div>
            <h2 className="text-xl font-bold text-ink-navy mt-1">
              {evento.tituloCorto || evento.titulo}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="p-1.5 rounded-lg hover:bg-stone-gray/60 text-ink-navy cursor-pointer"
            aria-label="Cerrar modal de edición"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-burgundy/10 border border-burgundy/30 text-xs font-semibold text-burgundy">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Título completo
              </label>
              <input
                type="text"
                value={form.titulo}
                onChange={handleChange("titulo")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Título corto (tarjeta)
              </label>
              <input
                type="text"
                value={form.tituloCorto}
                onChange={handleChange("tituloCorto")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block font-bold text-ink-navy mb-1">Tipo</label>
              <select
                value={form.tipo}
                onChange={handleChange("tipo")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray bg-white focus:outline-none focus:border-ink-navy text-ink-navy"
              >
                {TIPOS_EVENTO.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">Fecha</label>
              <input
                type="date"
                value={form.fecha}
                onChange={handleChange("fecha")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Hora inicio
              </label>
              <input
                type="time"
                value={form.horaInicio}
                onChange={handleChange("horaInicio")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Hora fin
              </label>
              <input
                type="time"
                value={form.horaFin}
                onChange={handleChange("horaFin")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-bold text-ink-navy mb-1">Lugar</label>
              <input
                type="text"
                value={form.lugar}
                onChange={handleChange("lugar")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Lugar corto (tarjeta)
              </label>
              <input
                type="text"
                value={form.lugarCorto}
                onChange={handleChange("lugarCorto")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Cupo máximo
              </label>
              <input
                type="number"
                min={1}
                value={form.cupoMaximo}
                onChange={handleChange("cupoMaximo")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
              {cupoMenorAInscritos && (
                <p className="text-[11px] text-burgundy font-medium mt-1">
                  Hay {totalInscritos} inscritos actualmente (no se borrarán).
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Ponente
              </label>
              <input
                type="text"
                value={form.ponente}
                onChange={handleChange("ponente")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
              />
            </div>

            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Especialidad del ponente
              </label>
              <input
                type="text"
                value={form.especialidadPonente}
                onChange={handleChange("especialidadPonente")}
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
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
              className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy resize-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 font-semibold text-ink-navy cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={handleChange("activo")}
              className="rounded border-stone-gray text-burgundy focus:ring-burgundy"
            />
            Evento activo
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-gray">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 rounded-xl border border-stone-gray font-semibold text-ink-navy hover:bg-stone-gray/50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-burgundy text-white font-semibold hover:opacity-95 cursor-pointer"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}