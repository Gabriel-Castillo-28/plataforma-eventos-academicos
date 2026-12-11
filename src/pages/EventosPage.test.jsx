// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import EventosPage from "./EventosPage";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-09T12:00:00"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

vi.mock("../components/eventos/EventCard", () => ({
  default: ({ evento, onVerDetalles, onSolicitarCambioEstado }) => (
    <div data-testid={`card-${evento.id}`}>
      <span>{evento.tituloCorto || evento.titulo}</span>
      <button type="button" onClick={() => onVerDetalles(evento)}>
        Detalles {evento.id}
      </button>
      <button type="button" onClick={() => onSolicitarCambioEstado(evento)}>
        Cambiar estado {evento.id}
      </button>
    </div>
  ),
}));

vi.mock("../components/eventos/ModalEditarEvento", () => ({
  default: ({ evento, onCerrar }) => (
    <div>
      <span>Editando: {evento.titulo}</span>
      <button type="button" onClick={onCerrar}>
        Cerrar edición
      </button>
    </div>
  ),
}));

const EVENTOS_PRUEBA = [
  {
    id: "evt-hoy",
    titulo: "Taller de React Hoy",
    tituloCorto: "React Hoy",
    tipo: "Taller",
    fecha: "2026-12-09",
    horaInicio: "09:00",
    horaFin: "11:00",
    lugar: "Lab 101",
    lugarCorto: "Lab 101",
    ponente: "Ing. Carlos",
    especialidadPonente: "Sistemas",
    cupoMaximo: 25,
    descripcion: "Sesión práctica",
    activo: true,
  },
  {
    id: "evt-sin-inscritos",
    titulo: "Seminario Libre Sin Inscritos",
    tituloCorto: "Seminario Libre",
    tipo: "Seminario",
    fecha: "2026-12-12",
    horaInicio: "14:00",
    horaFin: "16:00",
    lugar: "Auditorio",
    lugarCorto: "Auditorio",
    ponente: "Dra. Elena",
    especialidadPonente: "IA",
    cupoMaximo: 50,
    descripcion: "Charla abierta",
    activo: true,
  },
  {
    id: "evt-con-inscrito",
    titulo: "Conferencia con Participante",
    tituloCorto: "Conf. Inscritos",
    tipo: "Conferencia",
    fecha: "2026-12-14",
    horaInicio: "10:00",
    horaFin: "12:00",
    lugar: "Sala B",
    lugarCorto: "Sala B",
    ponente: "Mg. Luis",
    especialidadPonente: "Seguridad",
    cupoMaximo: 40,
    descripcion: "Seguridad web",
    activo: true,
  },
];

const PARTICIPANTES_PRUEBA = [
  {
    id: "part-1",
    nombreCompleto: "Camila Quispe",
    codigoOCorreo: "camila@u.edu",
    eventoIds: ["evt-hoy", "evt-con-inscrito"],
    asistio: false,
    activo: true,
  },
];

describe("EventosPage", () => {
  it("muestra por defecto los eventos de hoy y filtra por texto de búsqueda", () => {
    const { rerender } = render(
      <EventosPage
        eventos={EVENTOS_PRUEBA}
        participantes={PARTICIPANTES_PRUEBA}
        busqueda=""
        onToggleAsistencia={vi.fn()}
        onToggleEstadoEvento={vi.fn()}
        onEditarEvento={vi.fn()}
        onEliminarEvento={vi.fn()}
        onIrAParticipantesEvento={vi.fn()}
      />
    );

    expect(screen.getByText("React Hoy")).toBeInTheDocument();
    expect(screen.queryByText("Seminario Libre")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Próximos 3 días/i }));

    rerender(
      <EventosPage
        eventos={EVENTOS_PRUEBA}
        participantes={PARTICIPANTES_PRUEBA}
        busqueda="Seminario"
        onToggleAsistencia={vi.fn()}
        onToggleEstadoEvento={vi.fn()}
        onEditarEvento={vi.fn()}
        onEliminarEvento={vi.fn()}
        onIrAParticipantesEvento={vi.fn()}
      />
    );

    expect(screen.getByText("Seminario Libre")).toBeInTheDocument();
    expect(screen.queryByText("React Hoy")).not.toBeInTheDocument();
  });

  it("en 'Todos los eventos' permite eliminar solo eventos sin inscritos tras confirmar", () => {
    const onEliminarEvento = vi.fn();

    render(
      <EventosPage
        eventos={EVENTOS_PRUEBA}
        participantes={PARTICIPANTES_PRUEBA}
        onToggleAsistencia={vi.fn()}
        onToggleEstadoEvento={vi.fn()}
        onEditarEvento={vi.fn()}
        onEliminarEvento={onEliminarEvento}
        onIrAParticipantesEvento={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Todos los eventos/i }));

    const btnEliminarLibre = screen.getByRole("button", {
      name: "Eliminar Seminario Libre Sin Inscritos",
    });
    const btnEliminarOcupado = screen.getByRole("button", {
      name: /No se puede eliminar Conferencia con Participante/i,
    });

    expect(btnEliminarLibre).toBeEnabled();
    expect(btnEliminarOcupado).toBeDisabled();

    fireEvent.click(btnEliminarLibre);
    expect(screen.getByText("¿Eliminar este evento?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sí, eliminar" }));
    expect(onEliminarEvento).toHaveBeenCalledWith("evt-sin-inscritos");
  });

  it("abre el modal de detalles y permite alternar asistencia en sala", () => {
    const onToggleAsistencia = vi.fn();

    render(
      <EventosPage
        eventos={EVENTOS_PRUEBA}
        participantes={PARTICIPANTES_PRUEBA}
        onToggleAsistencia={onToggleAsistencia}
        onToggleEstadoEvento={vi.fn()}
        onEditarEvento={vi.fn()}
        onEliminarEvento={vi.fn()}
        onIrAParticipantesEvento={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Detalles evt-hoy" }));
    expect(
      screen.getByText("Control de asistencia en sala")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Marcar ingreso/i }));
    expect(onToggleAsistencia).toHaveBeenCalledWith("part-1");
  });
});