import { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import api from "../api/axiosConfig";
import { useAuth } from "../context/AuthContext";
import { generarPdfEtiqueta } from "../utils/generarPdfEtiqueta";

export default function GenerarEtiqueta() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [infoCaja, setInfoCaja] = useState(null);

  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [cargandoCaja, setCargandoCaja] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });

  const cargarPedidos = async () => {
    try {
      setCargandoPedidos(true);
      const { data } = await api.get("/pedidos");
      setPedidos(data);

      // Si había un pedido seleccionado, refrescar sus datos actualizados
      if (pedidoSeleccionado) {
        const actualizado = data.find(
          (p) => p.idPedido === pedidoSeleccionado.idPedido,
        );
        if (actualizado) {
          setPedidoSeleccionado(actualizado);
          await consultarSiguienteCaja(actualizado.idPedido);
        }
      }
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al cargar pedidos",
      });
    } finally {
      setCargandoPedidos(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  const consultarSiguienteCaja = async (idPedido) => {
    try {
      setCargandoCaja(true);
      const { data } = await api.get(`/etiquetas/siguiente-caja/${idPedido}`);
      setInfoCaja(data);
    } catch (error) {
      setInfoCaja(null);
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje ||
          "Error al calcular la siguiente caja del pedido",
      });
    } finally {
      setCargandoCaja(false);
    }
  };

  const handleSeleccionarPedido = async (e) => {
    const idPedido = Number(e.target.value);
    const encontrado = pedidos.find((p) => p.idPedido === idPedido) || null;
    setPedidoSeleccionado(encontrado);
    setAlerta({ tipo: "", mensaje: "" });

    if (encontrado) {
      await consultarSiguienteCaja(encontrado.idPedido);
    } else {
      setInfoCaja(null);
    }
  };

  const handleGenerarEtiqueta = async (e) => {
    e.preventDefault();
    if (!pedidoSeleccionado || !infoCaja || infoCaja.completado) return;

    setGenerando(true);
    setAlerta({ tipo: "", mensaje: "" });

    try {
      const payload = {
        idPedido: pedidoSeleccionado.idPedido,
        idCliente: pedidoSeleccionado.idCliente,
        cliente: pedidoSeleccionado.cliente,
        producto: pedidoSeleccionado.producto,
        caja: infoCaja.caja,
        piezas: infoCaja.piezas,
      };

      const { data: nuevaEtiqueta } = await api.post("/etiquetas", payload);

      setAlerta({
        tipo: "success",
        mensaje: `Etiqueta #${nuevaEtiqueta.idEtiqueta} generada (Caja ${nuevaEtiqueta.caja} de ${pedidoSeleccionado.numeroCajas} - ${nuevaEtiqueta.piezas} piezas).`,
      });

      // Abrir PDF automáticamente
      generarPdfEtiqueta(nuevaEtiqueta, pedidoSeleccionado.numeroCajas);

      // Recargar pedidos y siguiente caja
      await cargarPedidos();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "Error al generar la etiqueta",
      });
    } finally {
      setGenerando(false);
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
        Generar Etiqueta de Producción
      </Typography>

      {alerta.mensaje && (
        <Alert
          severity={alerta.tipo}
          onClose={() => setAlerta({ tipo: "", mensaje: "" })}
          sx={{ mb: 3 }}
        >
          {alerta.mensaje}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Columna Izquierda: Formulario de selección y generación */}
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              1. Seleccionar Pedido y Verificar Datos
            </Typography>

            {cargandoPedidos ? (
              <LinearProgress sx={{ mb: 2 }} />
            ) : (
              <Box component="form" onSubmit={handleGenerarEtiqueta}>
                <Stack spacing={2.5}>
                  <TextField
                    select
                    label="Pedido disponible"
                    size="small"
                    fullWidth
                    required
                    value={pedidoSeleccionado?.idPedido || ""}
                    onChange={handleSeleccionarPedido}
                    helperText="Selecciona un pedido para calcular automáticamente la caja y piezas."
                  >
                    {pedidos.length === 0 && (
                      <MenuItem disabled value="">
                        No hay pedidos cargados en el sistema
                      </MenuItem>
                    )}
                    {pedidos.map((p) => (
                      <MenuItem key={p._id} value={p.idPedido}>
                        Pedido #{p.idPedido} — {p.cliente} ({p.producto}) [
                        {p.cajasGeneradas}/{p.numeroCajas} cajas]
                      </MenuItem>
                    ))}
                  </TextField>

                  {pedidoSeleccionado && (
                    <>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={4}>
                          <TextField
                            label="ID Cliente"
                            size="small"
                            fullWidth
                            value={pedidoSeleccionado.idCliente}
                            InputProps={{ readOnly: true }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={8}>
                          <TextField
                            label="Cliente"
                            size="small"
                            fullWidth
                            value={pedidoSeleccionado.cliente}
                            InputProps={{ readOnly: true }}
                          />
                        </Grid>
                      </Grid>

                      <TextField
                        label="Producto"
                        size="small"
                        fullWidth
                        value={pedidoSeleccionado.producto}
                        InputProps={{ readOnly: true }}
                      />

                      {cargandoCaja ? (
                        <LinearProgress />
                      ) : infoCaja?.completado ? (
                        <Alert icon={<CheckCircleIcon />} severity="success">
                          {infoCaja.mensaje}
                        </Alert>
                      ) : infoCaja ? (
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Número de Caja (Automático)"
                              size="small"
                              fullWidth
                              value={`${infoCaja.caja} de ${infoCaja.numeroCajas}`}
                              InputProps={{ readOnly: true }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              label="Piezas en esta Caja (Máx. 50)"
                              size="small"
                              fullWidth
                              value={`${infoCaja.piezas} piezas`}
                              InputProps={{ readOnly: true }}
                            />
                          </Grid>
                        </Grid>
                      ) : null}

                      <Box>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          sx={{ mb: 0.5 }}
                        >
                          <Typography variant="caption" color="text.secondary">
                            Avance del Pedido #{pedidoSeleccionado.idPedido}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 600 }}
                          >
                            {pedidoSeleccionado.porcentajeAvance}% (
                            {pedidoSeleccionado.cajasGeneradas}/
                            {pedidoSeleccionado.numeroCajas} cajas)
                          </Typography>
                        </Stack>
                        <LinearProgress
                          variant="determinate"
                          value={pedidoSeleccionado.porcentajeAvance}
                          color={
                            pedidoSeleccionado.porcentajeAvance === 100
                              ? "success"
                              : "primary"
                          }
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>

                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          startIcon={<PrintIcon />}
                          disabled={
                            generando ||
                            cargandoCaja ||
                            !infoCaja ||
                            infoCaja.completado
                          }
                        >
                          {generando
                            ? "Generando PDF..."
                            : "Generar e Imprimir Etiqueta"}
                        </Button>
                      </Box>
                    </>
                  )}
                </Stack>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Columna Derecha: Vista previa de etiqueta */}
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
              2. Vista Previa de Etiqueta
            </Typography>

            <Card
              variant="outlined"
              sx={{
                border: "2px solid #212121",
                borderRadius: 1,
                overflow: "hidden",
              }}
            >
              <Box
                sx={{
                  bgcolor: "#1976d2",
                  color: "#fff",
                  py: 1,
                  px: 2,
                  textAlign: "center",
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  EMPRESA BIC - CONTROL DE ETIQUETAS
                </Typography>
              </Box>

              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{ mb: 1 }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    ETIQUETA: NUEVA
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    PEDIDO #{pedidoSeleccionado?.idPedido || "---"}
                  </Typography>
                </Stack>

                <Divider sx={{ my: 1 }} />

                <Typography variant="body2" sx={{ mb: 0.5 }}>
                  <strong>CLIENTE:</strong>{" "}
                  {pedidoSeleccionado
                    ? `[${pedidoSeleccionado.idCliente}] ${pedidoSeleccionado.cliente}`
                    : "Selecciona un pedido"}
                </Typography>

                <Typography variant="body2" sx={{ mb: 2 }}>
                  <strong>PRODUCTO:</strong>{" "}
                  {pedidoSeleccionado?.producto || "---"}
                </Typography>

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Box
                      sx={{
                        border: "1px solid #9e9e9e",
                        bgcolor: "#f5f7fa",
                        p: 1.5,
                        textAlign: "center",
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        NÚMERO DE CAJA
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {infoCaja && !infoCaja.completado
                          ? `${infoCaja.caja} de ${infoCaja.numeroCajas}`
                          : "---"}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box
                      sx={{
                        border: "1px solid #9e9e9e",
                        bgcolor: "#f5f7fa",
                        p: 1.5,
                        textAlign: "center",
                      }}
                    >
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        CANTIDAD PIEZAS
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {infoCaja && !infoCaja.completado
                          ? `${infoCaja.piezas} pzas`
                          : "---"}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="caption" color="text.secondary">
                    Operador: {usuario?.nombre} {usuario?.apellido}
                  </Typography>
                  <Chip label={`Turno ${usuario?.turno}`} size="small" />
                </Stack>
              </CardContent>
            </Card>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
