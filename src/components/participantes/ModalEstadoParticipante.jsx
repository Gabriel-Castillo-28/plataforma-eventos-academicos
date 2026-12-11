import { useState } from "react";
import { ShieldAlert, ShieldCheck, X } from "lucide-react";
import { sanearTexto } from "../../utils/seguridad";

export default function ModalEstadoParticipante({
  abierto,
  participante,
  onCerrar,
  onConfirmarEstado,
}) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState("");
  const [claveAnterior, setClaveAnterior] = useState(null);

  const estaActivo = participante?.activo !== false;
  const claveActual =
    abierto && participante ? `${participante.id}-${estaActivo}` : null;

  if (claveActual !== claveAnterior) {
    setClaveAnterior(claveActual);
    if (abierto && participante) {
      setMotivo(participante.motivoInactivo || "");
      setError("");
    }
  }

  if (!abierto || !participante) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const motivoSaneado = estaActivo ? sanearTexto(motivo) : "";

    if (estaActivo && !motivoSaneado) {
      setError("Debes ingresar el motivo del veto o restricción.");
      return;
    }

    onConfirmarEstado?.(participante.id, {
      activo: !estaActivo,
      motivoInactivo: motivoSaneado,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onCerrar}
        className="fixed inset-0 bg-ink-navy/50 backdrop-blur-xs"
      />

      <div className="relative z-10 bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-stone-gray space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-stone-gray pb-3.5">
          <div>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                estaActivo
                  ? "bg-burgundy/15 text-burgundy"
                  : "bg-ink-navy/10 text-ink-navy"
              }`}
            >
              {estaActivo ? (
                <>
                  <ShieldAlert className="w-3 h-3" />
                  Restricción de acceso
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3" />
                  Levantar restricción
                </>
              )}
            </span>
            <h2 className="text-lg font-bold text-ink-navy mt-1">
              {estaActivo
                ? `Vetar a ${participante.nombreCompleto}`
                : `Reactivar a ${participante.nombreCompleto}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="p-1.5 rounded-lg hover:bg-stone-gray/60 text-ink-navy cursor-pointer"
            aria-label="Cerrar modal"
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
          {estaActivo ? (
            <div>
              <label className="block font-bold text-ink-navy mb-1">
                Motivo del veto / desactivación *
              </label>
              <textarea
                rows={3}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Ej. Conducta violenta y agresión verbal durante el seminario..."
                className="w-full px-3 py-2 rounded-xl border border-stone-gray focus:outline-none focus:border-burgundy text-ink-navy resize-none"
              />
              <p className="text-[11px] text-ink-navy/65 mt-1">
                Este motivo será visible en su ficha y bloqueará nuevas
                inscripciones a cursos.
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-burgundy/10 border border-burgundy/25 space-y-1">
              <p className="font-bold text-burgundy">
                Motivo registrado del veto:
              </p>
              <p className="text-ink-navy/85">
                {participante.motivoInactivo || "Sin motivo especificado."}
              </p>
            </div>
          )}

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
              className={`px-5 py-2 rounded-xl text-white font-semibold hover:opacity-95 cursor-pointer ${
                estaActivo ? "bg-burgundy" : "bg-ink-navy"
              }`}
            >
              {estaActivo ? "Confirmar veto" : "Reactivar participante"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}