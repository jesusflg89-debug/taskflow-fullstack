// ==========================================
// TASKFLOW
// PAGINA DE REGISTRO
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
  registrarUsuario,
  obtenerToken,
  obtenerUsuario
} from "../services/api";


function Register() {

  const navigate =
    useNavigate();


  // ========================================
  // ESTADOS
  // ========================================

  const [
    name,
    setName
  ] = useState("");


  const [
    email,
    setEmail
  ] = useState("");


  const [
    password,
    setPassword
  ] = useState("");


  const [
    confirmPassword,
    setConfirmPassword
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
  // COMPROBAR SESION EXISTENTE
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
  // REGISTRAR USUARIO
  // ========================================

  const manejarSubmit =
    async (evento) => {

      evento.preventDefault();


      setMensaje("");


      // ====================================
      // NORMALIZAR DATOS
      // ====================================

      const nombreLimpio =
        name.trim();


      const correoLimpio =
        email
          .trim()
          .toLowerCase();


      // ====================================
      // VALIDAR CAMPOS
      // ====================================

      if (
        !nombreLimpio ||
        !correoLimpio ||
        !password ||
        !confirmPassword
      ) {

        setMensaje(
          "Completa todos los campos."
        );

        return;

      }


      // ====================================
      // VALIDAR NOMBRE
      // ====================================

      if (
        nombreLimpio.length < 2
      ) {

        setMensaje(
          "El nombre debe contener al menos 2 caracteres."
        );

        return;

      }


      // ====================================
      // VALIDAR CONTRASENA
      // ====================================

      if (
        password.length < 6
      ) {

        setMensaje(
          "La contraseña debe contener al menos 6 caracteres."
        );

        return;

      }


      // ====================================
      // CONFIRMAR CONTRASENA
      // ====================================

      if (
        password !==
        confirmPassword
      ) {

        setMensaje(
          "Las contraseñas no coinciden."
        );

        return;

      }


      setCargando(true);


      try {

        // ==================================
        // REGISTRAR EN EL BACKEND
        // ==================================

        const respuesta =
          await registrarUsuario({

            name:
              nombreLimpio,

            email:
              correoLimpio,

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
        // REDIRECCION SEGUN ROL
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
          "No fue posible crear la cuenta."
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


        {/* IDENTIDAD */}

        <div className="auth-header">

          <div className="brand-logo">
            TF
          </div>


          <h1>
            TaskFlow
          </h1>


          <p>
            Crea tu cuenta y comienza
            a organizar tus actividades.
          </p>

        </div>


        {/* FORMULARIO */}

        <form
          className="auth-form"
          onSubmit={manejarSubmit}
        >

          <h2>
            Crear cuenta
          </h2>


          {/* NOMBRE */}

          <div className="form-group">

            <label
              htmlFor="name"
            >
              Nombre
            </label>


            <input
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={
                (evento) =>
                  setName(
                    evento.target.value
                  )
              }
              placeholder="Ingresa tu nombre"
              autoComplete="name"
              minLength="2"
              maxLength="80"
              disabled={cargando}
              required
            />

          </div>


          {/* CORREO */}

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


          {/* CONTRASENA */}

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
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              minLength="6"
              disabled={cargando}
              required
            />

          </div>


          {/* CONFIRMAR CONTRASENA */}

          <div className="form-group">

            <label
              htmlFor="confirmPassword"
            >
              Confirmar contraseña
            </label>


            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={
                (evento) =>
                  setConfirmPassword(
                    evento.target.value
                  )
              }
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              minLength="6"
              disabled={cargando}
              required
            />

          </div>


          {/* MENSAJE DE ERROR */}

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


          {/* BOTON */}

          <button
            type="submit"
            className="btn-primary"
            disabled={cargando}
          >

            {
              cargando
                ? "Creando cuenta..."
                : "Crear cuenta"
            }

          </button>

        </form>


        {/* LOGIN */}

        <div className="auth-footer">

          <p>

            ¿Ya tienes una cuenta?{" "}

            <Link to="/login">
              Iniciar sesión
            </Link>

          </p>

        </div>


      </section>

    </main>

  );

}


export default Register;