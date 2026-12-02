const Pedido = require("../models/Pedido");

const PIEZAS_POR_CAJA = 50;

// GET /api/pedidos
const obtenerPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find().sort({ idPedido: 1 });
    res.json(pedidos);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener pedidos", error: error.message });
  }
};

// POST /api/pedidos/importar
const importarPedidos = async (req, res) => {
  try {
    const { pedidos } = req.body;

    if (!Array.isArray(pedidos) || pedidos.length === 0) {
      return res
        .status(400)
        .json({ mensaje: "No se enviaron pedidos para importar" });
    }

    let importados = 0;
    let omitidos = 0;

    for (const item of pedidos) {
      const idPedido = Number(item.id_pedido || item.idPedido);
      const idCliente = Number(item.id_cliente || item.idCliente || 0);
      const cliente = String(item.cliente || "").trim();
      const producto = String(item.producto || "").trim();
      const cantidad = Number(item.cantidad);

      if (!idPedido || !cliente || !producto || !cantidad || cantidad <= 0) {
        omitidos++;
        continue;
      }

      const existe = await Pedido.findOne({ idPedido });
      if (existe) {
        omitidos++;
        continue;
      }

      // RF-22: Calcular cajas necesarias (50 piezas por caja)
      const numeroCajas = Math.ceil(cantidad / PIEZAS_POR_CAJA);

      await Pedido.create({
        idPedido,
        idCliente,
        cliente,
        producto,
        cantidad,
        fecha: new Date(),
        estatus: "no iniciada",
        numeroCajas,
        cajasGeneradas: 0,
        porcentajeAvance: 0,
      });

      importados++;
    }

    res.status(201).json({
      mensaje: `Importación completada: ${importados} pedidos agregados, ${omitidos} omitidos.`,
      importados,
      omitidos,
    });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al importar pedidos", error: error.message });
  }
};

// DELETE /api/pedidos/:id
const eliminarPedido = async (req, res) => {
  try {
    const pedido = await Pedido.findById(req.params.id);
    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    // RF-14: Eliminar pedido solo si está "no iniciada"
    if (pedido.estatus !== "no iniciada") {
      return res.status(400).json({
        mensaje: `No se puede eliminar el pedido #${pedido.idPedido} porque su estatus es "${pedido.estatus}".`,
      });
    }

    await pedido.deleteOne();
    res.json({ mensaje: `Pedido #${pedido.idPedido} eliminado correctamente` });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al eliminar pedido", error: error.message });
  }
};

module.exports = {
  obtenerPedidos,
  importarPedidos,
  eliminarPedido,
};
