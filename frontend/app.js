// ==========================================
// TASKFLOW - FRONTEND
// app.js
// ==========================================


// ==========================================
// CONFIGURACIÓN DE LA API
// ==========================================

const API_URL = "http://localhost:3000/api";


// ==========================================
// LOCALSTORAGE
// ==========================================

const obtenerToken = () => {
  return localStorage.getItem("taskflowToken");
};


const obtenerUsuario = () => {

  const usuarioGuardado =
    localStorage.getItem("taskflowUser");

  if (!usuarioGuardado) {
    return null;
  }

  try {

    return JSON.parse(usuarioGuardado);

  } catch (error) {

    console.error(
      "No se pudo leer el usuario:",
      error
    );

    return null;

  }

};


const guardarSesion = (token, usuario) => {

  localStorage.setItem(
    "taskflowToken",
    token
  );

  localStorage.setItem(
    "taskflowUser",
    JSON.stringify(usuario)
  );

};


const cerrarSesion = () => {

  localStorage.removeItem(
    "taskflowToken"
  );

  localStorage.removeItem(
    "taskflowUser"
  );

  window.location.href =
    "login.html";

};


// ==========================================
// MENSAJES
// ==========================================

const mostrarMensaje = (
  elemento,
  mensaje,
  tipo = "error"
) => {

  if (!elemento) {
    return;
  }

  elemento.textContent = mensaje;

  elemento.classList.toggle(
    "exito",
    tipo === "exito"
  );

};


const limpiarMensaje = (elemento) => {

  if (!elemento) {
    return;
  }

  elemento.textContent = "";

  elemento.classList.remove(
    "exito"
  );

};


// ==========================================
// PETICIONES A LA API
// ==========================================

const realizarPeticion = async (
  endpoint,
  opciones = {}
) => {

  const token = obtenerToken();


  const configuracion = {

    ...opciones,

    headers: {

      "Content-Type":
        "application/json",

      ...opciones.headers

    }

  };


  // Agregar JWT cuando exista

  if (token) {

    configuracion.headers.Authorization =
      `Bearer ${token}`;

  }


  try {

    const respuesta = await fetch(
      `${API_URL}${endpoint}`,
      configuracion
    );


    const datos =
      await respuesta.json();


    /*
      Si el token es inválido o expiró,
      cerrar la sesión.
    */

    if (
      respuesta.status === 401 &&
      endpoint.startsWith("/tasks")
    ) {

      localStorage.removeItem(
        "taskflowToken"
      );

      localStorage.removeItem(
        "taskflowUser"
      );

      window.location.href =
        "login.html";

      throw new Error(
        "La sesión expiró. Inicia sesión nuevamente."
      );

    }


    if (!respuesta.ok) {

      throw new Error(
        datos.message ||
        "Ocurrió un error en la solicitud."
      );

    }


    return datos;


  } catch (error) {

    /*
      Un error de fetch puede ocurrir
      cuando el servidor no está activo.
    */

    if (error instanceof TypeError) {

      throw new Error(
        "No fue posible conectar con el servidor de TaskFlow."
      );

    }


    throw error;

  }

};


// ==========================================
// REGISTRO DE USUARIO
// register.html
// ==========================================

const formularioRegistro =
  document.querySelector(
    "#register-form"
  );


