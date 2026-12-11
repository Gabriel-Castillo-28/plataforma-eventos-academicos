import { useState } from "react";
import { X } from "lucide-react";
import { esCorreoValido, sanearTexto } from "../../utils/seguridad";

export default function ModalEditarParticipante({
  abierto,
  participante,
  onCerrar,
  onGuardar,
}) {
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [codigoOCorreo, setCodigoOCorreo] = useState("");
  const [error, setError] = useState("");
  const [claveAnterior, setClaveAnterior] = useState(null);

  const claveActual = abierto && participante ? participante.id : null;
  if (claveActual !== claveAnterior) {
    setClaveAnterior(claveActual);
    if (abierto && participante) {
      setNombreCompleto(participante.nombreCompleto || "");
      setCodigoOCorreo(participante.codigoOCorreo || "");
      setError("");
    }
  }

  if (!abierto || !participante) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const nombreSaneado = sanearTexto(nombreCompleto);
    const codigoSaneado = sanearTexto(codigoOCorreo);

    if (!nombreSaneado || !codigoSaneado) {
      setError("El nombre completo y el código o correo son obligatorios.");
      return;
    }

    if (codigoSaneado.includes("@") && !esCorreoValido(codigoSaneado)) {
      setError("Ingresa un correo electrónico válido (ej. usuario@dominio.edu).");
      return;
    }

    onGuardar?.({
      ...participante,
      nombreCompleto: nombreSaneado,
      codigoOCorreo: codigoSaneado,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onCerrar}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-stone-gray space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-stone-gray pb-3.5">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ink-navy/10 text-ink-navy">
              Editar ficha
            </span>
            <h2 className="text-xl font-bold text-ink-navy mt-1">
              Editar participante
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
          <div>
            <label className="block font-bold text-ink-navy mb-1">
              Nombre completo *
            </label>
            <input
              type="text"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
            />
          </div>

          <div>
            <label className="block font-bold text-ink-navy mb-1">
              Código o correo institucional *
            </label>
            <input
              type="text"
              value={codigoOCorreo}
              onChange={(e) => setCodigoOCorreo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-ink-navy text-ink-navy"
            />
          </div>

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