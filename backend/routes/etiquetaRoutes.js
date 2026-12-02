const express = require("express");
const router = express.Router();
const {
  obtenerEtiquetas,
  calcularSiguienteCaja,
  crearEtiqueta,
  editarEtiqueta,
  registrarReimpresion,
  eliminarEtiqueta,
  obtenerReporteTurno,
  obtenerAuditoria,
} = require("../controllers/etiquetaController");
const {
  protegerRuta,
  soloOperador,
  soloAdmin,
} = require("../middleware/authMiddleware");

router.use(protegerRuta);

router.get("/", obtenerEtiquetas);
router.get("/siguiente-caja/:idPedido", calcularSiguienteCaja);
router.get("/reporte-turno", soloOperador, obtenerReporteTurno);
router.get("/auditoria", soloAdmin, obtenerAuditoria);

router.post("/", soloOperador, crearEtiqueta);
router.put("/:id", editarEtiqueta);
router.post("/:id/reimprimir", registrarReimpresion);
router.delete("/:id", soloOperador, eliminarEtiqueta);

module.exports = router;
