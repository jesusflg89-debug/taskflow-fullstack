// ==========================================
// CONTROLADOR DE TAREAS
// CRUD: CREATE, READ, UPDATE, DELETE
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
      description
    } = req.body;


    // Validar título

    if (!title || title.trim() === "") {

      return res.status(400).json({
        success: false,
        message:
          "El título de la tarea es obligatorio"
      });

    }


    // Crear tarea relacionada con el usuario

    const tarea = await Task.create({

      title: title.trim(),

      description:
        description
          ? description.trim()
          : "",

      owner: req.user._id

    });


    return res.status(201).json({

      success: true,

      message:
        "Tarea creada correctamente",

      task: tarea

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
// OBTENER TODAS LAS TAREAS DEL USUARIO
// GET /api/tasks
// ==========================================

const obtenerTareas = async (req, res) => {

  try {

    const tareas = await Task.find({
      owner: req.user._id
    }).sort({
      createdAt: -1
    });


    return res.status(200).json({

      success: true,

      count: tareas.length,

      tasks: tareas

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
// OBTENER UNA TAREA
// GET /api/tasks/:id
// ==========================================

const obtenerTareaPorId =
  async (req, res) => {

    try {

      const tarea = await Task.findOne({

        _id: req.params.id,

        owner: req.user._id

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

        task: tarea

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

      const tarea = await Task.findOne({

        _id: req.params.id,

        owner: req.user._id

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
        description
      } = req.body;


      // Actualizar solamente campos enviados

      if (title !== undefined) {

        if (title.trim() === "") {

          return res.status(400).json({

            success: false,

            message:
              "El título no puede estar vacío"

          });

        }

        tarea.title =
          title.trim();

      }


      if (description !== undefined) {

        tarea.description =
          description.trim();

      }


      await tarea.save();


      return res.status(200).json({

        success: true,

        message:
          "Tarea actualizada correctamente",

        task: tarea

      });


    } catch (error) {

      console.error(
        "Error al actualizar tarea:",
        error.message
      );


      return res.status(400).json({

        success: false,

        message:
          "No fue posible actualizar la tarea"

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

      const tarea = await Task.findOne({

        _id: req.params.id,

        owner: req.user._id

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

        task: tarea

      });


    } catch (error) {

      console.error(
        "Error al cambiar estado:",
        error.message
      );


      return res.status(400).json({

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

      const tarea = await Task.findOne({

        _id: req.params.id,

        owner: req.user._id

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


      return res.status(400).json({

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