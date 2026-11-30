# Mueblería Hermanos Jota — E-commerce

Aplicación web e-commerce para la Mueblería Hermanos Jota. Incluye un frontend SPA en React con React Router, autenticación JWT, carrito persistente, checkout protegido y una API REST en Node.js, Express y MongoDB.

## Integrantes
- Juan Diego Cumbeto
- Leonardo Docimo
- Delfina Herrera
- Gonzalo Esteban Ibrahim
- Valentina Rudelli

## Arquitectura
- `/backend` — API REST con Node.js + Express + Mongoose (MongoDB) + JWT (`bcryptjs`, `jsonwebtoken`).
- `/client` — Frontend SPA con React (`create-react-app`), React Router, Tailwind CSS y contextos globales (`AuthContext`, `CartContext`).
- `/sprint1-2` — Entregable estático de los Sprints 1–2 y carpeta `Kit de imágenes/` servida por el backend en `/assets/productos`.

### Rutas principales del Frontend
- `/` e `/inicio` — Portada institucional y colección destacada.
- `/productos` y `/productos/:id` — Catálogo completo y detalle de producto.
- `/carrito` — Resumen del carrito y flujo de **Finalizar Compra** (requiere sesión iniciada y envía el pedido con `Authorization: Bearer <token>`).
- `/registro` y `/login` — Alta de clientes e inicio de sesión.
- `/perfil` y `/mis-pedidos` — Vistas protegidas con `<ProtectedRoute>`.
- `/admin/crear-producto` y `/admin/editar-producto/:id` — Vistas protegidas para rol `admin`.
- `/contacto` — Formulario de consulta.

### Endpoints principales del Backend
- `GET /api/health` — Estado del servidor.
- `POST /api/auth/registro`, `POST /api/auth/login`, `GET /api/auth/perfil` (protegido).
- `GET /api/productos` y `GET /api/productos/:id` — consultas públicas del catálogo.
- `POST /api/productos`, `PUT /api/productos/:id` y `DELETE /api/productos/:id` (protegidos para `admin`).
- `POST /api/pedidos`, `GET /api/pedidos` y `GET /api/pedidos/mis-pedidos` (protegidos con JWT).

---

## Variables de entorno

### Backend (`/backend/.env`, ver `/backend/.env.example`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/muebleria_jota
JWT_SECRET=tu_clave_secreta_larga_para_jwt
FRONTEND_URL=https://proyecto-mueblerias-jota-snowy.vercel.app
```

### Frontend (`/client/.env`, ver `/client/.env.example`)
```env
REACT_APP_API_URL=http://localhost:5000/api
# En producción:
# REACT_APP_API_URL=https://proyecto-mueblerias-jota-oeax.onrender.com/api
```

Los archivos `.env` son solo para desarrollo local y no se suben a GitHub. En producción, configurá las variables desde los paneles de Render y Vercel. `FRONTEND_URL` debe ser el dominio de Vercel; `REACT_APP_API_URL` debe incluir `/api`. Al cambiar esta última variable, volvé a desplegar el frontend en Vercel.

Reemplazá el valor de ejemplo de `JWT_SECRET` por una clave aleatoria. Podés generarla con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` y configurarla en Render. No publiques ni compartas esa clave.

---

## Instalación y Ejecución

### Backend
```bash
cd backend
npm install
npm run seed   # Opcional: poblar productos iniciales en MongoDB
npm start
```

**Importante:** `npm run seed` elimina primero todos los productos de la base configurada en `MONGO_URI` y luego inserta el catálogo inicial. Ejecutalo solo cuando quieras reemplazar el catálogo, y verificá la URI antes de usarlo con una base de producción.

### Frontend (Client)
```bash
cd client
npm install
npm start
```

---

## Despliegue
- **Base de datos:** MongoDB Atlas (`MONGO_URI`).
- **Backend (Render):** Root directory `backend`, Start command `npm start`, variables `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `FRONTEND_URL`.
- **Frontend (Vercel / Netlify):** Root directory `client`, Build command `npm run build`, Output `build`, variable `REACT_APP_API_URL=https://proyecto-mueblerias-jota-oeax.onrender.com/api`. Incluye `client/vercel.json` y `client/public/_redirects` para soporte de rutas SPA.

## Entregables
- Frontend desplegado: https://proyecto-mueblerias-jota-snowy.vercel.app/
- Backend desplegado: https://proyecto-mueblerias-jota-oeax.onrender.com
