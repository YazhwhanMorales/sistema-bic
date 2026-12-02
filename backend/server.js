require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const cron = require("node-cron");
const connectDB = require("./config/db");

const Empleado = require("./models/Empleado");
const Pedido = require("./models/Pedido");
const Etiqueta = require("./models/Etiqueta");
const Auditoria = require("./models/Auditoria");

const authRoutes = require("./routes/authRoutes");
const empleadoRoutes = require("./routes/empleadoRoutes");
const pedidoRoutes = require("./routes/pedidoRoutes");
const etiquetaRoutes = require("./routes/etiquetaRoutes");

const app = express();

// Conectar a MongoDB Atlas
connectDB();

// Configuración CORS
const origenesPermitidos = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || origenesPermitidos.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("No permitido por política CORS"));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));

// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api/empleados", empleadoRoutes);
app.use("/api/pedidos", pedidoRoutes);
app.use("/api/etiquetas", etiquetaRoutes);

app.get("/api/health", (req, res) => {
  res.json({ estado: "OK", mensaje: "API Sistema BIC operando correctamente" });
});

// Crear usuarios iniciales por defecto si la base está vacía
const inicializarUsuariosBase = async () => {
  try {
    const totalEmpleados = await Empleado.countDocuments();
    if (totalEmpleados === 0) {
      await Empleado.create([
        {
          numEmpleado: 1,
          nombre: "Yazhwhan",
          apellido: "Morales",
          turno: "Matutino",
          password: "admin123",
          rol: "Administrador",
        },
        {
          numEmpleado: 2,
          nombre: "Elvira",
          apellido: "Gómez",
          turno: "Matutino",
          password: "operador123",
          rol: "Operador",
        },
      ]);
      console.log(
        "Usuarios iniciales creados -> Admin: 1 / admin123 | Operador: 2 / operador123",
      );
    }
  } catch (error) {
    console.error("Error al inicializar usuarios base:", error.message);
  }
};

// Función de respaldo de datos (RNF-06)
const ejecutarRespaldoDiario = async () => {
  try {
    const backupDir = path.join(__dirname, "backups");
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const datos = {
      fechaRespaldo: new Date().toISOString(),
      empleados: await Empleado.find().select("-password"),
      pedidos: await Pedido.find(),
      etiquetas: await Etiqueta.find(),
      auditorias: await Auditoria.find(),
    };

    const fechaArchivo = new Date().toISOString().split("T")[0];
    const rutaArchivo = path.join(
      backupDir,
      `respaldo_bic_${fechaArchivo}.json`,
    );
    fs.writeFileSync(rutaArchivo, JSON.stringify(datos, null, 2), "utf-8");
    console.log(`Respaldo diario generado: ${rutaArchivo}`);
  } catch (error) {
    console.error("Error generando respaldo diario:", error.message);
  }
};

// Programar respaldo todos los días a las 00:00 (RNF-06)
cron.schedule("0 0 * * *", ejecutarRespaldoDiario);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Servidor Backend corriendo en puerto ${PORT}`);
  await inicializarUsuariosBase();
  await ejecutarRespaldoDiario();
});
