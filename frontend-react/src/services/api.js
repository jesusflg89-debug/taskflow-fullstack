// ==========================================
// TASKFLOW - SERVICIO API
// ==========================================

const API_URL =
  "https://taskflow-backend-nh99.onrender.com/api";


// ==========================================
// SESIÓN
// ==========================================

export const obtenerToken = () => {

  return localStorage.getItem(
    "taskflowToken"
  );

};


export const obtenerUsuario = () => {

  const usuario =
    localStorage.getItem(
      "taskflowUser"
    );


  if (!usuario) {
    return null;
  }


  try {

    return JSON.parse(usuario);

  } catch {

    return null;

  }

};


export const guardarSesion = (
  token,
  user
) => {

  localStorage.setItem(
    "taskflowToken",
    token
  );

  localStorage.setItem(
    "taskflowUser",
    JSON.stringify(user)
  );

};


export const cerrarSesion = () => {

  localStorage.removeItem(
    "taskflowToken"
  );

  localStorage.removeItem(
    "taskflowUser"
  );

};


// ==========================================
// PETICIÓN GENERAL
// ==========================================

export const apiRequest = async (
  endpoint,
  options = {}
) => {

  const token =
    obtenerToken();


  const config = {

    ...options,

    headers: {

      "Content-Type":
        "application/json",

      ...options.headers

    }

  };


  if (token) {

    config.headers.Authorization =
      `Bearer ${token}`;

  }


  try {

    const response =
      await fetch(
        `${API_URL}${endpoint}`,
        config
      );


    const data =
      await response.json();


    if (!response.ok) {

      /*
        Una respuesta 401 en una ruta
        protegida invalida la sesión.
      */

      if (response.status === 401) {

        cerrarSesion();

      }


      throw new Error(
        data.message ||
        `Error HTTP ${response.status}`
      );

    }


    return data;


  } catch (error) {

    if (error instanceof TypeError) {

      throw new Error(
        "No fue posible conectar con el servidor de TaskFlow."
      );

    }


    throw error;

  }

};


// ==========================================
// AUTENTICACIÓN
// ==========================================

export const registrarUsuario = (
  datos
) => {

  return apiRequest(
    "/auth/register",
    {
      method: "POST",
      body:
        JSON.stringify(datos)
    }
  );

};


export const iniciarSesion = (
  datos
) => {

  return apiRequest(
    "/auth/login",
    {
      method: "POST",
      body:
        JSON.stringify(datos)
    }
  );

};


// ==========================================
// TAREAS
// ==========================================

export const obtenerTareas = (
  query = ""
) => {

  return apiRequest(
    `/tasks${query}`
  );

};


export const obtenerTareaPorId = (
  id
) => {

  return apiRequest(
    `/tasks/${id}`
  );

};


export const crearTarea = (
  datos
) => {

  return apiRequest(
    "/tasks",
    {
      method: "POST",
      body:
        JSON.stringify(datos)
    }
  );

};


export const actualizarTarea = (
  id,
  datos
) => {

  return apiRequest(
    `/tasks/${id}`,
    {
      method: "PUT",
      body:
        JSON.stringify(datos)
    }
  );

};


export const cambiarEstadoTarea = (
  id
) => {

  return apiRequest(
    `/tasks/${id}/status`,
    {
      method: "PATCH"
    }
  );

};


export const eliminarTarea = (
  id
) => {

  return apiRequest(
    `/tasks/${id}`,
    {
      method: "DELETE"
    }
  );

};


// ==========================================
// ADMINISTRACIÓN
// ==========================================

export const obtenerUsuarios = () => {

  return apiRequest(
    "/admin/users"
  );

};


// ==========================================
// API EXTERNA - CLIMA
// ==========================================

export const obtenerClima = (
  ciudad
) => {

  return apiRequest(
    `/weather?city=${
      encodeURIComponent(ciudad)
    }`
  );

};