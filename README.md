# Plataforma de Gestión de Eventos Académicos

Aplicación web para administrar eventos académicos, registrar participantes, gestionar inscripciones a cursos/eventos y controlar la asistencia. Desarrollada con **React 19**, **Vite 8** y **Tailwind CSS 4**, utilizando **JSON Server** como API REST simulada respaldada en archivo JSON.

## 1. Funcionalidades principales

- **Gestión de eventos:** crear, editar, consultar, activar, desactivar y eliminar eventos (restringiendo la eliminación de eventos con inscritos).
- **Gestión de participantes:** registrar, editar, consultar y cambiar el estado de los participantes (activo / inactivo / vetado).
- **Inscripciones:** buscar participantes y asignarlos a uno o varios eventos.
- **Control de asistencia:** registrar y alternar la asistencia de los participantes inscritos.
- **Búsqueda y filtros:** localizar eventos y consultar información según diferentes criterios (fecha, tipo, texto de búsqueda).
- **Datos de respaldo:** utilizar información local (`src/data/mockData.js`) cuando no se encuentra disponible la API.

## 2. Tecnologías utilizadas

| Tecnología | Función / Descripción |
| :--- | :--- |
| **React 19** | Construcción de interfaces mediante componentes reutilizables. |
| **Vite 8** | Servidor de desarrollo rápido y compilación para producción. |
| **JavaScript** | Lógica principal de la aplicación y reglas de negocio en frontend. |
| **Tailwind CSS 4** | Estilos y diseño visual de la interfaz. |
| **React Router 7** | Navegación entre las diferentes vistas de la aplicación. |
| **JSON Server** | Simulación de una API REST respaldada en archivo JSON. |
| **Fetch API / Axios** | Comunicación HTTP centralizada en `src/services/api.js` para consultar y modificar datos. |
| **Lucide React** | Iconografía de la interfaz. |
| **Vitest** | Ejecución de pruebas automatizadas unitarias y de integración. |
| **React Testing Library** | Pruebas de renderizado e interacción de componentes. |
| **Oxlint** | Análisis estático del código para detección temprana de errores y estilo. |

## 3. Estructura del proyecto

```text
plataforma-eventos-academicos/
├── json-bd/
│   └── db.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── eventos/
│   │   ├── inscripcion/
│   │   ├── layout/
│   │   └── participantes/
│   ├── data/
│   │   └── mockData.js
│   ├── pages/
│   ├── services/
│   │   └── api.js
│   ├── test/
│   ├── utils/
│   │   └── seguridad.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── vitest.config.js
```

### Responsabilidad de directorios y archivos clave

| Archivo / Directorio | Responsabilidad |
| :--- | :--- |
| `main.jsx` | Inicializa React y carga los estilos generales. |
| `App.jsx` | Coordina la aplicación, administra estados generales, navegación y operaciones principales. |
| `components/eventos/` | Tarjetas, modales y formularios para visualizar, crear (`ModalCrearEvento.jsx`) y editar eventos. |
| `components/participantes/` | Registro, edición, eliminación y restricciones de participantes. |
| `components/inscripcion/` | Búsqueda de participantes y selección de eventos/cursos para inscripción. |
| `components/layout/` | Menú lateral y estructura general de navegación. |
| `pages/` | Vistas principales de la aplicación (incluyendo `EventosPage.jsx` para filtros, estadísticas y acciones). |
| `services/api.js` | Centraliza las solicitudes HTTP para consultar y modificar datos en el servidor. |
| `utils/seguridad.js` | Funciones auxiliares, saneamiento de texto/URL y validaciones de seguridad. |
| `data/mockData.js` | Información local utilizada como respaldo y apoyo en pruebas. |
| `test/` | Configuración y recursos para las pruebas automatizadas. |
| `json-bd/db.json` | Base de datos JSON simulada utilizada por JSON Server para almacenar eventos y participantes. |

## 4. Arquitectura y funcionamiento

El proyecto cuenta con una arquitectura frontend modularizada por componentes y dominios funcionales.

### Flujo de comunicación

1. **Usuario:** interactúa con botones, formularios y menús en la interfaz.
2. **React + componentes (`App.jsx` y vistas/modales):** `App.jsx` coordina el estado global, las vistas y las operaciones.
3. **Capa de servicios (`src/services/api.js`):** centraliza las peticiones HTTP hacia la API.
4. **JSON Server (`http://localhost:3001`):** expone los endpoints REST.
5. **Persistencia (`json-bd/db.json`):** almacena y actualiza los registros de eventos y participantes.

**Ejemplo — Registro de un nuevo evento:**
1. El usuario completa y envía el formulario en `ModalCrearEvento.jsx`.
2. `App.jsx` recibe los datos y coordina la operación.
3. `src/services/api.js` envía la solicitud `POST` a JSON Server.
4. JSON Server persiste el nuevo evento en `json-bd/db.json`.
5. React actualiza el estado y refresca la información en pantalla.

### Diagnóstico actual del sistema

| Aspecto | Situación actual |
| :--- | :--- |
| **Arquitectura** | Modularización básica por componentes y módulos. |
| **Frontend** | React 19 con Tailwind CSS 4. |
| **Navegación** | React Router 7. |
| **API** | JSON Server (puerto `3001`), sin backend propio. |
| **Persistencia** | Archivo JSON (`json-bd/db.json`) con respaldo local (`mockData.js`). |
| **Comunicación** | Capa centralizada en `src/services/api.js`. |
| **Validaciones** | Validaciones en formularios y reglas de negocio en el frontend. |
| **Seguridad** | Controles básicos en cliente; sin autenticación ni autorización en servidor[cite: 5]. |

## 5. Seguridad

Se implementan controles básicos en el frontend mediante `src/utils/seguridad.js`:

- **Saneamiento de texto:** elimina etiquetas HTML, bloques de script/estilo y caracteres de control maliciosos, normalizando espacios.
- **Validación de correos:** comprueba que las direcciones electrónicas tengan un formato válido.
- **Saneamiento de URL:** permite protocolos seguros (`http:` y `https:`) y rutas relativas internas válidas, bloqueando esquemas peligrosos o rutas *protocol-relative*.
- **Validación de formularios:** verifica y limpia los datos antes de procesarlos.

> **Nota:** Estas medidas corresponden a controles básicos del lado del cliente. El proyecto todavía no implementa un backend propio con autenticación, autorización ni validaciones de seguridad del lado del servidor[cite: 5].

## 6. Instalación y ejecución

### Requisitos previos

- **Node.js** (versión LTS recomendada).
- **npm** (incluido con Node.js).
- **Git** (opcional, para clonar o gestionar versiones del repositorio)[cite: 5].

### Clonar el repositorio

```bash
git clone [https://github.com/Gabriel-Castillo-28/plataforma-eventos-academicos.git](https://github.com/Gabriel-Castillo-28/plataforma-eventos-academicos.git)
cd plataforma-eventos-academicos

### Instalar dependencias

```bash
npm install

### Iniciar la API simulada

```bash
npm run json-db