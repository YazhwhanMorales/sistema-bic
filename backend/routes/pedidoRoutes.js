const express = require("express");
const router = express.Router();
const {
  obtenerPedidos,
  importarPedidos,
  eliminarPedido,
} = require("../controllers/pedidoController");
const { protegerRuta, soloAdmin } = require("../middleware/authMiddleware");

router.use(protegerRuta);

router.get("/", obtenerPedidos);
router.post("/importar", soloAdmin, importarPedidos);
router.delete("/:id", soloAdmin, eliminarPedido);

module.exports = router;
