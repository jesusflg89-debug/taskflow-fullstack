// ==========================================
// CONTROLADOR DE AUTENTICACIÓN
// ==========================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");


// ==========================================
// GENERAR TOKEN JWT
// ==========================================

const generarToken = (usuario) => {

  return jwt.sign(
    {
      id: usuario._id,
      role: usuario.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "2h"
    }
  );

};

// ==========================================
// REGISTRAR USUARIO
// POST /api/auth/register
// ==========================================

const registrarUsuario = async (req, res) => {

  try {

    const {
      name,
      email,
      password
    } = req.body;


    // Validar campos obligatorios

    if (!name || !email || !password) {

      return res.status(400).json({
        success: false,
        message:
          "Nombre, correo electrónico y contraseña son obligatorios"
      });

    }


    // Verificar si el usuario ya existe

    const usuarioExistente =
      await User.findOne({ email });


    if (usuarioExistente) {

      return res.status(400).json({
        success: false,
        message:
          "Ya existe un usuario registrado con este correo electrónico"
      });

    }


    // Crear usuario

    const usuario = await User.create({
      name,
      email,
      password
    });


    // Crear token JWT

    const token = generarToken(
      usuario
    );


    // Respuesta

    return res.status(201).json({

      success: true,

      message:
        "Usuario registrado correctamente",

      token,

      user: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role
      }

    });


  } catch (error) {

    console.error(
      "Error al registrar usuario:",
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
// INICIAR SESIÓN
// POST /api/auth/login
// ==========================================

const iniciarSesion = async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;


    // Validación

    if (!email || !password) {

      return res.status(400).json({
        success: false,
        message:
          "Correo electrónico y contraseña son obligatorios"
      });

    }


    /*
      Buscar usuario.

      Como password tiene select:false
      en User.js, debemos solicitarlo
      explícitamente con +password.
    */

    const usuario =
      await User.findOne({ email })
        .select("+password");


    if (!usuario) {

      return res.status(401).json({
        success: false,
        message:
          "Correo electrónico o contraseña incorrectos"
      });

    }


    // Comparar contraseña

    const passwordCorrecta =
      await usuario.compararPassword(
        password
      );


    if (!passwordCorrecta) {

      return res.status(401).json({
        success: false,
        message:
          "Correo electrónico o contraseña incorrectos"
      });

    }


    // Generar JWT

    const token = generarToken(
      usuario
    );


    return res.status(200).json({

      success: true,

      message:
        "Inicio de sesión correcto",

      token,

      user: {
        id: usuario._id,
        name: usuario.name,
        email: usuario.email,
        role: usuario.role
      }

    });


  } catch (error) {

    console.error(
      "Error al iniciar sesión:",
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
// EXPORTAR CONTROLADORES
// ==========================================

module.exports = {
  registrarUsuario,
  iniciarSesion
};