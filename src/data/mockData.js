export const MOCK_EVENTOS = [
  {
    id: "1",
    titulo: "Taller Práctico: React y Tailwind CSS para Frontend",
    tituloCorto: "React y Tailwind CSS",
    tipo: "Taller",
    fecha: "2026-12-09", // Hoy según fecha de referencia del sistema
    horaInicio: "14:30",
    horaFin: "18:00",
    lugar: "Laboratorio de Cómputo 301 - Pabellón B",
    lugarCorto: "Lab. Cómputo 301",
    ponente: "Gabriel Castillo",
    especialidadPonente: "Ing. Sistemas",
    avatarPonente:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
    imagenEvento:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    cupoMaximo: 50,
    descripcion: "Desarrollo de componentes modernos y UI reutilizable.",
    activo: true,
  },
  {
    id: "2",
    titulo: "Conferencia: Inteligencia Artificial Aplicada a la Educación Superior",
    tituloCorto: "IA en Educación Superior",
    tipo: "Conferencia",
    fecha: "2026-12-11", // Dentro de próximos 3 días
    horaInicio: "10:00",
    horaFin: "12:30",
    lugar: "Auditorio Principal - Pabellón A",
    lugarCorto: "Auditorio Principal",
    ponente: "Dra. Elena Torres",
    especialidadPonente: "Investigadora",
    avatarPonente:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80",
    imagenEvento:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80",
    cupoMaximo: 100,
    descripcion: "Impacto, ética y herramientas de IA en la enseñanza.",
    activo: true,
  },
  {
    id: "3",
    titulo: "Seminario de Ciberseguridad y Buenas Prácticas",
    tituloCorto: "Ciberseguridad Universitaria",
    tipo: "Seminario",
    fecha: "2026-12-15", // Dentro de próximos 7 días
    horaInicio: "16:00",
    horaFin: "18:30",
    lugar: "Aula Magna - Sede Central",
    lugarCorto: "Aula Magna - Pab. B",
    ponente: "Ing. Roberto Díaz",
    especialidadPonente: "Seguridad",
    avatarPonente:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80",
    imagenEvento:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
    cupoMaximo: 30,
    descripcion: "Protocolos de protección de datos y prevención de riesgos.",
    activo: true,
  },
];

export const MOCK_PARTICIPANTES = [
  // Evento 1: 3 inscritos, 2 en sala (asistio: true)
  { id: "p1", eventoId: "1", nombreCompleto: "Ana Lucía Quispe", codigoOCorreo: "2024101@u.edu", rol: "Estudiante", asistio: true },
  { id: "p2", eventoId: "1", nombreCompleto: "Marcos Huamán", codigoOCorreo: "2024102@u.edu", rol: "Estudiante", asistio: true },
  { id: "p3", eventoId: "1", nombreCompleto: "Valeria Condori", codigoOCorreo: "2024103@u.edu", rol: "Estudiante", asistio: false },

  // Evento 2: 2 inscritos, 1 en sala
  { id: "p4", eventoId: "2", nombreCompleto: "Diego Mamani", codigoOCorreo: "2024104@u.edu", rol: "Estudiante", asistio: true },
  { id: "p5", eventoId: "2", nombreCompleto: "Lucía Paredes", codigoOCorreo: "2024105@u.edu", rol: "Docente", asistio: false },

  // Evento 3: 1 inscrito, 1 en sala
  { id: "p6", eventoId: "3", nombreCompleto: "Carlos Choque", codigoOCorreo: "2024106@u.edu", rol: "Estudiante", asistio: true },
];