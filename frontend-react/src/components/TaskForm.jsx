// ==========================================
// TASKFLOW
// FORMULARIO DE TAREAS
// ==========================================

import {
  useEffect,
  useState
} from "react";


function TaskForm({
  tareaEditar = null,
  onGuardar,
  onCancelar
}) {

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [priority, setPriority] =
    useState("medium");

  const [dueDate, setDueDate] =
    useState("");

  const [mensaje, setMensaje] =
    useState("");

  const [cargando, setCargando] =
    useState(false);


  // ========================================
  // CARGAR TAREA PARA EDICION
  // ========================================

  useEffect(() => {

    if (tareaEditar) {

      setTitle(
        tareaEditar.title || ""
      );

      setDescription(
        tareaEditar.description || ""
      );

      setPriority(
        tareaEditar.priority ||
        "medium"
      );


      if (tareaEditar.dueDate) {

        setDueDate(
          tareaEditar.dueDate.substring(
            0,
            10
          )
        );

      } else {

        setDueDate("");

      }

    } else {

      setTitle("");

      setDescription("");

      setPriority("medium");

      setDueDate("");

      setMensaje("");

    }

  }, [tareaEditar]);


  // ========================================
  // LIMPIAR FORMULARIO
  // ========================================

  const limpiarFormulario = () => {

    setTitle("");

    setDescription("");

    setPriority("medium");

    setDueDate("");

    setMensaje("");

  };


  // ========================================
  // GUARDAR TAREA
  // ========================================

  const manejarSubmit =
    async (evento) => {

      evento.preventDefault();

      setMensaje("");


      const tituloLimpio =
        title.trim();


      if (!tituloLimpio) {

        setMensaje(
          "El titulo de la tarea es obligatorio."
        );

        return;

      }


      if (
        tituloLimpio.length < 3
      ) {

        setMensaje(
          "El titulo debe contener al menos 3 caracteres."
        );

        return;

      }


      const prioridadesPermitidas = [
        "low",
        "medium",
        "high"
      ];


      if (
        !prioridadesPermitidas.includes(
          priority
        )
      ) {

        setMensaje(
          "Selecciona una prioridad valida."
        );

        return;

      }


      const datos = {

        title:
          tituloLimpio,

        description:
          description.trim(),

        priority,

        dueDate:
          dueDate || null

      };


      if (tareaEditar) {

        datos.completed =
          Boolean(
            tareaEditar.completed
          );

      }


      setCargando(true);


      try {

        await onGuardar(
          datos
        );


        if (!tareaEditar) {

          limpiarFormulario();

        }


      } catch (error) {

        setMensaje(
          error.message ||
          "No fue posible guardar la tarea."
        );


      } finally {

        setCargando(false);

      }

    };


  // ========================================
  // CANCELAR EDICION
  // ========================================

  const manejarCancelar = () => {

    limpiarFormulario();


    if (onCancelar) {

      onCancelar();

    }

  };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <section className="task-form-card">

      <div className="section-header">

        <div>

          <h2>

            {
              tareaEditar
                ? "Editar tarea"
                : "Nueva tarea"
            }

          </h2>


          <p>

            {
              tareaEditar
                ? "Modifica los datos de la actividad seleccionada."
                : "Agrega una actividad a tu planificacion."
            }

          </p>

        </div>

      </div>


      <form
        className="task-form"
        onSubmit={manejarSubmit}
      >

        <div className="form-group">

          <label htmlFor="task-title">
            Titulo
          </label>


          <input
            type="text"
            id="task-title"
            name="title"
            value={title}
            onChange={
              (evento) =>
                setTitle(
                  evento.target.value
                )
            }
            placeholder="Ej. Preparar reporte final"
            minLength="3"
            maxLength="120"
            disabled={cargando}
            required
          />

        </div>


        <div className="form-group">

          <label htmlFor="task-description">
            Descripcion
          </label>


          <textarea
            id="task-description"
            name="description"
            value={description}
            onChange={
              (evento) =>
                setDescription(
                  evento.target.value
                )
            }
            placeholder="Describe brevemente la actividad"
            maxLength="500"
            rows="4"
            disabled={cargando}
          />

        </div>


        <div className="form-row">

          <div className="form-group">

            <label htmlFor="task-priority">
              Prioridad
            </label>


            <select
              id="task-priority"
              name="priority"
              value={priority}
              onChange={
                (evento) =>
                  setPriority(
                    evento.target.value
                  )
              }
              disabled={cargando}
            >

              <option value="low">
                Baja
              </option>

              <option value="medium">
                Media
              </option>

              <option value="high">
                Alta
              </option>

            </select>

          </div>


          <div className="form-group">

            <label htmlFor="task-due-date">
              Fecha de vencimiento
            </label>


            <input
              type="date"
              id="task-due-date"
              name="dueDate"
              value={dueDate}
              onChange={
                (evento) =>
                  setDueDate(
                    evento.target.value
                  )
              }
              disabled={cargando}
            />

          </div>

        </div>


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


        <div className="form-actions">

          <button
            type="submit"
            className="btn-primary task-submit"
            disabled={cargando}
          >

            {
              cargando
                ? "Guardando..."
                : tareaEditar
                  ? "Guardar cambios"
                  : "Agregar tarea"
            }

          </button>


          {
            tareaEditar && (

              <button
                type="button"
                className="btn-secondary"
                onClick={manejarCancelar}
                disabled={cargando}
              >
                Cancelar
              </button>

            )
          }

        </div>

      </form>

    </section>

  );

}


export default TaskForm;