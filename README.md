# TaskFlow

TaskFlow es una aplicación web full stack para la gestión y planificación de tareas.

El proyecto permite registrar usuarios, iniciar sesión mediante autenticación JWT, administrar tareas mediante operaciones CRUD, establecer prioridades y fechas de vencimiento, buscar y filtrar actividades, utilizar paginación, consultar información meteorológica e implementar permisos diferenciados para usuarios y administradores.

La versión final utiliza React y React Router en el frontend, Node.js y Express en el backend, MongoDB mediante Mongoose para persistencia, Jest y Supertest para pruebas automatizadas, GitHub Actions para integración continua y Render junto con MongoDB Atlas para el despliegue en la nube.

---

## Aplicación desplegada

### Frontend

https://taskflow-frontend-wkmj.onrender.com

### Backend

https://taskflow-backend-nh99.onrender.com

### Health Check

https://taskflow-backend-nh99.onrender.com/api/health

Respuesta esperada:

```json
{
  "success": true,
  "message": "API de TaskFlow funcionando"
}
```

---

# Características principales

## Autenticación

TaskFlow permite:

- Registro de usuarios.
- Inicio de sesión.
- Contraseñas protegidas mediante bcryptjs.
- Generación de JSON Web Tokens.
- Protección de rutas mediante middleware.
- Persistencia de la sesión en el frontend.
- Cierre de sesión.

Los usuarios registrados desde el endpoint público reciben automáticamente:

```text
role: user
```

El cliente no puede asignarse privilegios administrativos mediante el formulario de registro.

---

## Autorización basada en roles

TaskFlow implementa dos roles:

```text
user
admin
```

### Usuario regular

Puede:

- Registrarse.
- Iniciar sesión.
- Consultar sus tareas.
- Crear tareas.
- Actualizar tareas.
- Completar o reabrir tareas.
- Eliminar tareas.
- Buscar y filtrar.
- Utilizar paginación.
- Consultar información meteorológica.

No puede acceder a funcionalidades administrativas.

### Administrador

Además de las funciones anteriores, puede acceder a:

```text
GET /api/admin/users
```

y consultar la lista de usuarios registrados.

El backend distingue correctamente:

```text
Sin JWT
→ 401 Unauthorized

Usuario regular
→ 403 Forbidden

Administrador
→ 200 OK
```

---

# Gestión de tareas

Cada tarea puede almacenar:

```text
title
description
completed
priority
dueDate
owner
createdAt
updatedAt
```

### Prioridades disponibles

```text
low
medium
high
```

En la interfaz se presentan como:

```text
Baja
Media
Alta
```

Las tareas también pueden mostrar si se encuentran:

```text
Pendientes
Completadas
Vencidas
```

---

# CRUD

La API permite realizar las operaciones principales sobre las tareas.

## Crear tarea

```http
POST /api/tasks
```

Ejemplo:

```json
{
  "title": "Preparar entrega final",
  "description": "Completar las pruebas y documentación.",
  "priority": "high",
  "dueDate": "2026-12-10"
}
```

---

## Consultar tareas

```http
GET /api/tasks
```

---

## Consultar una tarea

```http
GET /api/tasks/:id
```

---

## Actualizar una tarea

```http
PUT /api/tasks/:id
```

---

## Cambiar estado

```http
PATCH /api/tasks/:id/status
```

Permite alternar:

```text
Pendiente ↔ Completada
```

---

## Eliminar tarea

```http
DELETE /api/tasks/:id
```

---

# Búsqueda y filtros

TaskFlow permite realizar consultas mediante parámetros.

## Buscar por título o descripción

```http
GET /api/tasks?search=entrega
```

## Filtrar por prioridad

```http
GET /api/tasks?priority=high
```

Valores permitidos:

```text
low
medium
high
```

## Filtrar por estado

Pendientes:

```http
GET /api/tasks?completed=false
```

Completadas:

```http
GET /api/tasks?completed=true
```

## Combinar filtros

Ejemplo:

```http
GET /api/tasks?search=reporte&completed=false&priority=high
```

---

# Paginación

La API implementa paginación mediante:

```text
page
limit
```

Ejemplo:

```http
GET /api/tasks?page=1&limit=5
```

La respuesta contiene información como:

