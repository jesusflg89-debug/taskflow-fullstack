// ==========================================
// TASKFLOW
// PAGINACION DE TAREAS
// ==========================================

function Pagination({
  pagination,
  onPageChange
}) {

  // ========================================
  // VALIDAR PAGINACION
  // ========================================

  if (
    !pagination ||
    pagination.totalPages <= 1
  ) {

    return null;

  }


  const {
    page,
    totalPages,
    hasPreviousPage,
    hasNextPage
  } = pagination;


  // ========================================
  // PAGINA ANTERIOR
  // ========================================

  const irAnterior = () => {

    if (
      hasPreviousPage &&
      page > 1
    ) {

      onPageChange(
        page - 1
      );

    }

  };


  // ========================================
  // PAGINA SIGUIENTE
  // ========================================

  const irSiguiente = () => {

    if (
      hasNextPage &&
      page < totalPages
    ) {

      onPageChange(
        page + 1
      );

    }

  };


  // ========================================
  // INTERFAZ
  // ========================================

  return (

    <nav
      className="pagination"
      aria-label="Paginacion de tareas"
    >

      <button
        type="button"
        className="pagination-button"
        onClick={irAnterior}
        disabled={!hasPreviousPage}
      >
        Anterior
      </button>


      <div className="pagination-info">

        <span>
          Pagina
        </span>

        <strong>
          {page}
        </strong>

        <span>
          de
        </span>

        <strong>
          {totalPages}
        </strong>

      </div>


      <button
        type="button"
        className="pagination-button"
        onClick={irSiguiente}
        disabled={!hasNextPage}
      >
        Siguiente
      </button>

    </nav>

  );

}


export default Pagination;