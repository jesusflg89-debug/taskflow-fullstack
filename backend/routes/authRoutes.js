// ==========================================
// RUTAS DE AUTENTICACIÓN
// ==========================================

const express = require("express");

const {
  registrarUsuario,
  iniciarSesion
} = require("../controllers/authController");

const router = express.Router();


// ==========================================
// REGISTRO
// POST /api/auth/register
// ==========================================

router.post(
  "/register",
  registrarUsuario
);


// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================

router.post(
  "/login",
  iniciarSesion
);


// ==========================================
// EXPORTAR ROUTER
// ==========================================

module.exports = router;