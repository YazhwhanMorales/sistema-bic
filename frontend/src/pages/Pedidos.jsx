import { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx";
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
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import api from "../api/axiosConfig";
import TablaDinamica from "../components/TablaDinamica";

export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState({ tipo: "", mensaje: "" });
  const [pedidoAEliminar, setPedidoAEliminar] = useState(null);

  const fileInputRef = useRef(null);

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      const { data } = await api.get("/pedidos");
      const formateados = data.map((p) => ({
        ...p,
        fechaFormateada: new Date(p.fecha).toLocaleDateString("es-MX"),
      }));
      setPedidos(formateados);
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje: error.response?.data?.mensaje || "Error al cargar pedidos",
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, []);

  // Descargar plantilla CSV de ejemplo para probar la importación
  const handleDescargarPlantilla = () => {
    const contenidoCsv = [
      "id_pedido,id_cliente,cliente,producto,cantidad",
      "1001,501,Papelería Central,Bolígrafo BIC Cristal Azul,120",
      "1002,502,Distribuidora Occidente,Encendedor BIC Maxi Negro,250",
      "1003,503,Comercializadora Norte,Rastrillo BIC Comfort 3,85",
    ].join("\n");

    const blob = new Blob(["\uFEFF" + contenidoCsv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "plantilla_pedidos_bic.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Leer CSV o Excel e importar al backend
  const handleArchivoSeleccionado = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    try {
      const buffer = await archivo.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const hoja = workbook.Sheets[workbook.SheetNames[0]];
      const filasCrudas = XLSX.utils.sheet_to_json(hoja, { defval: "" });

      if (filasCrudas.length === 0) {
        setAlerta({
          tipo: "warning",
          mensaje: "El archivo seleccionado está vacío.",
        });
        return;
      }

      // Normalizar nombres de columnas
      const pedidosNormalizados = filasCrudas.map((fila) => {
        const normalizada = {};
        Object.keys(fila).forEach((key) => {
          normalizada[key.trim().toLowerCase()] = fila[key];
        });

        return {
          id_pedido:
            normalizada.id_pedido ??
            normalizada.idpedido ??
            normalizada["id pedido"],
          id_cliente:
            normalizada.id_cliente ??
            normalizada.idcliente ??
            normalizada["id cliente"] ??
            0,
          cliente: normalizada.cliente ?? "",
          producto: normalizada.producto ?? "",
          cantidad: normalizada.cantidad ?? 0,
        };
      });

      const { data } = await api.post("/pedidos/importar", {
        pedidos: pedidosNormalizados,
      });

      setAlerta({ tipo: "success", mensaje: data.mensaje });
      cargarPedidos();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje ||
          "Error al procesar o importar el archivo.",
      });
    } finally {
      e.target.value = "";
    }
  };

  const handleConfirmarEliminar = async () => {
    if (!pedidoAEliminar) return;
    try {
      const { data } = await api.delete(`/pedidos/${pedidoAEliminar._id}`);
      setAlerta({ tipo: "success", mensaje: data.mensaje });
      setPedidoAEliminar(null);
      cargarPedidos();
    } catch (error) {
      setAlerta({
        tipo: "error",
        mensaje:
          error.response?.data?.mensaje || "No se pudo eliminar el pedido",
      });
      setPedidoAEliminar(null);
    }
  };

  const obtenerChipEstatus = (estatus) => {
    switch (estatus) {
      case "terminado":
        return <Chip label="terminado" color="success" size="small" />;
      case "progreso":
        return <Chip label="progreso" color="warning" size="small" />;
      default:
        return <Chip label="no iniciada" color="default" size="small" />;
    }
  };

  const columnas = [
    { field: "idPedido", headerName: "ID Pedido" },
    { field: "idCliente", headerName: "ID Cliente" },
    { field: "cliente", headerName: "Cliente" },
    { field: "producto", headerName: "Producto" },
    { field: "cantidad", headerName: "Cantidad" },
    { field: "fechaFormateada", headerName: "Fecha" },
    {
      field: "estatus",
      headerName: "Estatus",
      renderCell: (fila) => obtenerChipEstatus(fila.estatus),
    },
    { field: "numeroCajas", headerName: "No. Cajas" },
    {
      field: "porcentajeAvance",
      headerName: "% Avance",
      renderCell: (fila) => (
        <Box sx={{ minWidth: 110 }}>
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {fila.porcentajeAvance}% ({fila.cajasGeneradas}/{fila.numeroCajas})
          </Typography>
          <LinearProgress
            variant="determinate"
            value={fila.porcentajeAvance}
            color={fila.porcentajeAvance === 100 ? "success" : "primary"}
            sx={{ height: 6, borderRadius: 3, mt: 0.5 }}
          />
        </Box>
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
          Gestión de Pedidos
        </Typography>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDescargarPlantilla}
          >
            Plantilla CSV
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv, .xlsx, .xls"
            hidden
            onChange={handleArchivoSeleccionado}
          />
          <Button
            variant="contained"
            startIcon={<UploadFileIcon />}
            onClick={() => fileInputRef.current?.click()}
          >
            Importar Pedidos (CSV/Excel)
          </Button>
        </Stack>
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
            filas={pedidos}
            mensajeVacio="No hay pedidos registrados. Importa un archivo CSV o Excel para comenzar."
            renderAcciones={(fila) => (
              <Tooltip
                title={
                  fila.estatus === "no iniciada"
                    ? "Eliminar pedido"
                    : 'Solo se pueden eliminar pedidos en estatus "no iniciada"'
                }
              >
                <span>
                  <IconButton
                    color="error"
                    size="small"
                    disabled={fila.estatus !== "no iniciada"}
                    onClick={() => setPedidoAEliminar(fila)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          />
        )}
      </Paper>

      {/* Diálogo de confirmación para eliminar pedido */}
      <Dialog
        open={Boolean(pedidoAEliminar)}
        onClose={() => setPedidoAEliminar(null)}
      >
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de eliminar el pedido{" "}
            <strong>#{pedidoAEliminar?.idPedido}</strong> del cliente{" "}
            <strong>{pedidoAEliminar?.cliente}</strong>? Esta acción no se puede
            deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPedidoAEliminar(null)}>Cancelar</Button>
          <Button
            onClick={handleConfirmarEliminar}
            color="error"
            variant="contained"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
