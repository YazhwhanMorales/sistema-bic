# Sistema de Control y Generación de Etiquetas - BIC

Aplicación web full-stack desarrollada bajo la arquitectura **MERN** (MongoDB, Express, React y Node.js) para automatizar el control de pedidos, el cálculo de empaques, la generación de etiquetas en PDF, la trazabilidad por auditoría y los reportes de producción por turno.

## Integrantes del Equipo
* **Yazhwhan Morales Gómez**
* **Elvira Gómez Hernández**

---

## Enlace en Producción y Credenciales de Evaluación
* **URL del Sistema (Hosting):** [https://etiquetasbic.site](https://etiquetasbic.site)
* **Repositorio Público:** [https://github.com/YazhwhanMorales/sistema-bic](https://github.com/YazhwhanMorales/sistema-bic)

### Usuarios de Prueba
| Rol | Usuario (No. Empleado) | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador** | `1` | `admin123` | Acceso total: carga de CSV, gestión de pedidos, alta/baja de empleados y consulta de auditoría. |
| **Operador** | `2` | `operador123` | Operación en planta: generación de etiquetas PDF, edición, reimpresión y reporte de turno. |

---

## Estructura de Carpetas y Función de cada Archivo

El proyecto está dividido en dos grandes bloques independientes: el **Frontend** (lo que el usuario ve e interactúa en pantalla) y el **Backend** (el cerebro que procesa reglas de negocio, seguridad y base de datos).

```text
sistema-bic/
├── backend/                  # Servidor API, seguridad y conexión a base de datos
│   ├── controllers/          # Lógica de negocio (cálculo de cajas, lectura CSV, auditoría)
│   ├── middleware/           # Filtros de seguridad que revisan sesión y permisos (JWT/Roles)
│   ├── models/               # Esquemas de datos en MongoDB (Usuario, Pedido, Etiqueta, Auditoría)
│   ├── routes/               # Rutas o "ventanillas" de la API (/api/auth, /api/pedidos, etc.)
│   ├── backups/              # Carpeta donde se guardan respaldos automáticos diarios en JSON
│   ├── server.js             # Archivo principal que enciende el servidor y configura CORS
│   └── package.json          # Lista de librerías del servidor (Express, Mongoose, JWT, etc.)
│
├── frontend/                 # Interfaz gráfica en React
│   ├── src/
│   │   ├── components/       # Piezas reutilizables (Navbar y RutaProtegida)
│   │   ├── pages/            # Pantallas principales (Login, Pedidos, Etiquetas, Empleados, Auditoría)
│   │   ├── services/         # Configuración de Axios para enviar peticiones al backend con token
│   │   ├── App.jsx           # Mapa de navegación (React Router) que controla qué vista se muestra
│   │   └── main.jsx          # Punto de arranque que renderiza la aplicación en el navegador
│   ├── index.html            # Plantilla HTML base donde se monta React
│   ├── vite.config.js        # Configuración del empaquetador Vite
│   └── package.json          # Lista de librerías visuales (React, React Router, Axios, jsPDF)
│
└── .gitignore                # Evita subir archivos sensibles (.env) o pesados (node_modules) a GitHub
