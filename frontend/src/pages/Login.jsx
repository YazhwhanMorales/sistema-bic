import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Divider,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [numEmpleado, setNumEmpleado] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnviando(true);

    try {
      const user = await iniciarSesion(numEmpleado, password);
      if (user.rol === "Administrador") {
        navigate("/pedidos");
      } else {
        navigate("/generar-etiqueta");
      }
    } catch (err) {
      setError(err.response?.data?.mensaje || "Error al iniciar sesión");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#ffffff",
        p: 2,
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          maxWidth: 460,
          border: "1px solid #bdbdbd",
          borderRadius: 1.5,
          overflow: "hidden",
        }}
      >
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            Iniciar sesión a sistema de control de etiquetas
          </Typography>
        </Box>

        <Divider />

        <Box component="form" onSubmit={handleSubmit}>
          <Box
            sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            {error && <Alert severity="error">{error}</Alert>}

            <Box>
              <Typography variant="body2" sx={{ mb: 0.8, fontWeight: 500 }}>
                Usuario
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                placeholder="ingresa el número de empleado"
                value={numEmpleado}
                onChange={(e) => setNumEmpleado(e.target.value)}
                required
              />
            </Box>

            <Box>
              <Typography variant="body2" sx={{ mb: 0.8, fontWeight: 500 }}>
                Contraseña
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="password"
                placeholder="ingresa la contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Box>
          </Box>

          <Divider />

          <Box sx={{ p: 2, display: "flex", justifyContent: "flex-end" }}>
            <Button
              type="submit"
              variant="contained"
              disabled={enviando}
              sx={{ bgcolor: "#1976d2", px: 3 }}
            >
              {enviando ? "INGRESANDO..." : "INICIAR SESIÓN"}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
}
