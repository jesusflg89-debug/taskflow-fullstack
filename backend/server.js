// ==========================================
// TASKFLOW - SERVIDOR BACKEND
// ==========================================

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const conectarDB =
  require("./config/database");

const authRoutes =
  require("./routes/authRoutes");

const taskRoutes =
  require("./routes/taskRoutes");

const adminRoutes =
  require("./routes/adminRoutes");

const weatherRoutes =
  require("./routes/weatherRoutes");


// ==========================================
// VARIABLES DE ENTORNO
// ==========================================

dotenv.config();


// ==========================================
// APLICACION EXPRESS
// ==========================================

const app = express();


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());


// ==========================================
// HEALTH CHECK
// ==========================================

app.get(
  "/api/health",
  (req, res) => {

    res.status(200).json({

      success: true,

      message:
        "API de TaskFlow funcionando"

    });

  }
);


// ==========================================
// RUTAS DE AUTENTICACION
// ==========================================

app.use(
  "/api/auth",
  authRoutes
);


// ==========================================
// RUTAS DE TAREAS
// ==========================================

app.use(
  "/api/tasks",
  taskRoutes
);


// ==========================================
// RUTAS ADMINISTRATIVAS
// ==========================================

app.use(
  "/api/admin",
  adminRoutes
);


// ==========================================
// API EXTERNA - CLIMA
// ==========================================

app.use(
  "/api/weather",
  weatherRoutes
);


// ==========================================
// PUERTO
// ==========================================

const PORT =
  process.env.PORT || 3000;


// ==========================================
// INICIAR SERVIDOR
// ==========================================

const iniciarServidor =
  async () => {

    try {

      await conectarDB();


      app.listen(
        PORT,
        () => {

          console.log(
            `Servidor ejecutándose en http://localhost:${PORT}`
          );

        }
      );


    } catch (error) {

      console.error(
        "Error al iniciar TaskFlow:",
        error.message
      );


      process.exit(1);

    }

  };


// ==========================================
// EJECUTAR SOLAMENTE COMO ARCHIVO PRINCIPAL
// ==========================================

if (
  require.main === module
) {

  iniciarServidor();

}


// ==========================================
// EXPORTAR PARA SUPERTEST
// ==========================================

module.exports = app;