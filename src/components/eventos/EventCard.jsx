import { Users, Clock, Building2 } from "lucide-react";

function formatearFechaCorta(fechaISO) {
  const meses = [
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
  ];
  const partes = fechaISO.split("-");
  if (partes.length !== 3) return fechaISO;
  const dia = parseInt(partes[2], 10);
  const mesIdx = parseInt(partes[1], 10) - 1;
  return `${dia} ${meses[mesIdx] || ""}`;
}

export default function EventCard({
  evento,
  enSala = 0,
  totalInscritos = 0,
  onVerDetalles,
  onEditarEvento,
  onSolicitarCambioEstado,
}) {
  const estaActivo = evento.activo !== false;
  const imagenSrc = evento.imagenEvento || evento.imagen || "";
  const avatarSrc = evento.avatarPonente || "";

  return (
    <article
      className={`w-full h-full p-2 rounded-3xl bg-white border border-stone-gray/80 shadow-[0_12px_28px_-6px_rgba(20,33,61,0.24)] flex flex-col justify-between transition ${
        estaActivo ? "" : "opacity-75"
      }`}
    >
      {/* Imagen superior con etiquetas y degradado */}
      <div
        onClick={() => onVerDetalles(evento)}
        className="relative h-48 w-full rounded-2xl overflow-hidden bg-ink-navy cursor-pointer group"
      >
        {imagenSrc && (
          <img
            src={imagenSrc}
            alt={evento.tituloCorto}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className="relative z-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-24 z-10 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

        {/* Badges superiores */}
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-burgundy text-white">
              {evento.tipo}
            </span>
            {!estaActivo && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-ink-navy/85 text-white">
                Inactivo
              </span>
            )}
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-ink-navy/80 text-white">
            {evento.horaInicio} h
          </span>
        </div>

        {/* Fecha y título corto sobre la parte inferior */}
        <div className="absolute bottom-3 left-3 right-3 z-20 text-white pointer-events-none">
          <p className="text-xs font-medium text-white/85">
            {formatearFechaCorta(evento.fecha)}
          </p>
          <h3 className="text-lg font-bold leading-snug line-clamp-1">
            {evento.tituloCorto}
          </h3>
        </div>
      </div>

      {/* Cuerpo inferior */}
      <div className="pt-2.5 px-1 pb-2.5 space-y-2 flex-1 flex flex-col justify-between">
        <div className="py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-navy/80">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-navy">
            <Users className="w-3.5 h-3.5 text-burgundy shrink-0" />
            <span>
              {enSala}
              <span className="text-ink-navy/55 font-normal">/{totalInscritos}</span>
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-navy">
            <Clock className="w-3.5 h-3.5 text-ink-navy/65 shrink-0" />
            <span>{evento.horaFin} h</span>
          </span>

          <span className="inline-flex items-center gap-1.5 truncate">
            <Building2 className="w-3.5 h-3.5 text-ink-navy/65 shrink-0" />
            <span className="truncate">{evento.lugarCorto}</span>
          </span>
        </div>

        <div className="pt-3 border-t border-stone-gray flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={evento.ponente}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="w-9 h-9 rounded-full object-cover border border-stone-gray shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-ink-navy/10 text-ink-navy font-bold text-xs flex items-center justify-center border border-stone-gray shrink-0">
                {(evento.ponente || "P")
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || "")
                  .join("")}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-navy truncate">
                {evento.ponente}
              </p>
              <p className="text-[11px] text-ink-navy/65 truncate">
                {evento.especialidadPonente}
              </p>
            </div>
          </div>

          {/* Acciones rápidas estilo Phosphor Fill: Editar y Desactivar/Reactivar */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditarEvento?.(evento);
              }}
              title="Editar evento"
              aria-label={`Editar ${evento.tituloCorto}`}
              className="p-2 rounded-lg text-burgundy hover:bg-burgundy/10 transition cursor-pointer"
            >
              {/* Phosphor PencilSimple / Pencil (Fill) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 256 256"
                fill="currentColor"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.68,147.31,64l24-24L216,84.68Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSolicitarCambioEstado?.(evento);
              }}
              title={estaActivo ? "Desactivar evento" : "Reactivar evento"}
              aria-label={
                estaActivo
                  ? `Desactivar ${evento.tituloCorto}`
                  : `Reactivar ${evento.tituloCorto}`
              }
              className={`p-2 rounded-lg transition cursor-pointer ${
                estaActivo
                  ? "text-burgundy hover:bg-burgundy/10"
                  : "text-ink-navy hover:bg-stone-gray/60"
              }`}
            >
              {estaActivo ? (
                /* Phosphor Trash (Fill) para desactivar */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 256 256"
                  fill="currentColor"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path d="M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm8,136a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Zm48,0a8,8,0,0,1-16,0V112a8,8,0,0,1,16,0Z" />
                </svg>
              ) : (
                /* Phosphor ArrowCounterClockwise (Fill) para reactivar */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 256 256"
                  fill="currentColor"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path d="M224,128a96,96,0,0,1-96,96,94.67,94.67,0,0,1-67.88-28.12,8,8,0,0,1,11.31-11.32A78.75,78.75,0,0,0,128,208a80,80,0,1,0-80-80v3.37l18.34-18.34a8,8,0,0,1,11.32,11.32l-32,32a8,8,0,0,1-11.32,0l-32-32a8,8,0,0,1,11.32-11.32L32,123.37V128a96,96,0,0,1,192,0Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}