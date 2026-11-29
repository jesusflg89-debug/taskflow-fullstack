// ==========================================
// MIDDLEWARE DE AUTORIZACIÓN POR ROLES
// ==========================================

const permitirRoles = (...rolesPermitidos) => {

  return (req, res, next) => {

    // Verificar que exista un usuario autenticado
    if (!req.user) {

      return res.status(401).json({
        success: false,
        message: "Usuario no autenticado"
      });

    }


    // Verificar que el rol esté autorizado
    if (!rolesPermitidos.includes(req.user.role)) {

      return res.status(403).json({
        success: false,
        message:
          "Acceso denegado. No tienes permisos para realizar esta operación."
      });

    }


    // Usuario autorizado
    next();

  };

};


module.exports = permitirRoles;