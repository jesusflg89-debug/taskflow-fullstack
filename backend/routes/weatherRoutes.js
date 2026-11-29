// ==========================================
// RUTAS DE CLIMA
// ==========================================

const express =
  require("express");


const {
  obtenerClima
} = require(
  "../controllers/weatherController"
);


const protegerRuta =
  require(
    "../middleware/authMiddleware"
  );


const router =
  express.Router();


// La información meteorológica
// requiere usuario autenticado.

router.get(
  "/",
  protegerRuta,
  obtenerClima
);


module.exports =
  router;