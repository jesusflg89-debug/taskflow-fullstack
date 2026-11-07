// ==========================================
// MIDDLEWARE DE AUTENTICACIÓN JWT
// ==========================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protegerRuta = async (req, res, next) => {

  try {

    let token;

    // Obtener token del encabezado Authorization
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {

      token =
        req.headers.authorization.split(" ")[1];

    }


    // Validar que exista un token

    if (!token) {

      return res.status(401).json({
        success: false,
        message:
          "Acceso no autorizado. Token no proporcionado."
      });

    }


    // Verificar JWT

    const tokenDecodificado = jwt.verify(
      token,
      process.env.JWT_SECRET
    );


    // Buscar usuario asociado al token

    const usuario = await User.findById(
      tokenDecodificado.id
    );


    if (!usuario) {

      return res.status(401).json({
        success: false,
        message:
          "El usuario asociado al token no existe."
      });

    }


    // Guardar usuario autenticado en la solicitud

    req.user = usuario;


    // Permitir continuar hacia la ruta protegida

    next();


  } catch (error) {

    return res.status(401).json({
      success: false,
      message:
        "Token inválido o expirado."
    });

  }

};


module.exports = protegerRuta;