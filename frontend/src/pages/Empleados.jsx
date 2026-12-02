import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";
import TablaDinamica from "../components/TablaDinamica";

const formInicial = {
  numEmpleado: "",
  nombre: "",
  apellido: "",
  turno: "Matutino",
  rol: "Operador",
  password: "",
};

export default function Empleados() {
  const { usuario } = useAuth();
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [form, setForm] = useState(formInicial);
  const [guardando, setGuardando] = useState(false);

  const [empleadoAEliminar, setEmpleadoAEliminar] = useState(null);

  const cargarEmpleados = async () => {
    try {
      setCargando(true);
      const { data } = await api.get("/empleados");
      setEmpleados(data);
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al cargar empleados",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const abrirModalCrear = () => {
    setModoEdicion(false);
    setIdEditando(null);
    setForm(formInicial);
    setModalAbierto(true);
  };

  const abrirModalEditar = (emp) => {
    setModoEdicion(true);
    setIdEditando(emp._id);
    setForm({
      numEmpleado: emp.numEmpleado,
      nombre: emp.nombre,
      apellido: emp.apellido,
      turno: emp.turno,
      rol: emp.rol,
      password: "",
    });
    setModalAbierto(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);

    try {
      if (modoEdicion) {
        await api.put(`/empleados/${idEditando}`, form);
        setAlerta({
          tipo: "success",
          mensaje: "Empleado actualizado correctamente",
        });
      } else {
        await api.post("/empleados", form);
        setAlerta({
          tipo: "success",
          mensaje: "Empleado registrado correctamente",
        });
      }
      setModalAbierto(false);
      cargarEmpleados();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al guardar empleado",
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async () => {
    if (!empleadoAEliminar) return;
    try {
      const { data } = await api.delete(`/empleados/${empleadoAEliminar._id}`);
      setAlerta({ tipo: "success", mensaje: data.mensaje });
      setEmpleadoAEliminar(null);
      cargarEmpleados();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al eliminar empleado",
      });
      setEmpleadoAEliminar(null);
    }
  };

  const columnas = [
    { field: "numEmpleado", headerName: "No. Empleado" },
    { field: "nombre", headerName: "Nombre" },
    { field: "apellido", headerName: "Apellido" },
    { field: "turno", headerName: "Turno" },
    {
      field: "rol",
      headerName: "Rol",
      renderCell: (fila) => (
        <Chip
          label={fila.rol}
          color={fila.rol === "Administrador" ? "primary" : "default"}
          size="small"
        />
      ),
    },
  ];

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Gestión de Empleados
        </Typography>

        <Button
          variant="contained"
          startIcon={<PersonAddIcon />}
          onClick={abrirModalCrear}
        >
          Nuevo Empleado
        </Button>
      </Stack>

      {alerta.mensaje && (
        <Alert
          severity={alerta.tipo}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
          sx={{ mb: 3 }}
        >
          {alerta.mensaje}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 3 }}>
        {cargando ? (
          <LinearProgress />
        ) : (
          <TablaDinamica
            columnas={columnas}
            filas={empleados}
            mensajeVacio="No hay empleados registrados"
            renderAcciones={(fila) => {
              const esUsuarioActual = fila.numEmpleado === usuario?.numEmpleado;
              return (
                <Stack direction="row" spacing={0.5} justifyContent="center">
                  <Tooltip title="Editar empleado">
                    <IconButton
                      color="primary"
                      size="small"
                      onClick={() => abrirModalEditar(fila)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip
                    title={
                      esUsuarioActual
                        ? "No puedes eliminar tu propio usuario en sesión"
                        : "Eliminar empleado"
                    }
                  >
                    <span>
                      <IconButton
                        color="error"
                        size="small"
                        disabled={esUsuarioActual}
                        onClick={() => setEmpleadoAEliminar(fila)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              );
            }}
          />
        )}
      </Paper>

      {/* Modal Crear / Editar Empleado */}
      <Dialog
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        fullWidth
        maxWidth="xs"
      >
        <form onSubmit={handleGuardar}>
          <DialogTitle>
            {modoEdicion ? "Editar Empleado" : "Registrar Nuevo Empleado"}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.2} sx={{ pt: 0.5 }}>
              <TextField
                label="Número de Empleado"
                type="number"
                size="small"
                fullWidth
                required
                value={form.numEmpleado}
                onChange={(e) =>
                  setForm({ ...form, numEmpleado: e.target.value })
                }
              />

              <TextField
                label="Nombre"
                size="small"
                fullWidth
                required
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />

              <TextField
                label="Apellido"
                size="small"
                fullWidth
                required
                value={form.apellido}
                onChange={(e) => setForm({ ...form, apellido: e.target.value })}
              />

              <TextField
                select
                label="Turno"
                size="small"
                fullWidth
                required
                value={form.turno}
                onChange={(e) => setForm({ ...form, turno: e.target.value })}
              >
                <MenuItem value="Matutino">Matutino</MenuItem>
                <MenuItem value="Vespertino">Vespertino</MenuItem>
                <MenuItem value="Nocturno">Nocturno</MenuItem>
              </TextField>

              <TextField
                select
                label="Rol"
                size="small"
                fullWidth
                required
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value })}
              >
                <MenuItem value="Operador">Operador</MenuItem>
                <MenuItem value="Administrador">Administrador</MenuItem>
              </TextField>

              <TextField
                label={
                  modoEdicion
                    ? "Nueva Contraseña (dejar vacío para mantener)"
                    : "Contraseña"
                }
                type="password"
                size="small"
                fullWidth
                required={!modoEdicion}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setModalAbierto(false)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Modal Confirmar Eliminación */}
      <Dialog
        open={Boolean(empleadoAEliminar)}
        onClose={() => setEmpleadoAEliminar(null)}
      >
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Deseas eliminar al empleado{" "}
            <strong>
              {empleadoAEliminar?.nombre} {empleadoAEliminar?.apellido}
            </strong>{" "}
            (#{empleadoAEliminar?.numEmpleado})?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEmpleadoAEliminar(null)}>Cancelar</Button>
          <Button onClick={handleEliminar} color="error" variant="contained">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
