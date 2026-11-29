// ==========================================
// TASKFLOW
// BARRA DE NAVEGACION
// ==========================================

import {
  NavLink,
  useNavigate
} from "react-router-dom";

import {
  cerrarSesion,
  obtenerUsuario
} from "../services/api";


function Navbar() {

  const navigate = useNavigate();

  const usuario = obtenerUsuario();


  // ========================================
  // CERRAR SESION
  // ========================================

  const manejarLogout = () => {

    cerrarSesion();

    navigate(
      "/login",
      {
        replace: true
      }
    );

  };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <header className="main-header">

      <div className="navbar-container">


        {/* IDENTIDAD TASKFLOW */}

        <NavLink
          to="/dashboard"
          className="navbar-brand"
        >

          <div className="brand-logo navbar-logo">
            TF
          </div>


          <div className="navbar-brand-text">

            <strong>
              TaskFlow
            </strong>

            <span>
              Gestion de actividades
            </span>

          </div>

        </NavLink>


        {/* NAVEGACION */}

        <nav className="navbar-links">

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive
                ? "nav-link active"
                : "nav-link"
            }
          >
            Mis tareas
          </NavLink>


          {usuario?.role === "admin" && (

            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive
                  ? "nav-link active"
                  : "nav-link"
              }
            >
              Administracion
            </NavLink>

          )}

        </nav>


        {/* USUARIO */}

        <div className="navbar-user">

          <div className="navbar-user-info">

            <strong>
              {usuario?.name || "Usuario"}
            </strong>


            <span
              className={
                usuario?.role === "admin"
                  ? "role-badge admin"
                  : "role-badge user"
              }
            >

              {usuario?.role === "admin"
                ? "Administrador"
                : "Usuario"
              }

            </span>

          </div>


          <button
            type="button"
            className="btn-logout"
            onClick={manejarLogout}
          >
            Cerrar sesion
          </button>

        </div>


      </div>

    </header>

  );

}


export default Navbar;