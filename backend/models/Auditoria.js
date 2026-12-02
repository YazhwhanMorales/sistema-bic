const mongoose = require("mongoose");

const auditoriaSchema = new mongoose.Schema({
  accion: {
    type: String,
    enum: ["EDITAR", "REIMPRIMIR", "ELIMINAR"],
    required: true,
  },
  entidad: {
    type: String,
    default: "Etiqueta",
  },
  idEtiqueta: {
    type: Number,
    required: true,
  },
  idPedido: {
    type: Number,
  },
  detalle: {
    type: String,
  },
  empleadoNum: {
    type: Number,
    required: true,
  },
  empleadoNombre: {
    type: String,
    required: true,
  },
  fecha: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Auditoria", auditoriaSchema);
