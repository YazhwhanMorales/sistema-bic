const Etiqueta = require("../models/Etiqueta");
const Pedido = require("../models/Pedido");
const Auditoria = require("../models/Auditoria");

const PIEZAS_POR_CAJA = 50;

// Recalcular progreso y estatus del pedido (RF-13, RF-15)
const sincronizarEstadoPedido = async (idPedido) => {
  const pedido = await Pedido.findOne({ idPedido });
  if (!pedido) return null;

  const totalEtiquetas = await Etiqueta.countDocuments({ idPedido });
  const porcentaje = Math.min(
    100,
    Math.round((totalEtiquetas / pedido.numeroCajas) * 100),
  );

  let nuevoEstatus = "no iniciada";
  if (totalEtiquetas >= pedido.numeroCajas) {
    nuevoEstatus = "terminado";
  } else if (totalEtiquetas > 0) {
    nuevoEstatus = "progreso";
  }

  pedido.cajasGeneradas = totalEtiquetas;
  pedido.porcentajeAvance = porcentaje;
  pedido.estatus = nuevoEstatus;
  await pedido.save();

  return pedido;
};

// GET /api/etiquetas
const obtenerEtiquetas = async (req, res) => {
  try {
    const etiquetas = await Etiqueta.find().sort({ idEtiqueta: -1 });
    res.json(etiquetas);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener etiquetas", error: error.message });
  }
};

// GET /api/etiquetas/siguiente-caja/:idPedido (RF-05, RF-22)
const calcularSiguienteCaja = async (req, res) => {
  try {
    const idPedido = Number(req.params.idPedido);
    const pedido = await Pedido.findOne({ idPedido });

    if (!pedido) {
      return res.status(404).json({ mensaje: "Pedido no encontrado" });
    }

    const etiquetasExistentes = await Etiqueta.find({ idPedido }).sort({
      caja: 1,
    });

    if (etiquetasExistentes.length >= pedido.numeroCajas) {
      return res.json({
        completado: true,
        mensaje: `El pedido #${idPedido} ya tiene todas sus etiquetas generadas (${pedido.numeroCajas}/${pedido.numeroCajas}).`,
        caja: null,
        piezas: 0,
        numeroCajas: pedido.numeroCajas,
        cajasGeneradas: etiquetasExistentes.length,
      });
    }

    const cajasUsadas = new Set(etiquetasExistentes.map((e) => e.caja));
    let siguienteCaja = 1;
    while (cajasUsadas.has(siguienteCaja)) {
      siguienteCaja++;
    }

    const residuo = pedido.cantidad % PIEZAS_POR_CAJA;
    const piezas =
      siguienteCaja === pedido.numeroCajas && residuo !== 0
        ? residuo
        : PIEZAS_POR_CAJA;

    res.json({
      completado: false,
      caja: siguienteCaja,
      piezas,
      numeroCajas: pedido.numeroCajas,
      cajasGeneradas: etiquetasExistentes.length,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al calcular siguiente caja",
      error: error.message,
    });
  }
};

