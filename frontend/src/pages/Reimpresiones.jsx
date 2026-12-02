import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AssessmentIcon from "@mui/icons-material/Assessment";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";
import TablaDinamica from "../components/TablaDinamica";
import { generarPdfEtiqueta } from "../utils/generarPdfEtiqueta";
import { generarPdfReporteTurno } from "../utils/generarPdfReporteTurno";

export default function Reimpresiones() {
  const { usuario } = useAuth();
  const [etiquetas, setEtiquetas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  // Modal Editar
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

  // Modal Eliminar
  const [etiquetaAEliminar, setEtiquetaAEliminar] = useState(null);

  // Modal Reporte de Turno (RF-11)
  const [reporteTurno, setReporteTurno] = useState(null);
  const [cargandoReporte, setCargandoReporte] = useState(false);

  const cargarEtiquetas = async () => {
    try {
      setCargando(true);
      const { data } = await api.get("/etiquetas");
      setEtiquetas(
        data.map((e) => ({
          ...e,
          fechaFormateada: new Date(e.fecha).toLocaleString("es-MX", {
            dateStyle: "short",
            timeStyle: "short",
          }),
        })),
      );
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al cargar etiquetas",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEtiquetas();
  }, []);

  const handleReimprimir = async (etiqueta) => {
    try {
      await api.post(`/etiquetas/${etiqueta._id}/reimprimir`);
      generarPdfEtiqueta(etiqueta);
      setAlerta({
        tipo: "info",
        mensaje: `Etiqueta #${etiqueta.idEtiqueta} reimpresa y registrada en auditoría.`,
      });
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "Error al reimprimir etiqueta",
      });
    }
  };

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
        mensaje: `Etiqueta #${etiquetaEditando.idEtiqueta} actualizada correctamente.`,
      });
      setEtiquetaEditando(null);
      cargarEtiquetas();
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

  const handleConfirmarEliminar = async () => {
    if (!etiquetaAEliminar) return;
    try {
      const { data } = await api.delete(`/etiquetas/${etiquetaAEliminar._id}`);
      setAlerta({ tipo: "success", mensaje: data.mensaje });
      setEtiquetaAEliminar(null);
      cargarEtiquetas();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "No se pudo eliminar la etiqueta",
      });
      setEtiquetaAEliminar(null);
    }
  };

  const handleAbrirReporteTurno = async () => {
    try {
      setCargandoReporte(true);
      const { data } = await api.get("/etiquetas/reporte-turno");
      setReporteTurno(data);
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "Error al generar reporte del turno",
      });
    } finally {
      setCargandoReporte(false);
    }
  };

  const columnas = [
    { field: "idEtiqueta", headerName: "ID Etiqueta" },
    { field: "idPedido", headerName: "ID Pedido" },
    { field: "idCliente", headerName: "ID Cliente" },
    { field: "cliente", headerName: "Cliente" },
    { field: "producto", headerName: "Producto" },
    { field: "caja", headerName: "Caja" },
    { field: "piezas", headerName: "Piezas" },
    { field: "turno", headerName: "Turno" },
    { field: "fechaFormateada", headerName: "Fecha" },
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
          Reimpresiones y Control de Etiquetas
        </Typography>

        <Button
          variant="contained"
          startIcon={<AssessmentIcon />}
          onClick={handleAbrirReporteTurno}
          disabled={cargandoReporte}
        >
          {cargandoReporte ? "Cargando..." : "Reporte de Turno"}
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
            filas={etiquetas}
            mensajeVacio="No hay etiquetas generadas todavía"
            renderAcciones={(fila) => {
              const puedeEliminar =
                fila.creadoPorNum === usuario?.numEmpleado ||
                fila.turno === usuario?.turno;

              return (
                <Stack direction="row" spacing={0.5} justifyContent="center">
                  <Tooltip title="Reimprimir etiqueta (PDF)">
                    <IconButton
                      color="secondary"
                      size="small"
                      onClick={() => handleReimprimir(fila)}
                    >
                      <PrintIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Editar etiqueta">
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
                      puedeEliminar
                        ? "Eliminar etiqueta de tu turno"
                        : "Solo puedes eliminar etiquetas de tu turno"
                    }
                  >
                    <span>
                      <IconButton
                        color="error"
                        size="small"
                        disabled={!puedeEliminar}
                        onClick={() => setEtiquetaAEliminar(fila)}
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

      {/* Modal Confirmar Eliminación */}
      <Dialog
        open={Boolean(etiquetaAEliminar)}
        onClose={() => setEtiquetaAEliminar(null)}
      >
        <DialogTitle>Confirmar eliminación de etiqueta</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de eliminar la etiqueta{" "}
            <strong>#{etiquetaAEliminar?.idEtiqueta}</strong> (Caja{" "}
            {etiquetaAEliminar?.caja} del Pedido #{etiquetaAEliminar?.idPedido}
            )? El avance del pedido se recalculará automáticamente.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEtiquetaAEliminar(null)}>Cancelar</Button>
          <Button
            onClick={handleConfirmarEliminar}
            color="error"
            variant="contained"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Reporte de Turno (RF-11) */}
      <Dialog
        open={Boolean(reporteTurno)}
        onClose={() => setReporteTurno(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Reporte de Producción por Turno</DialogTitle>
        <DialogContent dividers>
          {reporteTurno && (
            <Stack spacing={2}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Operador
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {reporteTurno.operador} (#{reporteTurno.numEmpleado})
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Turno
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {reporteTurno.turno}
                  </Typography>
                </Grid>
              </Grid>

              <Divider />

              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: "center" }}>
                    <Typography
                      variant="h4"
                      color="primary"
                      sx={{ fontWeight: 700 }}
                    >
                      {reporteTurno.totalEtiquetasImpresas}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Etiquetas Impresas
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper variant="outlined" sx={{ p: 2, textAlign: "center" }}>
                    <Typography
                      variant="h4"
                      color="primary"
                      sx={{ fontWeight: 700 }}
                    >
                      {reporteTurno.pedidosTrabajados?.length || 0}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Pedidos Trabajados
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>

              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                Resumen de Pedidos Trabajados:
              </Typography>
              {reporteTurno.pedidosTrabajados?.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Aún no has generado etiquetas en este turno.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {reporteTurno.pedidosTrabajados?.map((p) => (
                    <Paper key={p._id} variant="outlined" sx={{ p: 1.5 }}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            Pedido #{p.idPedido} — {p.cliente}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {p.producto}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {p.cajasGeneradas}/{p.numeroCajas} cajas (
                          {p.porcentajeAvance}%)
                        </Typography>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReporteTurno(null)}>Cerrar</Button>
          <Button
            variant="contained"
            startIcon={<PictureAsPdfIcon />}
            onClick={() => generarPdfReporteTurno(reporteTurno)}
          >
            Exportar PDF
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
