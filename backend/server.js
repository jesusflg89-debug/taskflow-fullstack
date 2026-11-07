// ==========================================
// TASKFLOW - SERVIDOR BACKEND
// ==========================================

// Importar dependencias
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const conectarDB = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");

// Cargar variables de entorno
dotenv.config();

// Crear aplicación Express
const app = express();


// ==========================================
// MIDDLEWARE
// ==========================================

// Permitir peticiones desde el frontend
app.use(cors());

// Permitir recibir datos JSON
app.use(express.json());


// ==========================================
// RUTA DE PRUEBA
// ==========================================

app.get("/api/health", (req, res) => {

  res.status(200).json({
    success: true,
    message: "API de TaskFlow funcionando"
  });

});

// ==========================================
// RUTAS DE AUTENTICACIÓN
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
// CONFIGURACIÓN DEL PUERTO
// ==========================================

const PORT = process.env.PORT || 3000;


// ==========================================
// INICIAR SERVIDOR
// ==========================================

const iniciarServidor = async () => {

  try {

    // Primero conectar con MongoDB
    await conectarDB();

    // Después iniciar Express
    app.listen(PORT, () => {

      console.log(
        `Servidor ejecutándose en http://localhost:${PORT}`
      );

    });

  } catch (error) {

    console.error(
      "Error al iniciar TaskFlow:",
      error.message
    );

    process.exit(1);

  }

};

iniciarServidor();