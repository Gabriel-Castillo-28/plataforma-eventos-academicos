import { useState } from "react";
import { X } from "lucide-react";
import { esCorreoValido, sanearTexto, sanearUrl } from "../../utils/seguridad";

function crearEstadoInicial() {
  return {
    nombreCompleto: "",
    codigoOCorreo: "",
  };
}

export default function ModalCrearParticipante({ abierto, onCerrar, onCrear }) {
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
    setForm((prev) => ({ ...prev, [campo]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nombreSaneado = sanearTexto(form.nombreCompleto);
    const codigoSaneado = sanearTexto(form.codigoOCorreo);

    if (!nombreSaneado || !codigoSaneado) {
      setError("El nombre completo y el código o correo son obligatorios.");
      return;
    }

    if (codigoSaneado.includes("@") && !esCorreoValido(codigoSaneado)) {
      setError("Ingresa un correo electrónico válido (ej. usuario@dominio.edu).");
      return;
    }

    const idGenerado =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? `part-${crypto.randomUUID().slice(0, 8)}`
        : `part-${Date.now()}`;

    onCrear?.({
      id: idGenerado,
      nombreCompleto: nombreSaneado,
      codigoOCorreo: codigoSaneado,
      eventoIds: [],
      foto: sanearUrl(""),
      asistio: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div
        onClick={onCerrar}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl border border-stone-gray max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto overflow-x-hidden space-y-4 sm:space-y-5">
        <div className="flex items-start justify-between gap-2.5 border-b border-stone-gray pb-3">
          <div className="min-w-0">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-burgundy/10 text-burgundy">
              Nuevo participante
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-ink-navy mt-1">
              Registrar participante
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="p-1.5 rounded-lg hover:bg-stone-gray/60 text-ink-navy cursor-pointer shrink-0"
            aria-label="Cerrar modal de nuevo participante"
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
          <div className="min-w-0">
            <label className="block font-bold text-ink-navy mb-1">
              Nombre completo *
            </label>
            <input
              type="text"
              value={form.nombreCompleto}
              onChange={handleChange("nombreCompleto")}
              placeholder="Ej. Camila Mendoza Quispe"
              className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
            />
          </div>

          <div className="min-w-0">
            <label className="block font-bold text-ink-navy mb-1">
              Código o correo institucional *
            </label>
            <input
              type="text"
              value={form.codigoOCorreo}
              onChange={handleChange("codigoOCorreo")}
              placeholder="Ej. 2024201@u.edu"
              className="w-full min-w-0 px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
            />
          </div>

          <p className="text-[11px] text-ink-navy/65 bg-stone-gray/40 p-3 rounded-xl">
            Los eventos o cursos se podrán asignar después desde la opción{" "}
            <strong className="text-ink-navy">Inscribir</strong> en el menú
            principal.
          </p>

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
              Guardar participante
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}