```json
{
  "pagination": {
    "page": 1,
    "limit": 5,
    "totalPages": 2,
    "hasPreviousPage": false,
    "hasNextPage": true
  }
}
```

---

# Integración meteorológica

TaskFlow incorpora información meteorológica para apoyar la planificación de actividades.

El usuario puede proporcionar el nombre de una ciudad desde el Dashboard.

Ejemplo:

```text
Hermosillo
```

El backend realiza:

```text
Ciudad
  ↓
Open-Meteo Geocoding
  ↓
Latitud + longitud
  ↓
Open-Meteo Forecast
  ↓
TaskFlow
```

La interfaz puede presentar:

- Temperatura.
- Sensación térmica.
- Humedad.
- Precipitación.
- Velocidad del viento.
- Condición meteorológica.
- Ubicación.
- Hora de actualización.

Endpoint:

```http
GET /api/weather?city=Hermosillo
```

Esta ruta requiere autenticación JWT.

---

# Manejo de errores de la API externa

La integración meteorológica implementa:

- Validación del nombre de ciudad.
- Manejo de ciudades inexistentes.
- Timeout de las solicitudes.
- Reintentos controlados.
- Manejo de errores del servicio externo.
- Respuesta `502` ante fallos externos.

Durante las pruebas en producción se identificó además una respuesta:

```text
HTTP 429 Too Many Requests
```

desde Open-Meteo al realizar determinadas consultas desde infraestructura compartida de Render.

La funcionalidad fue previamente validada correctamente en entorno local y dispone de pruebas automatizadas mediante mocks, por lo que la limitación HTTP 429 corresponde al servicio externo y no afecta al CRUD, autenticación, autorización, base de datos ni demás funcionalidades de TaskFlow.

---

# Frontend React

La versión final utiliza:

```text
React
Vite
React Router
```

Rutas principales:

```text
/login
/register
/dashboard
/admin
```

---

## Rutas protegidas

### ProtectedRoute

Protege:

```text
/dashboard
```

Si no existe una sesión válida:

```text
/dashboard
→ /login
```

### AdminRoute

Protege:

```text
/admin
```

Solo permite usuarios cuyo rol sea:

```text
admin
```

Un usuario regular es redirigido a:

```text
/dashboard
```

---

# Componentes principales

La estructura principal de React incluye:

```text
frontend-react/
└── src/
    ├── components/
    │   ├── AdminRoute.jsx
    │   ├── Navbar.jsx
    │   ├── Pagination.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── TaskCard.jsx
    │   ├── TaskFilters.jsx
    │   ├── TaskForm.jsx
    │   └── WeatherPanel.jsx
    │
    ├── pages/
    │   ├── Admin.jsx
    │   ├── Dashboard.jsx
    │   ├── Login.jsx
    │   └── Register.jsx
    │
    ├── services/
    │   └── api.js
    │
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

---

# Dashboard

El Dashboard integra:

- Información del usuario autenticado.
- Resumen de tareas.
- Formulario de creación y actualización.
- Prioridades.
- Fechas de vencimiento.
- Listado de tareas.
- Cambio de estado.
- Edición.
- Eliminación.
- Búsqueda.
- Filtros.
- Paginación.
- Panel meteorológico.
- Cierre de sesión.

La interfaz fue diseñada para adaptarse también a resoluciones móviles.

---

# Panel administrativo

La ruta:

```text
/admin
```

está disponible únicamente para usuarios administradores.

El panel presenta:

- Total de usuarios registrados.
- Total de administradores.
- Total de usuarios regulares.
- Nombre.
- Correo electrónico.
- Rol.
- Fecha de registro.

Las contraseñas nunca son devueltas por el endpoint administrativo.

---

# Tecnologías utilizadas

## Frontend

- React
- Vite
- React Router
- JavaScript
- HTML5
- CSS3
- Fetch API

## Backend

- Node.js
- Express
- Mongoose
- MongoDB
- JSON Web Token
- bcryptjs
- dotenv
- cors

## Pruebas

- Jest
- Supertest

## Servicios externos

- Open-Meteo Geocoding API
- Open-Meteo Forecast API

## Desarrollo y despliegue

- Visual Studio Code
- Git
- GitHub
- GitHub Actions
- MongoDB Atlas
- Render

---

# Estructura general del proyecto

```text
taskflow-fullstack/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── authorization.test.js
│   │   ├── tasks.test.js
│   │   └── weather.test.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   └── Frontend original de la primera parte
│
├── frontend-react/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

