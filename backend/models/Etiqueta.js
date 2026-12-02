const mongoose = require("mongoose");

const etiquetaSchema = new mongoose.Schema(
  {
    idEtiqueta: {
      type: Number,
      required: true,
      unique: true,
    },
    idPedido: {
      type: Number,
      required: true,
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
    caja: {
      type: Number,
      required: true,
      min: [1, "El número de caja debe ser mayor a cero"],
    },
    piezas: {
      type: Number,
      required: true,
      min: [1, "La cantidad de piezas debe ser mayor a cero"],
    },
    fecha: {
      type: Date,
      default: Date.now,
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Empleado",
    },
    creadoPorNum: {
      type: Number,
    },
    creadoPorNombre: {
      type: String,
    },
    turno: {
      type: String,
    },
  },
  { timestamps: true },
);

// Evitar que se repita el mismo número de caja dentro de un mismo pedido
etiquetaSchema.index({ idPedido: 1, caja: 1 }, { unique: true });

module.exports = mongoose.model("Etiqueta", etiquetaSchema);
