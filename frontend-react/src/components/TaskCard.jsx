// ==========================================
// TASKFLOW
// TARJETA DE TAREA
// ==========================================

function TaskCard({
  tarea,
  onCambiarEstado,
  onEditar,
  onEliminar
}) {

  // ========================================
  // PRIORIDAD
  // ========================================

  const obtenerPrioridad = (priority) => {

    const prioridades = {
      low: {
        texto: "Baja",
        clase: "low"
      },

      medium: {
        texto: "Media",
        clase: "medium"
      },

      high: {
        texto: "Alta",
        clase: "high"
      }
    };


    return (
      prioridades[priority] ||
      prioridades.medium
    );

  };


  // ========================================
  // FORMATEAR FECHA
  // ========================================

  const formatearFecha = (fecha) => {

    if (!fecha) {

      return "Sin fecha";

    }


    const fechaLocal =
      new Date(fecha);


    if (
      Number.isNaN(
        fechaLocal.getTime()
      )
    ) {

      return "Fecha invalida";

    }


    return new Intl.DateTimeFormat(
      "es-MX",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
      }
    ).format(fechaLocal);

  };


  // ========================================
  // COMPROBAR VENCIMIENTO
  // ========================================

  const estaVencida = () => {

    if (
      !tarea.dueDate ||
      tarea.completed
    ) {

      return false;

    }


    const vencimiento =
      new Date(tarea.dueDate);


    const hoy =
      new Date();


    vencimiento.setUTCHours(
      23,
      59,
      59,
      999
    );


    return (
      vencimiento.getTime() <
      hoy.getTime()
    );

  };


  const prioridad =
    obtenerPrioridad(
      tarea.priority
    );


  const vencida =
    estaVencida();


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <article
      className={
        tarea.completed
          ? "task-card completed"
          : vencida
            ? "task-card overdue"
            : "task-card"
      }
    >

      <div className="task-card-content">

        <div className="task-card-header">

          <h3>
            {tarea.title}
          </h3>


          <span
            className={
              `priority-badge ${prioridad.clase}`
            }
          >
            {prioridad.texto}
          </span>

        </div>


        <p className="task-description">

          {
            tarea.description ||
            "Sin descripcion"
          }

        </p>


        <div className="task-meta">

          <span
            className={
              tarea.completed
                ? "status-badge completed"
                : "status-badge pending"
            }
          >

            {
              tarea.completed
                ? "Completada"
                : "Pendiente"
            }

          </span>


          <span className="task-due-date">

            <strong>
              Vence:
            </strong>{" "}

            {
              formatearFecha(
                tarea.dueDate
              )
            }

          </span>


          {
            vencida && (

              <span className="overdue-badge">
                Vencida
              </span>

            )
          }

        </div>

      </div>


      <div className="task-actions">

        <button
          type="button"
          className={
            tarea.completed
              ? "btn-task reopen"
              : "btn-task complete"
          }
          onClick={
            () =>
              onCambiarEstado(
                tarea._id
              )
          }
        >

          {
            tarea.completed
              ? "Reabrir"
              : "Completar"
          }

        </button>


        <button
          type="button"
          className="btn-task edit"
          onClick={
            () =>
              onEditar(tarea)
          }
        >
          Editar
        </button>


        <button
          type="button"
          className="btn-task delete"
          onClick={
            () =>
              onEliminar(tarea)
          }
        >
          Eliminar
        </button>

      </div>

    </article>

  );

}


export default TaskCard;