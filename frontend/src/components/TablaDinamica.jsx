import { useState, useMemo } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from "@mui/material";

export default function TablaDinamica({
  columnas = [],
  filas = [],
  renderAcciones,
  mensajeVacio = "No hay registros para mostrar",
}) {
  const columnasFiltrables = columnas.filter((c) => c.filtrable !== false);

  const [columnaFiltro, setColumnaFiltro] = useState(
    columnasFiltrables[0]?.field || "",
  );
  const [operador, setOperador] = useState("contains");
  const [valorFiltro, setValorFiltro] = useState("");

  const [ordenCampo, setOrdenCampo] = useState(columnas[0]?.field || "");
  const [ordenDireccion, setOrdenDireccion] = useState("asc");

  const [pagina, setPagina] = useState(0);
  const [filasPorPagina, setFilasPorPagina] = useState(5);

  const handleOrdenar = (campo) => {
    const esAsc = ordenCampo === campo && ordenDireccion === "asc";
    setOrdenDireccion(esAsc ? "desc" : "asc");
    setOrdenCampo(campo);
  };

  // 1. Filtrado dinámico (RF-20)
  const filasFiltradas = useMemo(() => {
    if (!valorFiltro.trim() || !columnaFiltro) return filas;

    const busqueda = valorFiltro.toLowerCase().trim();

    return filas.filter((fila) => {
      const rawVal = fila[columnaFiltro];
      if (rawVal === undefined || rawVal === null) return false;
      const texto = String(rawVal).toLowerCase();

      switch (operador) {
        case "contains":
          return texto.includes(busqueda);
        case "equals":
          return texto === busqueda;
        case "startsWith":
          return texto.startsWith(busqueda);
        case "endsWith":
          return texto.endsWith(busqueda);
        case ">":
          return Number(rawVal) > Number(valorFiltro);
        case "<":
          return Number(rawVal) < Number(valorFiltro);
        default:
          return texto.includes(busqueda);
      }
    });
  }, [filas, columnaFiltro, operador, valorFiltro]);

  // 2. Ordenamiento por columna (RF-20)
  const filasOrdenadas = useMemo(() => {
    if (!ordenCampo) return filasFiltradas;

    return [...filasFiltradas].sort((a, b) => {
      const valA = a[ordenCampo];
      const valB = b[ordenCampo];

      if (valA === valB) return 0;
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === "number" && typeof valB === "number") {
        return ordenDireccion === "asc" ? valA - valB : valB - valA;
      }

      const comp = String(valA).localeCompare(String(valB), "es", {
        numeric: true,
      });
      return ordenDireccion === "asc" ? comp : -comp;
    });
  }, [filasFiltradas, ordenCampo, ordenDireccion]);

  // 3. Paginación (RF-20)
  const filasPaginadas = useMemo(() => {
    const inicio = pagina * filasPorPagina;
    return filasOrdenadas.slice(inicio, inicio + filasPorPagina);
  }, [filasOrdenadas, pagina, filasPorPagina]);

  return (
    <Box>
      {/* Barra superior de filtros: Column | Operator | Value */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
        }}
      >
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Column</InputLabel>
          <Select
            value={columnaFiltro}
            label="Column"
            onChange={(e) => {
              setColumnaFiltro(e.target.value);
              setPagina(0);
            }}
          >
            {columnasFiltrables.map((col) => (
              <MenuItem key={col.field} value={col.field}>
                {col.headerName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Operator</InputLabel>
          <Select
            value={operador}
            label="Operator"
            onChange={(e) => {
              setOperador(e.target.value);
              setPagina(0);
            }}
          >
            <MenuItem value="contains">contains</MenuItem>
            <MenuItem value="equals">equals</MenuItem>
            <MenuItem value="startsWith">starts with</MenuItem>
            <MenuItem value="endsWith">ends with</MenuItem>
            <MenuItem value=">">&gt; (mayor que)</MenuItem>
            <MenuItem value="<">&lt; (menor que)</MenuItem>
          </Select>
        </FormControl>

        <TextField
          size="small"
          label="Value"
          placeholder="Filter value"
          value={valorFiltro}
          onChange={(e) => {
            setValorFiltro(e.target.value);
            setPagina(0);
          }}
          sx={{ minWidth: 200 }}
        />
      </Box>

      {/* Tabla */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columnas.map((col) => (
                <TableCell key={col.field} sx={{ fontWeight: 600 }}>
                  {col.sortable !== false ? (
                    <TableSortLabel
                      active={ordenCampo === col.field}
                      direction={
                        ordenCampo === col.field ? ordenDireccion : "asc"
                      }
                      onClick={() => handleOrdenar(col.field)}
                    >
                      {col.headerName}
                    </TableSortLabel>
                  ) : (
                    col.headerName
                  )}
                </TableCell>
              ))}
              {renderAcciones && (
                <TableCell align="center" sx={{ fontWeight: 600 }}>
                  acción
                </TableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {filasPaginadas.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnas.length + (renderAcciones ? 1 : 0)}
                  align="center"
                  sx={{ py: 4 }}
                >
                  <Typography color="text.secondary">{mensajeVacio}</Typography>
                </TableCell>
              </TableRow>
            ) : (
              filasPaginadas.map((fila, index) => (
                <TableRow key={fila._id || index} hover>
                  {columnas.map((col) => (
                    <TableCell key={col.field}>
                      {col.renderCell ? col.renderCell(fila) : fila[col.field]}
                    </TableCell>
                  ))}
                  {renderAcciones && (
                    <TableCell align="center">{renderAcciones(fila)}</TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginación */}
      <TablePagination
        component="div"
        count={filasOrdenadas.length}
        page={pagina}
        onPageChange={(e, nuevaPagina) => setPagina(nuevaPagina)}
        rowsPerPage={filasPorPagina}
        onRowsPerPageChange={(e) => {
          setFilasPorPagina(parseInt(e.target.value, 10));
          setPagina(0);
        }}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage="Rows per page:"
      />
    </Box>
  );
}