# Instalación local

## Requisitos

Se necesita:

```text
Node.js
npm
MongoDB
Git
```

---

## Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

Después:

```bash
cd taskflow-fullstack
```

---

# Configurar el backend

Entrar a:

```bash
cd backend
```

Instalar dependencias:

```bash
npm install
```

Crear:

```text
.env
```

Ejemplo:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=tu_secreto_jwt
JWT_EXPIRES_IN=2h
NODE_ENV=development
```

No se debe subir `.env` al repositorio.

Ejecutar:

```bash
npm start
```

También puede iniciarse directamente con:

```bash
node server.js
```

Backend local:

```text
http://localhost:3000
```

Health check:

```text
http://localhost:3000/api/health
```

---

# Configurar React

Desde la raíz del proyecto:

```bash
cd frontend-react
```

Instalar dependencias:

```bash
npm install
```

Ejecutar:

```bash
npm run dev
```

Vite utilizará normalmente:

```text
http://localhost:5173
```

---

# API URL

El frontend centraliza las solicitudes en:

```text
frontend-react/src/services/api.js
```

La versión desplegada utiliza:

```javascript
const API_URL =
  "https://taskflow-backend-nh99.onrender.com/api";
```

Para trabajar completamente en local puede utilizarse:

```javascript
const API_URL =
  "http://localhost:3000/api";
```

---

# Endpoints principales

## Estado del servidor

```http
GET /api/health
```

## Autenticación

```http
POST /api/auth/register
POST /api/auth/login
```

## Tareas

```http
GET    /api/tasks
POST   /api/tasks
GET    /api/tasks/:id
PUT    /api/tasks/:id
PATCH  /api/tasks/:id/status
DELETE /api/tasks/:id
```

## Administración

```http
GET /api/admin/users
```

## Clima

```http
GET /api/weather?city=Hermosillo
```

---

# Códigos HTTP relevantes

TaskFlow utiliza códigos HTTP como:

```text
200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
500 Internal Server Error
502 Bad Gateway
```

---

# Seguridad

TaskFlow implementa varias medidas:

1. Contraseñas protegidas mediante bcryptjs.
2. Autenticación mediante JWT.
3. Roles `user` y `admin`.
4. Middleware para rutas autenticadas.
5. Middleware específico para autorización administrativa.
6. Separación de variables sensibles mediante `.env`.
7. `.env` excluido mediante `.gitignore`.
8. Las contraseñas no se devuelven en el endpoint administrativo.
9. Los usuarios no pueden seleccionar el rol `admin` mediante el registro público.
10. Las tareas se consultan utilizando el propietario autenticado.

---

# Pruebas automatizadas

TaskFlow utiliza Jest y Supertest.

Las pruebas se encuentran en:

```text
backend/tests/
```

Suites:

```text
auth.test.js
tasks.test.js
authorization.test.js
weather.test.js
```

---

## Cobertura funcional

### Autenticación

Se prueba:

- Registro.
- Rol automático `user`.
- Campos faltantes.
- Correo duplicado.
- Login.
- Contraseña incorrecta.
- Usuario inexistente.
- Ruta sin JWT.

### Tareas

Se prueba:

- CREATE.
- READ.
- READ por ID.
- UPDATE.
- Cambio de estado.
- DELETE.
- Prioridad.
- Fecha de vencimiento.
- Búsqueda.
- Filtros.
- Paginación.
- Validaciones incorrectas.
- Tareas inexistentes.

### Autorización

Se prueba:

```text
Sin JWT → 401
user → admin → 403
admin → admin → 200
```

También se comprueba que las contraseñas no aparezcan en la respuesta administrativa.

### API externa

Se utilizan mocks de `fetch()` para que las pruebas sean independientes de Internet.

Se verifica:

- JWT.
- Ciudad requerida.
- Ciudad inexistente.
- Geocodificación.
- Temperatura.
- Humedad.
- Precipitación.
- Viento.
- Unidades.
- Fallos externos.
- Respuestas incompletas.

---

# Ejecutar pruebas

Desde:

```text
backend/
```

ejecutar:

```bash
npm test
```

Resultado final obtenido durante el desarrollo:

```text
Test Suites: 4 passed, 4 total
Tests:       41 passed, 41 total
Snapshots:   0 total
```

---

# Integración continua

El proyecto utiliza GitHub Actions.

Workflow:

```text
.github/workflows/ci.yml
```

Cada `push` o `pull_request` hacia:

```text
main
```

ejecuta:

```text
Checkout
↓
Node.js
↓
MongoDB de pruebas
↓
npm ci
↓
npm test
```

El pipeline ejecuta automáticamente las cuatro suites del backend.

---

# MongoDB Atlas

La versión de producción utiliza MongoDB Atlas.

La base del proyecto es:

```text
taskflow
```

Colecciones principales:

```text
taskflow
├── users
└── tasks
```

TaskFlow utiliza un usuario de base de datos independiente para no compartir credenciales con otros proyectos.

---

# Despliegue

## Backend

Proveedor:

```text
Render Web Service
```

Configuración principal:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
Health Check: /api/health
```

