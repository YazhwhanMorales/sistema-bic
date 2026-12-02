import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import PrintIcon from "@mui/icons-material/Print";
import api from "../api/axiosConfig";
import TablaDinamica from "../components/TablaDinamica";
import { generarPdfEtiqueta } from "../utils/generarPdfEtiqueta";

export default function EtiquetasAdmin() {
  const [tabActual, setTabActual] = useState(0);
  const [etiquetas, setEtiquetas] = useState([]);
  const [auditorias, setAuditorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  // Estado para modal de edición
  const [etiquetaEditando, setEtiquetaEditando] = useState(null);
  const [formEdit, setFormEdit] = useState({
    idPedido: "",
    idCliente: "",
    cliente: "",
    producto: "",
    caja: "",
    piezas: "",
  });
  const [guardando, setGuardando] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [resEtiquetas, resAuditoria] = await Promise.all([
        api.get("/etiquetas"),
        api.get("/etiquetas/auditoria"),
      ]);

      setEtiquetas(
        resEtiquetas.data.map((e) => ({
          ...e,
          fechaFormateada: new Date(e.fecha).toLocaleString("es-MX", {
            dateStyle: "short",
            timeStyle: "short",
          }),
        })),
      );

      setAuditorias(
        resAuditoria.data.map((a) => ({
          ...a,
          fechaFormateada: new Date(a.fecha).toLocaleString("es-MX", {
            dateStyle: "short",
            timeStyle: "short",
          }),
        })),
      );
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje ||
          "Error al cargar etiquetas y auditoría",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const abrirModalEditar = (etiqueta) => {
    setEtiquetaEditando(etiqueta);
    setFormEdit({
      idPedido: etiqueta.idPedido,
      idCliente: etiqueta.idCliente,
      cliente: etiqueta.cliente,
      producto: etiqueta.producto,
      caja: etiqueta.caja,
      piezas: etiqueta.piezas,
    });
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    if (!etiquetaEditando) return;
    setGuardando(true);

    try {
      await api.put(`/etiquetas/${etiquetaEditando._id}`, formEdit);
      setAlerta({
        tipo: "success",
        mensaje: `Etiqueta #${etiquetaEditando.idEtiqueta} actualizada y registrada en auditoría.`,
      });
      setEtiquetaEditando(null);
      cargarDatos();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "Error al actualizar la etiqueta",
      });
    } finally {
      setGuardando(false);
    }
  };

  const handleReimprimir = async (etiqueta) => {
    try {
      await api.post(`/etiquetas/${etiqueta._id}/reimprimir`);
      generarPdfEtiqueta(etiqueta);
      setAlerta({
        tipo: "info",
        mensaje: `Reimpresión de etiqueta #${etiqueta.idEtiqueta} generada y registrada en auditoría.`,
      });
      cargarDatos();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "Error al registrar reimpresión",
      });
    }
  };

  const columnasEtiquetas = [
    { field: "idEtiqueta", headerName: "ID Etiqueta" },
    { field: "idPedido", headerName: "ID Pedido" },
    { field: "idCliente", headerName: "ID Cliente" },
    { field: "cliente", headerName: "Cliente" },
    { field: "producto", headerName: "Producto" },
    { field: "caja", headerName: "Caja" },
    { field: "piezas", headerName: "Piezas" },
    { field: "creadoPorNombre", headerName: "Operador" },
    { field: "fechaFormateada", headerName: "Fecha" },
  ];

  const columnasAuditoria = [
    {
      field: "accion",
      headerName: "Acción",
      renderCell: (fila) => {
        const color =
          fila.accion === "ELIMINAR"
            ? "error"
            : fila.accion === "EDITAR"
              ? "warning"
              : "info";
        return <Chip label={fila.accion} color={color} size="small" />;
      },
    },
    { field: "idEtiqueta", headerName: "ID Etiqueta" },
    { field: "idPedido", headerName: "ID Pedido" },
    { field: "empleadoNum", headerName: "No. Empleado" },
    { field: "empleadoNombre", headerName: "Realizado por" },
    { field: "detalle", headerName: "Detalle" },
    { field: "fechaFormateada", headerName: "Fecha y Hora" },
  ];

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Control de Etiquetas y Auditoría
      </Typography>

      {alerta.mensaje && (
        <Alert
          severity={alerta.tipo}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
          sx={{ mb: 2.5 }}
        >
          {alerta.mensaje}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Tabs
          value={tabActual}
          onChange={(e, nuevoValor) => setTabActual(nuevoValor)}
          sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}
        >
          <Tab label={`Etiquetas Generadas (${etiquetas.length})`} />
          <Tab label={`Historial de Auditoría (${auditorias.length})`} />
        </Tabs>

        {cargando ? (
          <LinearProgress />
        ) : tabActual === 0 ? (
          <TablaDinamica
            columnas={columnasEtiquetas}
            filas={etiquetas}
            mensajeVacio="Aún no se han generado etiquetas"
            renderAcciones={(fila) => (
              <Stack direction="row" spacing={0.5} justifyContent="center">
                <Tooltip title="Editar etiqueta">
                  <IconButton
                    color="primary"
                    size="small"
                    onClick={() => abrirModalEditar(fila)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Reimprimir PDF">
                  <IconButton
                    color="secondary"
                    size="small"
                    onClick={() => handleReimprimir(fila)}
                  >
                    <PrintIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}
          />
        ) : (
          <TablaDinamica
            columnas={columnasAuditoria}
            filas={auditorias}
            mensajeVacio="Sin movimientos registrados en auditoría"
          />
        )}
      </Paper>

      {/* Modal Editar Etiqueta */}
      <Dialog
        open={Boolean(etiquetaEditando)}
        onClose={() => setEtiquetaEditando(null)}
        fullWidth
        maxWidth="xs"
      >
        <form onSubmit={handleGuardarEdicion}>
          <DialogTitle>
            Editar Etiqueta #{etiquetaEditando?.idEtiqueta}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2} sx={{ pt: 0.5 }}>
              <TextField
                label="ID Pedido"
                type="number"
                size="small"
                fullWidth
                required
                value={formEdit.idPedido}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, idPedido: e.target.value })
                }
              />

              <TextField
                label="ID Cliente"
                type="number"
                size="small"
                fullWidth
                required
                value={formEdit.idCliente}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, idCliente: e.target.value })
                }
              />

              <TextField
                label="Cliente"
                size="small"
                fullWidth
                required
                value={formEdit.cliente}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, cliente: e.target.value })
                }
              />

              <TextField
                label="Producto"
                size="small"
                fullWidth
                required
                value={formEdit.producto}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, producto: e.target.value })
                }
              />

              <TextField
                label="Número de Caja"
                type="number"
                size="small"
                fullWidth
                required
                value={formEdit.caja}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, caja: e.target.value })
                }
              />

              <TextField
                label="Piezas"
                type="number"
                size="small"
                fullWidth
                required
                value={formEdit.piezas}
                onChange={(e) =>
                  setFormEdit({ ...formEdit, piezas: e.target.value })
                }
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setEtiquetaEditando(null)}>Cancelar</Button>
            <Button type="submit" variant="contained" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
