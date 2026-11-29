// ==========================================
// TASKFLOW
// DASHBOARD PRINCIPAL
// ==========================================

import {
  useCallback,
  useEffect,
  useState
} from "react";

import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import TaskCard from "../components/TaskCard";
import TaskFilters from "../components/TaskFilters";
import TaskForm from "../components/TaskForm";
import WeatherPanel from "../components/WeatherPanel";

import {
  actualizarTarea,
  cambiarEstadoTarea,
  crearTarea,
  eliminarTarea,
  obtenerTareas,
  obtenerUsuario
} from "../services/api";


// ==========================================
// CONFIGURACIÓN
// ==========================================

const LIMITE_POR_PAGINA = 5;


// ==========================================
// COMPONENTE
// ==========================================

function Dashboard() {

  const usuario =
    obtenerUsuario();


  // ========================================
  // TAREAS
  // ========================================

  const [
    tareas,
    setTareas
  ] = useState([]);


  const [
    tareaEditar,
    setTareaEditar
  ] = useState(null);


  // ========================================
  // FILTROS
  // ========================================

  const [
    search,
    setSearch
  ] = useState("");


  const [
    searchAplicado,
    setSearchAplicado
  ] = useState("");


  const [
    completed,
    setCompleted
  ] = useState("");


  const [
    priority,
    setPriority
  ] = useState("");


  // ========================================
  // PAGINACIÓN
  // ========================================

  const [
    pagina,
    setPagina
  ] = useState(1);


  const [
    pagination,
    setPagination
  ] = useState({

    page: 1,

    limit:
      LIMITE_POR_PAGINA,

    totalPages: 0,

    hasPreviousPage: false,

    hasNextPage: false

  });


  const [
    totalTareas,
    setTotalTareas
  ] = useState(0);


  // ========================================
  // INTERFAZ
  // ========================================

  const [
    cargando,
    setCargando
  ] = useState(true);


  const [
    mensaje,
    setMensaje
  ] = useState("");


  const [
    tipoMensaje,
    setTipoMensaje
  ] = useState("");


  // ========================================
  // APLICAR BÚSQUEDA CON RETARDO
  // ========================================

  useEffect(() => {

    const temporizador =
      setTimeout(
        () => {

          setSearchAplicado(
            search.trim()
          );

          setPagina(1);

        },
        450
      );


    return () => {

      clearTimeout(
        temporizador
      );

    };

  }, [search]);


  // ========================================
  // MOSTRAR MENSAJE
  // ========================================

  const mostrarMensaje = useCallback(
    (
      texto,
      tipo = "success"
    ) => {

      setMensaje(texto);

      setTipoMensaje(tipo);


      window.setTimeout(
        () => {

          setMensaje("");

          setTipoMensaje("");

        },
        3500
      );

    },
    []
  );


  // ========================================
  // CONSTRUIR CONSULTA
  // ========================================

  const construirQuery =
    useCallback(
      () => {

        const parametros =
          new URLSearchParams();


        parametros.set(
          "page",
          pagina
        );


        parametros.set(
          "limit",
          LIMITE_POR_PAGINA
        );


        if (searchAplicado) {

          parametros.set(
            "search",
            searchAplicado
          );

        }


        if (completed) {

          parametros.set(
            "completed",
            completed
          );

        }


        if (priority) {

          parametros.set(
            "priority",
            priority
          );

        }


        return (
          `?${parametros.toString()}`
        );

      },
      [
        pagina,
        searchAplicado,
        completed,
        priority
      ]
    );


  // ========================================
  // CARGAR TAREAS
  // ========================================

  const cargarTareas =
    useCallback(
      async () => {

        setCargando(true);


        try {

          const respuesta =
            await obtenerTareas(
              construirQuery()
            );


          setTareas(
            respuesta.tasks || []
          );


          setTotalTareas(
            respuesta.total || 0
          );


          setPagination({

            page:
              respuesta.pagination
                ?.page || 1,

            limit:
              respuesta.pagination
                ?.limit ||
              LIMITE_POR_PAGINA,

            totalPages:
              respuesta.pagination
                ?.totalPages || 0,

            hasPreviousPage:
              Boolean(
                respuesta.pagination
                  ?.hasPreviousPage
              ),

            hasNextPage:
              Boolean(
                respuesta.pagination
                  ?.hasNextPage
              )

          });


          /*
            Si después de eliminar la última
            tarea de una página esta queda
            vacía, regresamos una página.
          */

          if (
            respuesta.tasks?.length === 0 &&
            pagina > 1
          ) {

            setPagina(
              pagina - 1
            );

          }


        } catch (error) {

          setTareas([]);

          setTotalTareas(0);


          mostrarMensaje(
            error.message ||
            "No fue posible consultar las tareas.",
            "error"
          );


        } finally {

          setCargando(false);

        }

      },
      [
        construirQuery,
        mostrarMensaje,
        pagina
      ]
    );


  // ========================================
  // CARGA INICIAL Y ACTUALIZACIONES
  // ========================================

  useEffect(() => {

    cargarTareas();

  }, [cargarTareas]);


  // ========================================
  // CREAR O ACTUALIZAR
  // ========================================

  const manejarGuardarTarea =
    async (datos) => {

      if (tareaEditar) {

        await actualizarTarea(
          tareaEditar._id,
          datos
        );


        setTareaEditar(null);


        mostrarMensaje(
          "Tarea actualizada correctamente."
        );


      } else {

        await crearTarea(
          datos
        );


        /*
          Volvemos a la primera página
          para mostrar la tarea nueva.
        */

        setPagina(1);


        mostrarMensaje(
          "Tarea creada correctamente."
        );

      }


      await cargarTareas();

  };


  // ========================================
  // PREPARAR EDICIÓN
  // ========================================

  const manejarEditar =
    (tarea) => {

      setTareaEditar(
        tarea
      );


      window.scrollTo({

        top: 0,

        behavior:
          "smooth"

      });

  };


  // ========================================
  // CANCELAR EDICIÓN
  // ========================================

  const manejarCancelarEdicion =
    () => {

      setTareaEditar(null);

  };


  // ========================================
  // CAMBIAR ESTADO
  // ========================================

  const manejarCambiarEstado =
    async (id) => {

      try {

        const respuesta =
          await cambiarEstadoTarea(
            id
          );


        mostrarMensaje(
          respuesta.message ||
          "Estado actualizado correctamente."
        );


        await cargarTareas();


      } catch (error) {

        mostrarMensaje(
          error.message ||
          "No fue posible cambiar el estado.",
          "error"
        );

      }

  };


  // ========================================
  // ELIMINAR
  // ========================================

  const manejarEliminar =
    async (tarea) => {

      const confirmar =
        window.confirm(

          `¿Deseas eliminar la tarea "${tarea.title}"?`

        );


      if (!confirmar) {

        return;

      }


      try {

        const respuesta =
          await eliminarTarea(
            tarea._id
          );


        /*
          Si se estaba editando la tarea
          eliminada, limpiamos el formulario.
        */

        if (
          tareaEditar?._id ===
          tarea._id
        ) {

          setTareaEditar(null);

        }


        mostrarMensaje(
          respuesta.message ||
          "Tarea eliminada correctamente."
        );


        await cargarTareas();


      } catch (error) {

        mostrarMensaje(
          error.message ||
          "No fue posible eliminar la tarea.",
          "error"
        );

      }

  };


  // ========================================
  // CAMBIOS DE FILTROS
  // ========================================

  const manejarCompletedChange =
    (valor) => {

      setCompleted(valor);

      setPagina(1);

  };


  const manejarPriorityChange =
    (valor) => {

      setPriority(valor);

      setPagina(1);

  };


  const manejarLimpiarFiltros =
    () => {

      setSearch("");

      setSearchAplicado("");

      setCompleted("");

      setPriority("");

      setPagina(1);

  };


  // ========================================
  // CAMBIO DE PÁGINA
  // ========================================

  const manejarCambioPagina =
    (nuevaPagina) => {

      if (
        nuevaPagina < 1 ||
        (
          pagination.totalPages > 0 &&
          nuevaPagina >
          pagination.totalPages
        )
      ) {

        return;

      }


      setPagina(
        nuevaPagina
      );


      window.scrollTo({

        top: 300,

        behavior:
          "smooth"

      });

  };


  // ========================================
  // RESUMEN DE LA PÁGINA ACTUAL
  // ========================================

  const tareasCompletadas =
    tareas.filter(
      (tarea) =>
        tarea.completed
    ).length;


  const tareasPendientes =
    tareas.filter(
      (tarea) =>
        !tarea.completed
    ).length;


  const tareasAltaPrioridad =
    tareas.filter(
      (tarea) =>
        tarea.priority === "high"
    ).length;


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <>

      <Navbar />


      <main className="dashboard-page">


        {/* ==================================
            BIENVENIDA
        ================================== */}

        <section className="dashboard-welcome">

          <div>

            <span className="dashboard-eyebrow">
              Panel de actividades
            </span>


            <h1>

              Hola,{" "}

              {
                usuario?.name ||
                "Usuario"
              }

            </h1>


            <p>
              Organiza tus actividades,
              consulta tus avances y utiliza
              información meteorológica para
              apoyar tu planificación.
            </p>

          </div>


          <div className="dashboard-total">

            <span>
              Total encontrado
            </span>

            <strong>
              {totalTareas}
            </strong>

          </div>

        </section>


        {/* ==================================
            MENSAJES GENERALES
        ================================== */}

        {
          mensaje && (

            <div
              className={
                tipoMensaje === "error"
                  ? "dashboard-message error"
                  : "dashboard-message success"
              }
              role="alert"
            >
              {mensaje}
            </div>

          )
        }


        {/* ==================================
            RESUMEN
        ================================== */}

        <section className="summary-grid">

          <article className="summary-card">

            <span className="summary-label">
              En esta página
            </span>

            <strong>
              {tareas.length}
            </strong>

          </article>


          <article className="summary-card pending">

            <span className="summary-label">
              Pendientes
            </span>

            <strong>
              {tareasPendientes}
            </strong>

          </article>


          <article className="summary-card completed">

            <span className="summary-label">
              Completadas
            </span>

            <strong>
              {tareasCompletadas}
            </strong>

          </article>


          <article className="summary-card high">

            <span className="summary-label">
              Prioridad alta
            </span>

            <strong>
              {tareasAltaPrioridad}
            </strong>

          </article>

        </section>


        {/* ==================================
            CONTENIDO SUPERIOR
        ================================== */}

        <section className="dashboard-top-grid">


          {/* Formulario */}

          <TaskForm

            tareaEditar={
              tareaEditar
            }

            onGuardar={
              manejarGuardarTarea
            }

            onCancelar={
              manejarCancelarEdicion
            }

          />


          {/* Clima */}

          <WeatherPanel />

        </section>


        {/* ==================================
            FILTROS
        ================================== */}

        <TaskFilters

          search={search}

          completed={
            completed
          }

          priority={
            priority
          }

          onSearchChange={
            setSearch
          }

          onCompletedChange={
            manejarCompletedChange
          }

          onPriorityChange={
            manejarPriorityChange
          }

          onLimpiar={
            manejarLimpiarFiltros
          }

        />


        {/* ==================================
            LISTADO
        ================================== */}

        <section className="tasks-section">

          <div className="tasks-section-header">

            <div>

              <h2>
                Mis tareas
              </h2>


              <p>

                {
                  totalTareas === 1
                    ? "Se encontró 1 tarea."
                    : `Se encontraron ${totalTareas} tareas.`
                }

              </p>

            </div>


            <button
              type="button"
              className="btn-secondary"
              onClick={
                cargarTareas
              }
              disabled={cargando}
            >

              {
                cargando
                  ? "Actualizando..."
                  : "Actualizar"
              }

            </button>

          </div>


          {/* Cargando */}

          {
            cargando && (

              <div className="loading-state">

                <div className="loading-spinner">
                </div>

                <p>
                  Cargando tareas...
                </p>

              </div>

            )
          }


          {/* Lista */}

          {
            !cargando &&
            tareas.length > 0 && (

              <div className="tasks-list">

                {
                  tareas.map(
                    (tarea) => (

                      <TaskCard

                        key={
                          tarea._id
                        }

                        tarea={
                          tarea
                        }

                        onCambiarEstado={
                          manejarCambiarEstado
                        }

                        onEditar={
                          manejarEditar
                        }

                        onEliminar={
                          manejarEliminar
                        }

                      />

                    )
                  )
                }

              </div>

            )
          }


          {/* Sin resultados */}

          {
            !cargando &&
            tareas.length === 0 && (

              <div className="empty-state">

                <h3>
                  No hay tareas para mostrar
                </h3>


                <p>
                  Crea una nueva tarea o cambia
                  los filtros de búsqueda.
                </p>

              </div>

            )
          }


          {/* Paginación */}

          {
            !cargando && (

              <Pagination

                pagination={
                  pagination
                }

                onPageChange={
                  manejarCambioPagina
                }

              />

            )
          }

        </section>


      </main>


      {/* ==================================
          FOOTER
      ================================== */}

      <footer className="main-footer">

        <p>
          TaskFlow · Gestión de actividades
          con React, Express y MongoDB.
        </p>

        <p>
          Información meteorológica proporcionada
          por Open-Meteo.
        </p>

      </footer>

    </>

  );

}


export default Dashboard;