if (formularioRegistro) {

  const mensajeRegistro =
    document.querySelector(
      "#mensaje-registro"
    );


  formularioRegistro.addEventListener(
    "submit",
    async (evento) => {

      evento.preventDefault();

      limpiarMensaje(
        mensajeRegistro
      );


      const name =
        document.querySelector(
          "#name"
        ).value.trim();


      const email =
        document.querySelector(
          "#email"
        ).value.trim();


      const password =
        document.querySelector(
          "#password"
        ).value;


      const confirmarPassword =
        document.querySelector(
          "#confirm-password"
        ).value;


      // Validaciones del frontend

      if (
        !name ||
        !email ||
        !password ||
        !confirmarPassword
      ) {

        mostrarMensaje(
          mensajeRegistro,
          "Completa todos los campos."
        );

        return;

      }


      if (name.length < 2) {

        mostrarMensaje(
          mensajeRegistro,
          "El nombre debe contener al menos 2 caracteres."
        );

        return;

      }


      if (password.length < 6) {

        mostrarMensaje(
          mensajeRegistro,
          "La contraseña debe contener al menos 6 caracteres."
        );

        return;

      }


      if (
        password !==
        confirmarPassword
      ) {

        mostrarMensaje(
          mensajeRegistro,
          "Las contraseñas no coinciden."
        );

        return;

      }


      const boton =
        formularioRegistro.querySelector(
          'button[type="submit"]'
        );


      boton.disabled = true;

      boton.textContent =
        "Creando cuenta...";


      try {

        const datos =
          await realizarPeticion(
            "/auth/register",
            {
              method: "POST",

              body: JSON.stringify({
                name,
                email,
                password
              })
            }
          );


        guardarSesion(
          datos.token,
          datos.user
        );


        mostrarMensaje(
          mensajeRegistro,
          "Cuenta creada correctamente.",
          "exito"
        );


        setTimeout(() => {

          window.location.href =
            "index.html";

        }, 700);


      } catch (error) {

        mostrarMensaje(
          mensajeRegistro,
          error.message
        );


      } finally {

        boton.disabled = false;

        boton.textContent =
          "Crear cuenta";

      }

    }
  );

}


// ==========================================
// INICIO DE SESIÓN
// login.html
// ==========================================

const formularioLogin =
  document.querySelector(
    "#login-form"
  );


if (formularioLogin) {

  const mensajeLogin =
    document.querySelector(
      "#mensaje-login"
    );


  /*
    Si ya existe una sesión,
    enviar al dashboard.
  */

  if (obtenerToken()) {

    window.location.href =
      "index.html";

  }


  formularioLogin.addEventListener(
    "submit",
    async (evento) => {

      evento.preventDefault();

      limpiarMensaje(
        mensajeLogin
      );


      const email =
        document.querySelector(
          "#email"
        ).value.trim();


      const password =
        document.querySelector(
          "#password"
        ).value;


      if (!email || !password) {

        mostrarMensaje(
          mensajeLogin,
          "Ingresa el correo electrónico y la contraseña."
        );

        return;

      }


      const boton =
        formularioLogin.querySelector(
          'button[type="submit"]'
        );


      boton.disabled = true;

      boton.textContent =
        "Iniciando sesión...";


      try {

        const datos =
          await realizarPeticion(
            "/auth/login",
            {
              method: "POST",

              body: JSON.stringify({
                email,
                password
              })
            }
          );


        guardarSesion(
          datos.token,
          datos.user
        );


        mostrarMensaje(
          mensajeLogin,
          "Inicio de sesión correcto.",
          "exito"
        );


        setTimeout(() => {

          window.location.href =
            "index.html";

        }, 500);


      } catch (error) {

        mostrarMensaje(
          mensajeLogin,
          error.message
        );


      } finally {

        boton.disabled = false;

        boton.textContent =
          "Iniciar sesión";

      }

    }
  );

}


// ==========================================
// DASHBOARD
// index.html
// ==========================================

const formularioTarea =
  document.querySelector(
    "#task-form"
  );


