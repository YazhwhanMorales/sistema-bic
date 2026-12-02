const mongoose = require("mongoose");

const pedidoSchema = new mongoose.Schema(
  {
    idPedido: {
      type: Number,
      required: true,
      unique: true,
    },
    idCliente: {
      type: Number,
      required: true,
    },
    cliente: {
      type: String,
      required: true,
      trim: true,
    },
    producto: {
      type: String,
      required: true,
      trim: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
    },
    fecha: {
      type: Date,
      default: Date.now,
    },
    estatus: {
      type: String,
      enum: ["no iniciada", "progreso", "terminado"],
      default: "no iniciada",
    },
    numeroCajas: {
      type: Number,
      required: true,
    },
    cajasGeneradas: {
      type: Number,
      default: 0,
    },
    porcentajeAvance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Pedido", pedidoSchema);
