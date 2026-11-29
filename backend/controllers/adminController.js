// ==========================================
// CONTROLADOR DE ADMINISTRACIÓN
// ==========================================

const User = require("../models/User");


// ==========================================
// OBTENER USUARIOS
// GET /api/admin/users
// ==========================================

const obtenerUsuarios = async (req, res) => {

  try {

    const usuarios = await User.find()
      .select("-password")
      .sort({
        createdAt: -1
      });


    return res.status(200).json({

      success: true,

      count: usuarios.length,

      users: usuarios

    });


  } catch (error) {

    console.error(
      "Error al obtener usuarios:",
      error.message
    );


    return res.status(500).json({

      success: false,

      message:
        "Error interno del servidor"

    });

  }

};


module.exports = {
  obtenerUsuarios
};