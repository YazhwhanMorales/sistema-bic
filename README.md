# Sistema de Control y Generación de Etiquetas - BIC

Aplicación web full-stack desarrollada bajo la arquitectura **MERN** (MongoDB, Express, React y Node.js) para automatizar el control de pedidos, el cálculo de empaques, la generación de etiquetas en PDF, la trazabilidad por auditoría y los reportes de producción por turno.

## Integrantes del Equipo
- **Yazhwhan Morales Gómez**
- **Elvira Gómez Hernández**

---

## Enlaces en Producción y Credenciales de Evaluación
- **Frontend (Aplicación Web):** [https://app.etiquetasbic.site](https://app.etiquetasbic.site)
- **Backend (API REST):** [https://api.etiquetasbic.site](https://api.etiquetasbic.site)
- **Repositorio Público:** [https://github.com/YazhwhanMorales/sistema-bic](https://github.com/YazhwhanMorales/sistema-bic)

### Usuarios de Prueba
| Rol | Usuario (No. Empleado) | Contraseña | Permisos |
| :--- | :--- | :--- | :--- |
| **Administrador** | `1` | `admin123` | Acceso total: carga de CSV/Excel, gestión de pedidos, alta/baja de empleados y consulta/exportación de auditoría. |
| **Operador** | `2` | `operador123` | Operación en planta: generación de etiquetas PDF, edición, reimpresión, eliminación en turno y reporte de turno. |

---

## Funcionalidades Principales y Reglas de Negocio
- **Importación Masiva de Pedidos:** Carga de pedidos desde archivos **Excel (`.xlsx`) o `.csv`**, dando de alta automáticamente clientes y productos, y calculando el número total de cajas requeridas (50 piezas por caja redondeando hacia arriba con `Math.ceil`).
- **Control de Estatus y Avance:** Los pedidos inician en estado `no iniciada`, cambian automáticamente a `progreso` al generar la primera etiqueta y pasan a `terminada` al completar el 100% de sus cajas.
- **Generación y Vista Previa de Etiquetas PDF:** Asignación automática y consecutiva del número de caja y cantidad de piezas, generando la etiqueta lista para imprimir mediante **jsPDF**.
- **Reimpresiones, Edición y Reporte de Turno:** Permite al operador editar (pedido, cliente, producto), reimprimir o eliminar etiquetas de su turno recalculando el avance del pedido, así como descargar un **PDF de reporte de turno** con sus etiquetas emitidas y el porcentaje de avance trabajado.
- **Auditoría y Respaldos Automáticos:** Registro detallado de quién y cuándo edita, reimprime o elimina una etiqueta, acompañado de respaldos automáticos diarios de la base de datos en formato JSON (`node-cron`).
- **Seguridad y Control de Acceso (RBAC):** Contraseñas cifradas con `bcryptjs`, sesiones protegidas mediante tokens **JWT**, validación de roles tanto en frontend (`RutaProtegida`) como en backend (`middleware/`), y política **CORS** restringida al dominio oficial.

---

## Despliegue en la Nube (Infraestructura Docker)
- **Servidor:** Instancia EC2 en **AWS** (Ubuntu Server 24.04 LTS).
- **Contenedores:** **Docker** y **Docker Compose** (`bic-frontend` en el puerto `3000` y `bic-backend` en el puerto `5000`).
- **Proxy Inverso:** **Nginx** enruta `app.etiquetasbic.site` al contenedor del frontend y `api.etiquetasbic.site` al contenedor del backend.
- **Base de Datos:** **MongoDB Atlas** (servicio externo en la nube).
- **Dominio y SSL:** **Cloudflare** gestiona los subdominios `app.` y `api.` con cifrado HTTPS activo.

---

## Estructura de Carpetas y Función de cada Archivo

El proyecto está dividido en dos bloques independientes: el **Frontend** (interfaz gráfica en React) y el **Backend** (API REST, reglas de negocio, seguridad y conexión a base de datos).

```text
sistema-bic/
├── backend/                  # Servidor API, seguridad y conexión a base de datos
│   ├── controllers/          # Lógica de negocio (cálculo de cajas, lectura CSV/Excel, auditoría)
│   ├── middleware/           # Filtros de seguridad que revisan sesión y permisos (JWT/Roles)
│   ├── models/               # Esquemas de datos en MongoDB (Usuario, Pedido, Etiqueta, Auditoría)
│   ├── routes/               # Rutas o endpoints de la API (/api/auth, /api/pedidos, etc.)
│   ├── backups/              # Carpeta donde se guardan respaldos automáticos diarios en JSON
│   ├── Dockerfile            # Instrucciones para construir el contenedor del backend
│   ├── server.js             # Archivo principal que enciende el servidor y configura CORS
│   └── package.json          # Lista de librerías del servidor (Express, Mongoose, JWT, bcryptjs)
│
├── frontend/                 # Interfaz gráfica en React
│   ├── src/
│   │   ├── components/       # Piezas reutilizables (Navbar y RutaProtegida)
│   │   ├── pages/            # Pantallas principales (Login, Pedidos, Etiquetas, Empleados, Auditoría)
│   │   ├── services/         # Configuración de Axios para enviar peticiones al backend con token
│   │   ├── App.jsx           # Mapa de navegación (React Router) que controla qué vista se muestra
│   │   └── main.jsx          # Punto de arranque que renderiza la aplicación en el navegador
│   ├── Dockerfile            # Construcción multi-etapa (Vite build + Nginx) del frontend
│   ├── index.html            # Plantilla HTML base donde se monta React
│   ├── vite.config.js        # Configuración del empaquetador Vite
│   └── package.json          # Lista de librerías visuales (React, React Router, Axios, jsPDF)
│
├── docker-compose.yml        # Orquestación de los contenedores frontend y backend
└── .gitignore                # Evita subir archivos sensibles (.env) o pesados (node_modules) a GitHub
```

---

## Tutorial de Instalación y Ejecución

### Opción A: Ejecución con Docker Compose (Recomendada)
1. Clonar el repositorio:
   ```bash
   git clone [https://github.com/YazhwhanMorales/sistema-bic.git](https://github.com/YazhwhanMorales/sistema-bic.git)
   cd sistema-bic
   ```
2. Crear el archivo `backend/.env` con las variables de entorno necesarias:
   ```env
   PORT=5000
   MONGO_URI=tu_cadena_de_conexion_mongodb_atlas
   JWT_SECRET=tu_clave_secreta_jwt
   FRONTEND_URL=http://localhost:3000
   ```
3. Construir y levantar ambos contenedores:
   ```bash
   docker compose up -d --build
   ```
4. Abrir en el navegador `http://localhost:3000` (Frontend) y `http://localhost:5000` (Backend).

### Opción B: Ejecución Manual en Desarrollo (Local)
1. **Backend:**
   ```bash
   cd backend
   npm install
   npm start
   ```
2. **Frontend (en otra terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
