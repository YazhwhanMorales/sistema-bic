import { createContext, useState, useContext, useEffect } from "react";
import api from "../api/axiosConfig";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const verificarSesion = async () => {
      const token = localStorage.getItem("token_bic");
      const usuarioGuardado = localStorage.getItem("usuario_bic");

      if (token && usuarioGuardado) {
        try {
          setUsuario(JSON.parse(usuarioGuardado));
          const { data } = await api.get("/auth/perfil");
          setUsuario(data);
          localStorage.setItem("usuario_bic", JSON.stringify(data));
        } catch (error) {
          localStorage.removeItem("token_bic");
          localStorage.removeItem("usuario_bic");
          setUsuario(null);
        }
      }
      setCargando(false);
    };

    verificarSesion();
  }, []);

  const iniciarSesion = async (numEmpleado, password) => {
    const { data } = await api.post("/auth/login", { numEmpleado, password });
    localStorage.setItem("token_bic", data.token);
    localStorage.setItem("usuario_bic", JSON.stringify(data.usuario));
    setUsuario(data.usuario);
    return data.usuario;
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token_bic");
    localStorage.removeItem("usuario_bic");
    setUsuario(null);
  };

  return (
    <AuthContext.Provider
      value={{ usuario, cargando, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
