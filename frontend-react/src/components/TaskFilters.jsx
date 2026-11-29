// ==========================================
// TASKFLOW
// FILTROS Y BÚSQUEDA DE TAREAS
// ==========================================

function TaskFilters({
  search,
  completed,
  priority,
  onSearchChange,
  onCompletedChange,
  onPriorityChange,
  onLimpiar
}) {

  return (

    <section className="task-filters-card">

      {/* ====================================
          ENCABEZADO
      ==================================== */}

      <div className="section-header">

        <div>

          <h2>
            Buscar y filtrar
          </h2>

          <p>
            Localiza tus tareas por texto,
            estado o nivel de prioridad.
          </p>

        </div>

      </div>


      {/* ====================================
          FILTROS
      ==================================== */}

      <div className="task-filters-grid">


        {/* ==================================
            BÚSQUEDA
        ================================== */}

        <div className="form-group filter-search">

          <label htmlFor="task-search">
            Buscar tarea
          </label>

          <input
            type="search"
            id="task-search"
            name="search"
            value={search}
            onChange={
              (evento) =>
                onSearchChange(
                  evento.target.value
                )
            }
            placeholder="Buscar por título o descripción"
            autoComplete="off"
          />

        </div>


        {/* ==================================
            ESTADO
        ================================== */}

        <div className="form-group">

          <label htmlFor="task-status-filter">
            Estado
          </label>

          <select
            id="task-status-filter"
            name="completed"
            value={completed}
            onChange={
              (evento) =>
                onCompletedChange(
                  evento.target.value
                )
            }
          >

            <option value="">
              Todas
            </option>

            <option value="false">
              Pendientes
            </option>

            <option value="true">
              Completadas
            </option>

          </select>

        </div>


        {/* ==================================
            PRIORIDAD
        ================================== */}

        <div className="form-group">

          <label htmlFor="task-priority-filter">
            Prioridad
          </label>

          <select
            id="task-priority-filter"
            name="priority"
            value={priority}
            onChange={
              (evento) =>
                onPriorityChange(
                  evento.target.value
                )
            }
          >

            <option value="">
              Todas
            </option>

            <option value="high">
              Alta
            </option>

            <option value="medium">
              Media
            </option>

            <option value="low">
              Baja
            </option>

          </select>

        </div>


        {/* ==================================
            LIMPIAR
        ================================== */}

        <div className="filter-actions">

          <button
            type="button"
            className="btn-secondary btn-clear-filters"
            onClick={onLimpiar}
            disabled={
              !search &&
              !completed &&
              !priority
            }
          >
            Limpiar filtros
          </button>

        </div>

      </div>

    </section>

  );

}


export default TaskFilters;