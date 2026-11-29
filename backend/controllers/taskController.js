// ==========================================
// CONTROLADOR DE TAREAS
// CRUD + FILTROS + BÚSQUEDA + PAGINACIÓN
// ==========================================

const Task = require("../models/Task");


// ==========================================
// CREAR TAREA
// POST /api/tasks
// ==========================================

const crearTarea = async (req, res) => {

  try {

    const {
      title,
      description,
      priority,
      dueDate
    } = req.body;


    // Validar título

    if (
      !title ||
      typeof title !== "string" ||
      title.trim() === ""
    ) {

      return res.status(400).json({
        success: false,
        message:
          "El título de la tarea es obligatorio"
      });

    }


    // Validar prioridad

    const prioridadesPermitidas = [
      "low",
      "medium",
      "high"
    ];


    if (
      priority !== undefined &&
      !prioridadesPermitidas.includes(priority)
    ) {

      return res.status(400).json({
        success: false,
        message:
          "La prioridad debe ser low, medium o high"
      });

    }


    // Validar fecha de vencimiento

    let fechaVencimiento = null;


    if (dueDate) {

      fechaVencimiento =
        new Date(dueDate);


      if (
        Number.isNaN(
          fechaVencimiento.getTime()
        )
      ) {

        return res.status(400).json({
          success: false,
          message:
            "La fecha de vencimiento no es válida"
        });

      }

    }


    // Crear tarea asociada al usuario

    const tarea = await Task.create({

      title:
        title.trim(),

      description:
        typeof description === "string"
          ? description.trim()
          : "",

      priority:
        priority || "medium",

      dueDate:
        fechaVencimiento,

      owner:
        req.user._id

    });


    return res.status(201).json({

      success: true,

      message:
        "Tarea creada correctamente",

      task:
        tarea

    });


  } catch (error) {

    console.error(
      "Error al crear tarea:",
      error.message
    );


    return res.status(500).json({

      success: false,

      message:
        "Error interno del servidor"

    });

  }

};


// ==========================================
// OBTENER TAREAS DEL USUARIO
// GET /api/tasks
//
// Ejemplos:
//
// /api/tasks
// /api/tasks?completed=false
// /api/tasks?priority=high
// /api/tasks?search=reporte
// /api/tasks?page=1&limit=5
//
// También se pueden combinar:
// /api/tasks?completed=false&priority=high&page=1&limit=5
// ==========================================

const obtenerTareas = async (req, res) => {

  try {

    const {
      completed,
      priority,
      search,
      page = 1,
      limit = 5
    } = req.query;


    // ======================================
    // VALIDAR PAGINACIÓN
    // ======================================

    const pagina =
      Number(page);


    const limite =
      Number(limit);


    if (
      !Number.isInteger(pagina) ||
      pagina < 1
    ) {

      return res.status(400).json({

        success: false,

        message:
          "El número de página debe ser un entero mayor que cero"

      });

    }


    if (
      !Number.isInteger(limite) ||
      limite < 1 ||
      limite > 50
    ) {

      return res.status(400).json({

        success: false,

        message:
          "El límite debe ser un entero entre 1 y 50"

      });

    }


    // ======================================
    // CONSTRUIR FILTRO
    // ======================================

    const filtro = {

      owner:
        req.user._id

    };


    // ======================================
    // FILTRO POR ESTADO
    // ======================================

    if (completed !== undefined) {

      if (
        completed !== "true" &&
        completed !== "false"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "El filtro completed debe ser true o false"

        });

      }


      filtro.completed =
        completed === "true";

    }


    // ======================================
    // FILTRO POR PRIORIDAD
    // ======================================

    if (priority !== undefined) {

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

        return res.status(400).json({

          success: false,

          message:
            "La prioridad debe ser low, medium o high"

        });

      }


      filtro.priority =
        priority;

    }


    // ======================================
    // BÚSQUEDA
    // ======================================

    if (
      typeof search === "string" &&
      search.trim() !== ""
    ) {

      // Escapar caracteres especiales
      // de expresiones regulares.

      const textoSeguro =
        search
          .trim()
          .replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
          );


      filtro.$or = [

        {
          title: {
            $regex:
              textoSeguro,

            $options:
              "i"
          }
        },

        {
          description: {
            $regex:
              textoSeguro,

            $options:
              "i"
          }
        }

      ];

    }


    // ======================================
    // CONTAR RESULTADOS
    // ======================================

    const total =
      await Task.countDocuments(
        filtro
      );


    // ======================================
    // CONSULTAR CON PAGINACIÓN
    // ======================================

    const tareas =
      await Task.find(
        filtro
      )

        .sort({
          createdAt: -1
        })

        .skip(
          (pagina - 1) * limite
        )

        .limit(
          limite
        );


    const totalPaginas =
      Math.ceil(
        total / limite
      );


    // ======================================
    // RESPUESTA
    // ======================================

    return res.status(200).json({

      success: true,

      count:
        tareas.length,

      total,

      pagination: {

        page:
          pagina,

        limit:
          limite,

        totalPages:
          totalPaginas,

        hasPreviousPage:
          pagina > 1,

        hasNextPage:
          pagina < totalPaginas

      },

      filters: {

        completed:
          completed ?? null,

        priority:
          priority ?? null,

        search:
          search
            ? search.trim()
            : ""

      },

      tasks:
        tareas

    });


  } catch (error) {

    console.error(
      "Error al obtener tareas:",
      error.message
    );


    return res.status(500).json({

      success: false,

      message:
        "Error interno del servidor"

    });

  }

};