if (formularioTarea) {

  // Proteger página principal

  const token =
    obtenerToken();

  const usuario =
    obtenerUsuario();


  if (!token || !usuario) {

    window.location.href =
      "login.html";

  }


  // Elementos del dashboard

  const nombreUsuario =
    document.querySelector(
      "#nombre-usuario"
    );


  const botonLogout =
    document.querySelector(
      "#btn-logout"
    );


  const botonRecargar =
    document.querySelector(
      "#btn-recargar"
    );


  const entradaTitulo =
    document.querySelector(
      "#task-title"
    );


  const entradaDescripcion =
    document.querySelector(
      "#task-description"
    );


  const mensajeTarea =
    document.querySelector(
      "#mensaje-tarea"
    );


  const mensajeAPI =
    document.querySelector(
      "#mensaje-api"
    );


  const listaTareas =
    document.querySelector(
      "#lista-tareas"
    );


  const listaVacia =
    document.querySelector(
      "#lista-vacia"
    );


  const totalTareas =
    document.querySelector(
      "#total-tareas"
    );


  const tareasPendientes =
    document.querySelector(
      "#tareas-pendientes"
    );


  const tareasCompletadas =
    document.querySelector(
      "#tareas-completadas"
    );


  let tareas = [];


  // Mostrar nombre del usuario

  if (nombreUsuario && usuario) {

    nombreUsuario.textContent =
      usuario.name;

  }


  // Cerrar sesión

  if (botonLogout) {

    botonLogout.addEventListener(
      "click",
      cerrarSesion
    );

  }


  // Actualizar manualmente

  if (botonRecargar) {

    botonRecargar.addEventListener(
      "click",
      () => {

        obtenerTareas();

      }
    );

  }


  // ========================================
  // ESCAPAR CONTENIDO HTML
  // ========================================

  const escaparHTML = (texto) => {

    const elemento =
      document.createElement("div");

    elemento.textContent =
      texto || "";

    return elemento.innerHTML;

  };


  // ========================================
  // ACTUALIZAR RESUMEN
  // ========================================

  const actualizarResumen = () => {

    const total =
      tareas.length;


    const completadas =
      tareas.filter(
        (tarea) =>
          tarea.completed
      ).length;


    const pendientes =
      total - completadas;


    totalTareas.textContent =
      total;

    tareasPendientes.textContent =
      pendientes;

    tareasCompletadas.textContent =
      completadas;

  };


  // ========================================
  // RENDERIZAR TAREAS
  // ========================================

  const renderizarTareas = () => {

    listaTareas.innerHTML = "";


    tareas.forEach((tarea) => {

      const elementoTarea =
        document.createElement("li");


      elementoTarea.className =
        tarea.completed
          ? "task-item completed"
          : "task-item";


      elementoTarea.innerHTML = `

        <div class="task-info">

          <h3>
            ${escaparHTML(tarea.title)}
          </h3>

          <p>
            ${
              escaparHTML(
                tarea.description
              ) ||
              "Sin descripción"
            }
          </p>

          <span class="task-status">
            ${
              tarea.completed
                ? "Completada"
                : "Pendiente"
            }
          </span>

        </div>


        <div class="task-actions">

          <button
            type="button"
            class="btn-complete"
            data-action="status"
            data-id="${tarea._id}"
          >
            ${
              tarea.completed
                ? "Marcar pendiente"
                : "Completar"
            }
          </button>


          <button
            type="button"
            class="btn-edit"
            data-action="edit"
            data-id="${tarea._id}"
          >
            Editar
          </button>


          <button
            type="button"
            class="btn-delete"
            data-action="delete"
            data-id="${tarea._id}"
          >
            Eliminar
          </button>

        </div>

      `;


      listaTareas.appendChild(
        elementoTarea
      );

    });


    listaVacia.hidden =
      tareas.length > 0;


    actualizarResumen();

  };


  // ========================================
  // OBTENER TAREAS
  // GET /api/tasks
  // ========================================

  const obtenerTareas = async () => {

    limpiarMensaje(
      mensajeAPI
    );


    try {

      const datos =
        await realizarPeticion(
          "/tasks"
        );


      tareas =
        datos.tasks || [];


      renderizarTareas();


    } catch (error) {

      mostrarMensaje(
        mensajeAPI,
        error.message
      );

    }

  };


  // ========================================
  // CREAR TAREA
  // POST /api/tasks
  // ========================================

  formularioTarea.addEventListener(
    "submit",
    async (evento) => {

      evento.preventDefault();

      limpiarMensaje(
        mensajeTarea
      );


      const title =
        entradaTitulo.value.trim();


      const description =
        entradaDescripcion.value.trim();


      if (!title) {

        mostrarMensaje(
          mensajeTarea,
          "El título de la tarea es obligatorio."
        );

        entradaTitulo.focus();

        return;

      }


      if (title.length < 3) {

        mostrarMensaje(
          mensajeTarea,
          "El título debe contener al menos 3 caracteres."
        );

        return;

      }


      const boton =
        formularioTarea.querySelector(
          'button[type="submit"]'
        );


      boton.disabled = true;

      boton.textContent =
        "Agregando...";


      try {

        await realizarPeticion(
          "/tasks",
          {
            method: "POST",

            body: JSON.stringify({
              title,
              description
            })
          }
        );


        formularioTarea.reset();


        mostrarMensaje(
          mensajeTarea,
          "Tarea agregada correctamente.",
          "exito"
        );


        await obtenerTareas();


      } catch (error) {

        mostrarMensaje(
          mensajeTarea,
          error.message
        );


      } finally {

        boton.disabled = false;

        boton.textContent =
          "Agregar tarea";

      }

    }
  );


  // ========================================
  // ACCIONES SOBRE TAREAS
  // ========================================

  listaTareas.addEventListener(
    "click",
    async (evento) => {

      const boton =
        evento.target.closest(
          "button"
        );


      if (!boton) {
        return;
      }


      const id =
        boton.dataset.id;


      const accion =
        boton.dataset.action;


      const tarea =
        tareas.find(
          (elemento) =>
            elemento._id === id
        );


      if (!tarea) {
        return;
      }


      // Deshabilitar mientras se procesa

      boton.disabled = true;


      try {

        // Cambiar estado

        if (accion === "status") {

          await realizarPeticion(
            `/tasks/${id}/status`,
            {
              method: "PATCH"
            }
          );

        }


        // Editar

        if (accion === "edit") {

          let nuevoTitulo =
            window.prompt(
              "Nuevo título de la tarea:",
              tarea.title
            );


          if (nuevoTitulo === null) {

            boton.disabled = false;

            return;

          }


          nuevoTitulo =
            nuevoTitulo.trim();


          if (
            nuevoTitulo.length < 3
          ) {

            mostrarMensaje(
              mensajeAPI,
              "El título debe contener al menos 3 caracteres."
            );

            boton.disabled = false;

            return;

          }


          let nuevaDescripcion =
            window.prompt(
              "Nueva descripción:",
              tarea.description || ""
            );


          if (
            nuevaDescripcion === null
          ) {

            boton.disabled = false;

            return;

          }


          nuevaDescripcion =
            nuevaDescripcion.trim();


          await realizarPeticion(
            `/tasks/${id}`,
            {
              method: "PUT",

              body: JSON.stringify({

                title:
                  nuevoTitulo,

                description:
                  nuevaDescripcion

              })
            }
          );

        }


        // Eliminar

        if (accion === "delete") {

          const confirmar =
            window.confirm(
              `¿Deseas eliminar la tarea "${tarea.title}"?`
            );


          if (!confirmar) {

            boton.disabled = false;

            return;

          }


          await realizarPeticion(
            `/tasks/${id}`,
            {
              method: "DELETE"
            }
          );

        }


        limpiarMensaje(
          mensajeAPI
        );


        await obtenerTareas();


      } catch (error) {

        mostrarMensaje(
          mensajeAPI,
          error.message
        );


      } finally {

        boton.disabled = false;

      }

    }
  );


  // ========================================
  // CARGA INICIAL
  // ========================================

  obtenerTareas();

}