const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const empleadoSchema = new mongoose.Schema(
  {
    numEmpleado: {
      type: Number,
      required: [true, "El número de empleado es obligatorio"],
      unique: true,
    },
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    apellido: {
      type: String,
      required: [true, "El apellido es obligatorio"],
      trim: true,
    },
    turno: {
      type: String,
      enum: ["Matutino", "Vespertino", "Nocturno"],
      required: [true, "El turno es obligatorio"],
    },
    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
    },
    rol: {
      type: String,
      enum: ["Operador", "Administrador"],
      default: "Operador",
      required: true,
    },
  },
  { timestamps: true },
);

// Cifrar contraseña antes de guardar (RNF-05)
empleadoSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

empleadoSchema.methods.compararPassword = async function (passwordIngresado) {
  return await bcrypt.compare(passwordIngresado, this.password);
};

module.exports = mongoose.model("Empleado", empleadoSchema);