// ==========================================
// OBTENER UNA TAREA POR ID
// GET /api/tasks/:id
// ==========================================

const obtenerTareaPorId =
  async (req, res) => {

    try {

      const tarea =
        await Task.findOne({

          _id:
            req.params.id,

          owner:
            req.user._id

        });


      if (!tarea) {

        return res.status(404).json({

          success: false,

          message:
            "Tarea no encontrada"

        });

      }


      return res.status(200).json({

        success: true,

        task:
          tarea

      });


    } catch (error) {

      console.error(
        "Error al obtener tarea:",
        error.message
      );


      return res.status(400).json({

        success: false,

        message:
          "Identificador de tarea inválido"

      });

    }

  };


// ==========================================
// ACTUALIZAR TAREA
// PUT /api/tasks/:id
// ==========================================

const actualizarTarea =
  async (req, res) => {

    try {

      const tarea =
        await Task.findOne({

          _id:
            req.params.id,

          owner:
            req.user._id

        });


      if (!tarea) {

        return res.status(404).json({

          success: false,

          message:
            "Tarea no encontrada"

        });

      }


      const {
        title,
        description,
        completed,
        priority,
        dueDate
      } = req.body;


      // ======================================
      // TÍTULO
      // ======================================

      if (title !== undefined) {

        if (
          typeof title !== "string" ||
          title.trim() === ""
        ) {

          return res.status(400).json({

            success: false,

            message:
              "El título no puede estar vacío"

          });

        }


        tarea.title =
          title.trim();

      }


      // ======================================
      // DESCRIPCIÓN
      // ======================================

      if (description !== undefined) {

        if (
          typeof description !== "string"
        ) {

          return res.status(400).json({

            success: false,

            message:
              "La descripción debe ser texto"

          });

        }


        tarea.description =
          description.trim();

      }


      // ======================================
      // ESTADO
      // ======================================

      if (completed !== undefined) {

        if (
          typeof completed !== "boolean"
        ) {

          return res.status(400).json({

            success: false,

            message:
              "El estado completed debe ser booleano"

          });

        }


        tarea.completed =
          completed;

      }


      // ======================================
      // PRIORIDAD
      // ======================================

      if (priority !== undefined) {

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

          return res.status(400).json({

            success: false,

            message:
              "La prioridad debe ser low, medium o high"

          });

        }


        tarea.priority =
          priority;

      }


      // ======================================
      // FECHA DE VENCIMIENTO
      // ======================================

      if (dueDate !== undefined) {

        // Permitir eliminar fecha

        if (
          dueDate === null ||
          dueDate === ""
        ) {

          tarea.dueDate =
            null;

        } else {

          const nuevaFecha =
            new Date(dueDate);


          if (
            Number.isNaN(
              nuevaFecha.getTime()
            )
          ) {

            return res.status(400).json({

              success: false,

              message:
                "La fecha de vencimiento no es válida"

            });

          }


          tarea.dueDate =
            nuevaFecha;

        }

      }


      await tarea.save();


      return res.status(200).json({

        success: true,

        message:
          "Tarea actualizada correctamente",

        task:
          tarea

      });


    } catch (error) {

      console.error(
        "Error al actualizar tarea:",
        error.message
      );


      if (
        error.name === "CastError"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Identificador de tarea inválido"

        });

      }


      return res.status(500).json({

        success: false,

        message:
          "Error interno del servidor"

      });

    }

  };


// ==========================================
// CAMBIAR ESTADO
// PATCH /api/tasks/:id/status
// ==========================================

const cambiarEstadoTarea =
  async (req, res) => {

    try {

      const tarea =
        await Task.findOne({

          _id:
            req.params.id,

          owner:
            req.user._id

        });


      if (!tarea) {

        return res.status(404).json({

          success: false,

          message:
            "Tarea no encontrada"

        });

      }


      // Alternar estado

      tarea.completed =
        !tarea.completed;


      await tarea.save();


      return res.status(200).json({

        success: true,

        message:
          tarea.completed
            ? "Tarea marcada como completada"
            : "Tarea marcada como pendiente",

        task:
          tarea

      });


    } catch (error) {

      console.error(
        "Error al cambiar estado:",
        error.message
      );


      if (
        error.name === "CastError"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Identificador de tarea inválido"

        });

      }


      return res.status(500).json({

        success: false,

        message:
          "No fue posible cambiar el estado"

      });

    }

  };


// ==========================================
// ELIMINAR TAREA
// DELETE /api/tasks/:id
// ==========================================

const eliminarTarea =
  async (req, res) => {

    try {

      const tarea =
        await Task.findOne({

          _id:
            req.params.id,

          owner:
            req.user._id

        });


      if (!tarea) {

        return res.status(404).json({

          success: false,

          message:
            "Tarea no encontrada"

        });

      }


      await tarea.deleteOne();


      return res.status(200).json({

        success: true,

        message:
          "Tarea eliminada correctamente"

      });


    } catch (error) {

      console.error(
        "Error al eliminar tarea:",
        error.message
      );


      if (
        error.name === "CastError"
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Identificador de tarea inválido"

        });

      }


      return res.status(500).json({

        success: false,

        message:
          "No fue posible eliminar la tarea"

      });

    }

  };


// ==========================================
// EXPORTAR CONTROLADORES
// ==========================================

module.exports = {

  crearTarea,

  obtenerTareas,

  obtenerTareaPorId,

  actualizarTarea,

  cambiarEstadoTarea,

  eliminarTarea

};