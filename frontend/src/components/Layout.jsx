import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  Avatar,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import PersonIcon from "@mui/icons-material/Person";
import { useAuth } from "../context/AuthContext";

const drawerWidth = 230;

export default function Layout({ children }) {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerAbierto, setDrawerAbierto] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);

  const menuAdmin = [
    { texto: "Pedidos", ruta: "/pedidos" },
    { texto: "Empleados", ruta: "/empleados" },
    { texto: "Etiquetas", ruta: "/etiquetas" },
  ];

  const menuOperador = [
    { texto: "Generar etiqueta", ruta: "/generar-etiqueta" },
    { texto: "Reimpresiones", ruta: "/reimpresiones" },
  ];

  const opcionesMenu =
    usuario?.rol === "Administrador" ? menuAdmin : menuOperador;

  const handleLogout = () => {
    setAnchorEl(null);
    cerrarSesion();
    navigate("/login");
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#ffffff" }}>
      {/* Barra superior azul */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: "#1976d2",
          boxShadow: 1,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setDrawerAbierto(!drawerAbierto)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            component="div"
            sx={{ flexGrow: 1, textAlign: "center", fontWeight: 400 }}
          >
            Empresa BIC control de etiquetas
          </Typography>

          <IconButton
            color="inherit"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <MoreVertIcon />
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem disabled>
              Turno: {usuario?.turno} (#{usuario?.numEmpleado})
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Menú lateral izquierdo */}
      <Drawer
        variant="persistent"
        open={drawerAbierto}
        sx={{
          width: drawerAbierto ? drawerWidth : 0,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            borderRight: "1px solid #e0e0e0",
          },
        }}
      >
        <Toolbar />
        <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1.5 }}>
          <Avatar
            variant="rounded"
            sx={{ bgcolor: "#757575", width: 34, height: 34 }}
          >
            <PersonIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, lineHeight: 1.2 }}
            >
              {usuario?.nombre} {usuario?.apellido}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Usuario {usuario?.rol}
            </Typography>
          </Box>
        </Box>

        <Divider />

        <List disablePadding>
          {opcionesMenu.map((item) => {
            const activo = location.pathname === item.ruta;
            return (
              <Box key={item.ruta}>
                <ListItem disablePadding>
                  <ListItemButton
                    selected={activo}
                    onClick={() => navigate(item.ruta)}
                    sx={{
                      py: 1.5,
                      "&.Mui-selected": {
                        bgcolor: "rgba(25, 118, 210, 0.08)",
                        fontWeight: 600,
                      },
                    }}
                  >
                    <ListItemText
                      primary={item.texto}
                      primaryTypographyProps={{
                        fontSize: "0.95rem",
                        fontWeight: activo ? 600 : 400,
                      }}
                    />
                  </ListItemButton>
                </ListItem>
                <Divider />
              </Box>
            );
          })}
        </List>
      </Drawer>

      {/* Contenido principal */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          width: "100%",
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
