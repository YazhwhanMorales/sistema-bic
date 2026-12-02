const Empleado = require("../models/Empleado");

// GET /api/empleados
const obtenerEmpleados = async (req, res) => {
  try {
    const empleados = await Empleado.find()
      .select("-password")
      .sort({ numEmpleado: 1 });
    res.json(empleados);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener empleados", error: error.message });
  }
};

// POST /api/empleados
const crearEmpleado = async (req, res) => {
  try {
    const { numEmpleado, nombre, apellido, turno, password, rol } = req.body;

    const existe = await Empleado.findOne({ numEmpleado: Number(numEmpleado) });
    if (existe) {
      return res.status(400).json({
        mensaje: `El número de empleado ${numEmpleado} ya está registrado`,
      });
    }

    const nuevoEmpleado = await Empleado.create({
      numEmpleado: Number(numEmpleado),
      nombre,
      apellido,
      turno,
      password,
      rol: rol || "Operador",
    });

    const empleadoSinPass = nuevoEmpleado.toObject();
    delete empleadoSinPass.password;

    res.status(201).json(empleadoSinPass);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al crear empleado", error: error.message });
  }
};

// PUT /api/empleados/:id
const actualizarEmpleado = async (req, res) => {
  try {
    const { numEmpleado, nombre, apellido, turno, password, rol } = req.body;
    const empleado = await Empleado.findById(req.params.id);

    if (!empleado) {
      return res.status(404).json({ mensaje: "Empleado no encontrado" });
    }

    if (numEmpleado && Number(numEmpleado) !== empleado.numEmpleado) {
      const duplicado = await Empleado.findOne({
        numEmpleado: Number(numEmpleado),
      });
      if (duplicado) {
        return res
          .status(400)
          .json({ mensaje: `El número de empleado ${numEmpleado} ya existe` });
      }
      empleado.numEmpleado = Number(numEmpleado);
    }

    if (nombre) empleado.nombre = nombre;
    if (apellido) empleado.apellido = apellido;
    if (turno) empleado.turno = turno;
    if (rol) empleado.rol = rol;
    if (password && password.trim() !== "") {
      empleado.password = password;
    }

    await empleado.save();

    const empleadoSinPass = empleado.toObject();
    delete empleadoSinPass.password;

    res.json(empleadoSinPass);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al actualizar empleado", error: error.message });
  }
};

// DELETE /api/empleados/:id
const eliminarEmpleado = async (req, res) => {
  try {
    const empleado = await Empleado.findById(req.params.id);
    if (!empleado) {
      return res.status(404).json({ mensaje: "Empleado no encontrado" });
    }

    if (empleado._id.toString() === req.usuario._id.toString()) {
      return res
        .status(400)
        .json({ mensaje: "No puedes eliminar tu propio usuario en sesión" });
    }

    await empleado.deleteOne();
    res.json({ mensaje: "Empleado eliminado correctamente" });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al eliminar empleado", error: error.message });
  }
};

module.exports = {
  obtenerEmpleados,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
};
