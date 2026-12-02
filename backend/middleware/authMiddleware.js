const jwt = require("jsonwebtoken");
const Empleado = require("../models/Empleado");

const protegerRuta = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.usuario = await Empleado.findById(decoded.id).select("-password");
      if (!req.usuario) {
        return res
          .status(401)
          .json({ mensaje: "Usuario no válido o eliminado" });
      }
      return next();
    } catch (error) {
      return res.status(401).json({ mensaje: "Token inválido o expirado" });
    }
  }

  return res.status(401).json({ mensaje: "No autorizado, falta el token" });
};

const soloAdmin = (req, res, next) => {
  if (req.usuario && req.usuario.rol === "Administrador") {
    return next();
  }
  return res
    .status(403)
    .json({ mensaje: "Acceso denegado: se requiere rol Administrador" });
};

const soloOperador = (req, res, next) => {
  if (req.usuario && req.usuario.rol === "Operador") {
    return next();
  }
  return res
    .status(403)
    .json({ mensaje: "Acceso denegado: se requiere rol Operador" });
};

module.exports = { protegerRuta, soloAdmin, soloOperador };
