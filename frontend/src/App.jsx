import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Pedidos from "./pages/Pedidos";
import Empleados from "./pages/Empleados";
import EtiquetasAdmin from "./pages/EtiquetasAdmin";
import GenerarEtiqueta from "./pages/GenerarEtiqueta";
import Reimpresiones from "./pages/Reimpresiones";

function RutaProtegida({ children, rolRequerido }) {
  const { usuario, cargando } = useAuth();

  if (cargando) return null;
  if (!usuario) return <Navigate to="/login" replace />;

  if (rolRequerido && usuario.rol !== rolRequerido) {
    return (
      <Navigate
        to={usuario.rol === "Administrador" ? "/pedidos" : "/generar-etiqueta"}
        replace
      />
    );
  }

  return <Layout>{children}</Layout>;
}

function RedireccionInicial() {
  const { usuario, cargando } = useAuth();
  if (cargando) return null;
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={usuario.rol === "Administrador" ? "/pedidos" : "/generar-etiqueta"}
      replace
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Rutas Administrador */}
          <Route
            path="/pedidos"
            element={
              <RutaProtegida rolRequerido="Administrador">
                <Pedidos />
              </RutaProtegida>
            }
          />
          <Route
            path="/empleados"
            element={
              <RutaProtegida rolRequerido="Administrador">
                <Empleados />
              </RutaProtegida>
            }
          />
          <Route
            path="/etiquetas"
            element={
              <RutaProtegida rolRequerido="Administrador">
                <EtiquetasAdmin />
              </RutaProtegida>
            }
          />

          {/* Rutas Operador */}
          <Route
            path="/generar-etiqueta"
            element={
              <RutaProtegida rolRequerido="Operador">
                <GenerarEtiqueta />
              </RutaProtegida>
            }
          />
          <Route
            path="/reimpresiones"
            element={
              <RutaProtegida rolRequerido="Operador">
                <Reimpresiones />
              </RutaProtegida>
            }
          />

          <Route path="*" element={<RedireccionInicial />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
