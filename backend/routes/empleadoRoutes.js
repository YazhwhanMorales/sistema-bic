const express = require("express");
const router = express.Router();
const {
  obtenerEmpleados,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
} = require("../controllers/empleadoController");
const { protegerRuta, soloAdmin } = require("../middleware/authMiddleware");

router.use(protegerRuta, soloAdmin);

router.get("/", obtenerEmpleados);
router.post("/", crearEmpleado);
router.put("/:id", actualizarEmpleado);
router.delete("/:id", eliminarEmpleado);

module.exports = router;