// POST /api/etiquetas (RF-07, RF-15, RF-22)
const crearEtiqueta = async (req, res) => {
  try {
    const { idPedido, idCliente, cliente, producto, caja, piezas } = req.body;

    const numPedido = Number(idPedido);
    const numCaja = Number(caja);
    const numPiezas = Number(piezas);

    if (numCaja <= 0 || numPiezas <= 0) {
      return res
        .status(400)
        .json({ mensaje: "La caja y las piezas deben ser mayores a cero" });
    }

    const pedido = await Pedido.findOne({ idPedido: numPedido });
    if (!pedido) {
      return res
        .status(404)
        .json({ mensaje: `El pedido #${numPedido} no existe` });
    }

    // RF-22: No generar más etiquetas de las necesarias
    const countActual = await Etiqueta.countDocuments({ idPedido: numPedido });
    if (countActual >= pedido.numeroCajas) {
      return res.status(400).json({
        mensaje: `Límite alcanzado: el pedido #${numPedido} solo requiere ${pedido.numeroCajas} etiquetas.`,
      });
    }

    const cajaRepetida = await Etiqueta.findOne({
      idPedido: numPedido,
      caja: numCaja,
    });
    if (cajaRepetida) {
      return res.status(400).json({
        mensaje: `La caja #${numCaja} ya fue registrada para el pedido #${numPedido}.`,
      });
    }

    const ultimaEtiqueta = await Etiqueta.findOne().sort({ idEtiqueta: -1 });
    const nuevoIdEtiqueta = ultimaEtiqueta ? ultimaEtiqueta.idEtiqueta + 1 : 1;

    const nuevaEtiqueta = await Etiqueta.create({
      idEtiqueta: nuevoIdEtiqueta,
      idPedido: numPedido,
      idCliente: Number(idCliente || pedido.idCliente),
      cliente: cliente || pedido.cliente,
      producto: producto || pedido.producto,
      caja: numCaja,
      piezas: numPiezas,
      fecha: new Date(),
      creadoPor: req.usuario._id,
      creadoPorNum: req.usuario.numEmpleado,
      creadoPorNombre: `${req.usuario.nombre} ${req.usuario.apellido}`,
      turno: req.usuario.turno,
    });

    await sincronizarEstadoPedido(numPedido);

    res.status(201).json(nuevaEtiqueta);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al generar etiqueta", error: error.message });
  }
};

// PUT /api/etiquetas/:id (RF-10, RF-18, RF-21)
const editarEtiqueta = async (req, res) => {
  try {
    const etiqueta = await Etiqueta.findById(req.params.id);
    if (!etiqueta) {
      return res.status(404).json({ mensaje: "Etiqueta no encontrada" });
    }

    const pedidoAnterior = etiqueta.idPedido;
    const { idPedido, idCliente, cliente, producto, caja, piezas } = req.body;

    const nuevoIdPedido =
      idPedido !== undefined ? Number(idPedido) : etiqueta.idPedido;
    const nuevaCaja = caja !== undefined ? Number(caja) : etiqueta.caja;
    const nuevasPiezas =
      piezas !== undefined ? Number(piezas) : etiqueta.piezas;

    if (nuevaCaja <= 0 || nuevasPiezas <= 0) {
      return res
        .status(400)
        .json({ mensaje: "Caja y piezas deben ser mayores a cero" });
    }

    const duplicada = await Etiqueta.findOne({
      _id: { $ne: etiqueta._id },
      idPedido: nuevoIdPedido,
      caja: nuevaCaja,
    });
    if (duplicada) {
      return res.status(400).json({
        mensaje: `Ya existe una etiqueta para la caja #${nuevaCaja} en el pedido #${nuevoIdPedido}.`,
      });
    }

    etiqueta.idPedido = nuevoIdPedido;
    if (idCliente !== undefined) etiqueta.idCliente = Number(idCliente);
    if (cliente !== undefined) etiqueta.cliente = cliente;
    if (producto !== undefined) etiqueta.producto = producto;
    etiqueta.caja = nuevaCaja;
    etiqueta.piezas = nuevasPiezas;

    await etiqueta.save();

    await sincronizarEstadoPedido(pedidoAnterior);
    if (nuevoIdPedido !== pedidoAnterior) {
      await sincronizarEstadoPedido(nuevoIdPedido);
    }

    // RF-21: Registrar auditoría
    await Auditoria.create({
      accion: "EDITAR",
      idEtiqueta: etiqueta.idEtiqueta,
      idPedido: etiqueta.idPedido,
      detalle: `Etiqueta #${etiqueta.idEtiqueta} editada (Pedido: ${etiqueta.idPedido}, Cliente: ${etiqueta.cliente}, Producto: ${etiqueta.producto})`,
      empleadoNum: req.usuario.numEmpleado,
      empleadoNombre: `${req.usuario.nombre} ${req.usuario.apellido}`,
    });

    res.json(etiqueta);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al editar etiqueta", error: error.message });
  }
};

