// ==========================================
// TASKFLOW
// PANEL DE ADMINISTRACION
// ==========================================

import {
  useCallback,
  useEffect,
  useState
} from "react";

import {
  Link
} from "react-router-dom";

import Navbar from "../components/Navbar";

import {
  obtenerUsuarios,
  obtenerUsuario
} from "../services/api";


function Admin() {

  const usuario =
    obtenerUsuario();


  // ========================================
  // ESTADOS
  // ========================================

  const [
    usuarios,
    setUsuarios
  ] = useState([]);


  const [
    cargando,
    setCargando
  ] = useState(true);


  const [
    mensaje,
    setMensaje
  ] = useState("");


  // ========================================
  // CARGAR USUARIOS
  // ========================================

  const cargarUsuarios =
    useCallback(
      async () => {

        setCargando(true);

        setMensaje("");


        try {

          const respuesta =
            await obtenerUsuarios();


          setUsuarios(
            respuesta.users || []
          );


        } catch (error) {

          setUsuarios([]);


          setMensaje(
            error.message ||
            "No fue posible consultar los usuarios."
          );


        } finally {

          setCargando(false);

        }

      },
      []
    );


  // ========================================
  // CARGA INICIAL
  // ========================================

  useEffect(() => {

    cargarUsuarios();

  }, [cargarUsuarios]);


  // ========================================
  // RESUMEN
  // ========================================

  const totalUsuarios =
    usuarios.length;


  const totalAdministradores =
    usuarios.filter(
      (elemento) =>
        elemento.role === "admin"
    ).length;


  const totalRegulares =
    usuarios.filter(
      (elemento) =>
        elemento.role !== "admin"
    ).length;


  // ========================================
  // FORMATEAR FECHA
  // ========================================

  const formatearFecha =
    (fecha) => {

      if (!fecha) {

        return "Sin fecha";

      }


      const fechaUsuario =
        new Date(fecha);


      if (
        Number.isNaN(
          fechaUsuario.getTime()
        )
      ) {

        return "Fecha invalida";

      }


      return new Intl.DateTimeFormat(
        "es-MX",
        {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }
      ).format(fechaUsuario);

    };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <>

      <Navbar />


      <main className="admin-page">


        {/* ENCABEZADO */}

        <section className="admin-welcome">

          <div>

            <span className="dashboard-eyebrow">
              Administracion
            </span>


            <h1>
              Panel administrativo
            </h1>


            <p>

              Hola,{" "}

              <strong>
                {
                  usuario?.name ||
                  "Administrador"
                }
              </strong>

              . Desde esta seccion puedes consultar
              los usuarios registrados en TaskFlow
              y verificar sus roles.

            </p>

          </div>


          <Link
            to="/dashboard"
            className="admin-dashboard-link"
          >
            Ir a mis tareas
          </Link>

        </section>


        {/* MENSAJE DE ERROR */}

        {
          mensaje && (

            <div
              className="dashboard-message error"
              role="alert"
            >
              {mensaje}
            </div>

          )
        }


        {/* RESUMEN */}

        <section className="admin-summary">

          <article className="admin-summary-card">

            <span>
              Usuarios registrados
            </span>

            <strong>
              {totalUsuarios}
            </strong>

          </article>


          <article
            className="
              admin-summary-card
              admin-role
            "
          >

            <span>
              Administradores
            </span>

            <strong>
              {totalAdministradores}
            </strong>

          </article>


          <article
            className="
              admin-summary-card
              user-role
            "
          >

            <span>
              Usuarios regulares
            </span>

            <strong>
              {totalRegulares}
            </strong>

          </article>

        </section>


        {/* USUARIOS */}

        <section className="admin-users-card">

          <div className="admin-section-header">

            <div>

              <h2>
                Usuarios registrados
              </h2>


              <p>
                Informacion recuperada desde
                la ruta protegida
                GET /api/admin/users.
              </p>

            </div>


            <button
              type="button"
              className="btn-secondary"
              onClick={cargarUsuarios}
              disabled={cargando}
            >

              {
                cargando
                  ? "Actualizando..."
                  : "Actualizar"
              }

            </button>

          </div>


          {/* CARGANDO */}

          {
            cargando && (

              <div className="loading-state">

                <div className="loading-spinner">
                </div>


                <p>
                  Cargando usuarios...
                </p>

              </div>

            )
          }


          {/* TABLA */}

          {
            !cargando &&
            usuarios.length > 0 && (

              <div className="admin-table-wrapper">

                <table className="admin-table">

                  <thead>

                    <tr>

                      <th>
                        Nombre
                      </th>

                      <th>
                        Correo
                      </th>

                      <th>
                        Rol
                      </th>

                      <th>
                        Registro
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {
                      usuarios.map(
                        (elemento) => (

                          <tr
                            key={
                              elemento._id
                            }
                          >

                            <td>

                              <strong>
                                {
                                  elemento.name
                                }
                              </strong>

                            </td>


                            <td>
                              {
                                elemento.email
                              }
                            </td>


                            <td>

                              <span
                                className={
                                  elemento.role === "admin"
                                    ? "admin-table-role admin"
                                    : "admin-table-role user"
                                }
                              >

                                {
                                  elemento.role === "admin"
                                    ? "Administrador"
                                    : "Usuario"
                                }

                              </span>

                            </td>


                            <td>

                              {
                                formatearFecha(
                                  elemento.createdAt
                                )
                              }

                            </td>

                          </tr>

                        )
                      )
                    }

                  </tbody>

                </table>

              </div>

            )
          }


          {/* SIN RESULTADOS */}

          {
            !cargando &&
            usuarios.length === 0 &&
            !mensaje && (

              <div className="empty-state">

                <h3>
                  No hay usuarios registrados
                </h3>


                <p>
                  No se encontraron cuentas
                  disponibles para mostrar.
                </p>

              </div>

            )
          }

        </section>


        {/* SEGURIDAD */}

        <section className="admin-security-card">

          <h2>
            Control de acceso
          </h2>


          <p>
            Esta pantalla requiere una sesion
            autenticada y un usuario con rol
            administrador.
          </p>


          <div className="admin-security-flow">

            <span>
              JWT valido
            </span>

            <strong>
              →
            </strong>

            <span>
              authMiddleware
            </span>

            <strong>
              →
            </strong>

            <span>
              role: admin
            </span>

            <strong>
              →
            </strong>

            <span className="access-approved">
              Acceso autorizado
            </span>

          </div>

        </section>


      </main>


      <footer className="main-footer">

        <p>
          TaskFlow · Panel administrativo
        </p>

        <p>
          Acceso protegido mediante JWT
          y autorizacion basada en roles.
        </p>

      </footer>

    </>

  );

}


export default Admin;