// ==========================================
// RUTAS ADMINISTRATIVAS
// ==========================================

const express = require("express");

const {
  obtenerUsuarios
} = require("../controllers/adminController");

const protegerRuta =
  require("../middleware/authMiddleware");

const permitirRoles =
  require("../middleware/roleMiddleware");


const router = express.Router();


// ==========================================
// PROTEGER TODAS LAS RUTAS ADMIN
// ==========================================

router.use(protegerRuta);

router.use(
  permitirRoles("admin")
);


// ==========================================
// CONSULTAR USUARIOS
// ==========================================

router.get(
  "/users",
  obtenerUsuarios
);


module.exports = router;