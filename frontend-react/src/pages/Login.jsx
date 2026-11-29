// ==========================================
// TASKFLOW
// PÁGINA DE INICIO DE SESIÓN
// ==========================================

import {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import {
  guardarSesion,
  iniciarSesion,
  obtenerToken,
  obtenerUsuario
} from "../services/api";


// ==========================================
// COMPONENTE
// ==========================================

function Login() {

  const navigate =
    useNavigate();


  // ========================================
  // ESTADOS
  // ========================================

  const [
    email,
    setEmail
  ] = useState("");


  const [
    password,
    setPassword
  ] = useState("");


  const [
    mensaje,
    setMensaje
  ] = useState("");


  const [
    cargando,
    setCargando
  ] = useState(false);


  // ========================================
  // SI YA EXISTE SESIÓN
  // ========================================

  useEffect(() => {

    const token =
      obtenerToken();


    const usuario =
      obtenerUsuario();


    if (
      token &&
      usuario
    ) {

      if (
        usuario.role === "admin"
      ) {

        navigate(
          "/admin",
          {
            replace: true
          }
        );

      } else {

        navigate(
          "/dashboard",
          {
            replace: true
          }
        );

      }

    }

  }, [navigate]);


  // ========================================
  // LOGIN
  // ========================================

  const manejarSubmit =
    async (evento) => {

      evento.preventDefault();


      setMensaje("");


      // ====================================
      // VALIDACIONES
      // ====================================

      if (
        !email.trim() ||
        !password
      ) {

        setMensaje(
          "Ingresa tu correo electrónico y contraseña."
        );

        return;

      }


      if (
        password.length < 6
      ) {

        setMensaje(
          "La contraseña debe contener al menos 6 caracteres."
        );

        return;

      }


      setCargando(true);


      try {

        // ==================================
        // CONSULTAR BACKEND
        // ==================================

        const respuesta =
          await iniciarSesion({

            email:
              email
                .trim()
                .toLowerCase(),

            password

          });


        // ==================================
        // GUARDAR JWT Y USUARIO
        // ==================================

        guardarSesion(
          respuesta.token,
          respuesta.user
        );


        // ==================================
        // REDIRECCIÓN SEGÚN ROL
        // ==================================

        if (
          respuesta.user.role === "admin"
        ) {

          navigate(
            "/admin",
            {
              replace: true
            }
          );

        } else {

          navigate(
            "/dashboard",
            {
              replace: true
            }
          );

        }


      } catch (error) {

        setMensaje(
          error.message ||
          "No fue posible iniciar sesión."
        );


      } finally {

        setCargando(false);

      }

    };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <main className="auth-page">

      <section className="auth-card">


        {/* ==================================
            IDENTIDAD TASKFLOW
        ================================== */}

        <div className="auth-header">

          <div className="brand-logo">
            TF
          </div>


          <h1>
            TaskFlow
          </h1>


          <p>
            Organiza tus tareas y administra
            tus actividades de manera eficiente.
          </p>

        </div>


        {/* ==================================
            FORMULARIO
        ================================== */}

        <form
          className="auth-form"
          onSubmit={manejarSubmit}
        >

          <h2>
            Iniciar sesión
          </h2>


          {/* Correo */}

          <div className="form-group">

            <label
              htmlFor="email"
            >
              Correo electrónico
            </label>


            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={
                (evento) =>
                  setEmail(
                    evento.target.value
                  )
              }
              placeholder="usuario@correo.com"
              autoComplete="email"
              disabled={cargando}
              required
            />

          </div>


          {/* Contraseña */}

          <div className="form-group">

            <label
              htmlFor="password"
            >
              Contraseña
            </label>


            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={
                (evento) =>
                  setPassword(
                    evento.target.value
                  )
              }
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              minLength="6"
              disabled={cargando}
              required
            />

          </div>


          {/* Mensajes */}

          {
            mensaje && (

              <p
                className="form-message error"
                role="alert"
              >
                {mensaje}
              </p>

            )
          }


          {/* Botón */}

          <button
            type="submit"
            className="btn-primary"
            disabled={cargando}
          >

            {
              cargando
                ? "Iniciando sesión..."
                : "Iniciar sesión"
            }

          </button>

        </form>


        {/* ==================================
            REGISTRO
        ================================== */}

        <div className="auth-footer">

          <p>

            ¿No tienes una cuenta?{" "}

            <Link
              to="/register"
            >
              Crear cuenta
            </Link>

          </p>

        </div>


      </section>

    </main>

  );

}


export default Login;