// POST /api/etiquetas/:id/reimprimir (RF-21)
const registrarReimpresion = async (req, res) => {
  try {
    const etiqueta = await Etiqueta.findById(req.params.id);
    if (!etiqueta) {
      return res.status(404).json({ mensaje: "Etiqueta no encontrada" });
    }

    await Auditoria.create({
      accion: "REIMPRIMIR",
      idEtiqueta: etiqueta.idEtiqueta,
      idPedido: etiqueta.idPedido,
      detalle: `Reimpresión de etiqueta #${etiqueta.idEtiqueta} (Caja ${etiqueta.caja})`,
      empleadoNum: req.usuario.numEmpleado,
      empleadoNombre: `${req.usuario.nombre} ${req.usuario.apellido}`,
    });

    res.json({ mensaje: "Reimpresión registrada en auditoría", etiqueta });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al registrar reimpresión",
      error: error.message,
    });
  }
};

// DELETE /api/etiquetas/:id (RF-10, RF-21 - Solo Operador en su turno)
const eliminarEtiqueta = async (req, res) => {
  try {
    const etiqueta = await Etiqueta.findById(req.params.id);
    if (!etiqueta) {
      return res.status(404).json({ mensaje: "Etiqueta no encontrada" });
    }

    if (
      etiqueta.creadoPorNum !== req.usuario.numEmpleado &&
      etiqueta.turno !== req.usuario.turno
    ) {
      return res.status(403).json({
        mensaje: "Solo puedes eliminar etiquetas trabajadas en tu turno.",
      });
    }

    const idPedidoAfectado = etiqueta.idPedido;
    const idEtiquetaEliminada = etiqueta.idEtiqueta;

    await etiqueta.deleteOne();
    await sincronizarEstadoPedido(idPedidoAfectado);

    await Auditoria.create({
      accion: "ELIMINAR",
      idEtiqueta: idEtiquetaEliminada,
      idPedido: idPedidoAfectado,
      detalle: `Etiqueta #${idEtiquetaEliminada} eliminada del pedido #${idPedidoAfectado}`,
      empleadoNum: req.usuario.numEmpleado,
      empleadoNombre: `${req.usuario.nombre} ${req.usuario.apellido}`,
    });

    res.json({
      mensaje: `Etiqueta #${idEtiquetaEliminada} eliminada correctamente`,
    });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al eliminar etiqueta", error: error.message });
  }
};

// GET /api/etiquetas/reporte-turno (RF-11)
const obtenerReporteTurno = async (req, res) => {
  try {
    const etiquetasOperador = await Etiqueta.find({
      creadoPorNum: req.usuario.numEmpleado,
    }).sort({ fecha: -1 });

    const idsPedidos = [...new Set(etiquetasOperador.map((e) => e.idPedido))];
    const pedidosTrabajados = await Pedido.find({
      idPedido: { $in: idsPedidos },
    }).sort({ idPedido: 1 });

    res.json({
      operador: `${req.usuario.nombre} ${req.usuario.apellido}`,
      numEmpleado: req.usuario.numEmpleado,
      turno: req.usuario.turno,
      fechaReporte: new Date(),
      totalEtiquetasImpresas: etiquetasOperador.length,
      etiquetas: etiquetasOperador,
      pedidosTrabajados,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al generar reporte del turno",
      error: error.message,
    });
  }
};

// GET /api/etiquetas/auditoria
const obtenerAuditoria = async (req, res) => {
  try {
    const registros = await Auditoria.find().sort({ fecha: -1 }).limit(100);
    res.json(registros);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener auditoría", error: error.message });
  }
};

module.exports = {
  obtenerEtiquetas,
  calcularSiguienteCaja,
  crearEtiqueta,
  editarEtiqueta,
  registrarReimpresion,
  eliminarEtiqueta,
  obtenerReporteTurno,
  obtenerAuditoria,
};
