const jwt = require("jsonwebtoken");
const Empleado = require("../models/Empleado");

const generarToken = (empleado) => {
  return jwt.sign(
    {
      id: empleado._id,
      numEmpleado: empleado.numEmpleado,
      rol: empleado.rol,
    },
    process.env.JWT_SECRET,
    { expiresIn: "12h" },
  );
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { numEmpleado, password } = req.body;

    if (!numEmpleado || !password) {
      return res
        .status(400)
        .json({ mensaje: "Ingresa número de empleado y contraseña" });
    }

    const empleado = await Empleado.findOne({
      numEmpleado: Number(numEmpleado),
    });
    if (!empleado) {
      return res.status(401).json({ mensaje: "Credenciales incorrectas" });
    }

    const passwordValido = await empleado.compararPassword(password);
    if (!passwordValido) {
      return res.status(401).json({ mensaje: "Credenciales incorrectas" });
    }

    res.json({
      token: generarToken(empleado),
      usuario: {
        id: empleado._id,
        numEmpleado: empleado.numEmpleado,
        nombre: empleado.nombre,
        apellido: empleado.apellido,
        turno: empleado.turno,
        rol: empleado.rol,
      },
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error en el servidor al iniciar sesión",
      error: error.message,
    });
  }
};

// GET /api/auth/perfil
const obtenerPerfil = async (req, res) => {
  res.json(req.usuario);
};

module.exports = { login, obtenerPerfil };