Variables de entorno:

```text
MONGODB_URI
JWT_SECRET
JWT_EXPIRES_IN
NODE_ENV
```

---

## Frontend

Proveedor:

```text
Render Static Site
```

Configuración:

```text
Root Directory: frontend-react
Build Command: npm run build
Publish Directory: dist
```

Para que React Router funcione al acceder directamente a rutas como:

```text
/login
/register
/dashboard
/admin
```

se configuró un rewrite:

```text
Source: /*
Destination: /index.html
Action: Rewrite
```

---

# Flujo general de producción

```text
Usuario
  ↓
React en Render
  ↓
HTTPS
  ↓
Node.js + Express en Render
  ↓
JWT y autorización
  ↓
Mongoose
  ↓
MongoDB Atlas
```

Para información meteorológica:

```text
React
  ↓
TaskFlow Backend
  ↓
Open-Meteo
  ↓
Respuesta normalizada
  ↓
Dashboard
```

---

# Validaciones realizadas

Durante el desarrollo se verificaron manual y automáticamente:

- Registro de usuarios.
- Inicio de sesión.
- JWT.
- Rutas protegidas.
- Usuario regular rechazado en ruta administrativa.
- Administrador autorizado.
- Creación de tareas.
- Consulta de tareas.
- Actualización.
- Cambio de estado.
- Eliminación.
- Prioridad.
- Vencimiento.
- Filtros.
- Búsqueda.
- Paginación.
- Validaciones HTTP 400.
- API externa.
- Manejo de errores externos.
- Diseño responsivo.
- Persistencia en MongoDB Atlas.
- Backend público.
- Frontend público.
- Panel administrativo en producción.
- GitHub Actions.

---

# Evidencias principales del proyecto

Entre las evidencias generadas durante el desarrollo se encuentran:

1. Registro de usuario con asignación automática de `role: user`.
2. Rechazo `403 Forbidden` de usuario regular en una ruta administrativa.
3. Acceso `200 OK` de administrador.
4. Creación de tarea con prioridad y fecha.
5. Actualización de tarea.
6. Cambio de estado.
7. Filtrado por prioridad.
8. Búsqueda por texto.
9. Paginación.
10. Validación `400 Bad Request`.
11. Integración meteorológica.
12. Dashboard React.
13. Vista responsiva.
14. Panel administrativo.
15. 41 pruebas automatizadas aprobadas.
16. Pipeline CI con GitHub Actions.
17. Backend desplegado.
18. Frontend desplegado.
19. Dashboard funcionando en producción.
20. Panel administrativo funcionando en producción.

---

# Estado final

TaskFlow integra:

```text
Frontend React
+
React Router
+
Backend REST
+
Node.js
+
Express
+
MongoDB
+
Mongoose
+
JWT
+
bcryptjs
+
Roles
+
CRUD
+
Validaciones
+
Filtros
+
Búsqueda
+
Paginación
+
API externa
+
Jest
+
Supertest
+
Git
+
GitHub
+
GitHub Actions
+
MongoDB Atlas
+
Render
```

El proyecto se encuentra funcional y desplegado. La limitación conocida corresponde al rate limiting HTTP 429 observado en determinadas consultas del servicio gratuito Open-Meteo desde infraestructura compartida de Render; esta situación no afecta las funciones principales de TaskFlow.

---

# Autor

Jesus Francisco Leyva