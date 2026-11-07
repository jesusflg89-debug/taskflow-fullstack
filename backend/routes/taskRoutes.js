// ==========================================
// RUTAS DE TAREAS
// ==========================================

const express = require("express");

const protegerRuta =
  require("../middleware/authMiddleware");

const {
  crearTarea,
  obtenerTareas,
  obtenerTareaPorId,
  actualizarTarea,
  cambiarEstadoTarea,
  eliminarTarea
} = require("../controllers/taskController");

const router = express.Router();


// ==========================================
// PROTEGER TODAS LAS RUTAS
// ==========================================

router.use(protegerRuta);


// ==========================================
// CREATE
// POST /api/tasks
// ==========================================

router.post(
  "/",
  crearTarea
);


// ==========================================
// READ
// GET /api/tasks
// ==========================================

router.get(
  "/",
  obtenerTareas
);


// ==========================================
// READ POR ID
// GET /api/tasks/:id
// ==========================================

router.get(
  "/:id",
  obtenerTareaPorId
);


// ==========================================
// UPDATE
// PUT /api/tasks/:id
// ==========================================

router.put(
  "/:id",
  actualizarTarea
);


// ==========================================
// CAMBIAR ESTADO
// PATCH /api/tasks/:id/status
// ==========================================

router.patch(
  "/:id/status",
  cambiarEstadoTarea
);


// ==========================================
// DELETE
// DELETE /api/tasks/:id
// ==========================================

router.delete(
  "/:id",
  eliminarTarea
);


// ==========================================
// EXPORTAR ROUTER
// ==========================================

module.exports = router;