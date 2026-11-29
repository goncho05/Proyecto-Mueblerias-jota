import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";
import registrarSolicitud from "./middlewares/logger.js";
import { rutaNoEncontrada, manejadorErrores } from "./middlewares/errorHandler.js";
import authRouter from "./routes/auth.routes.js";
import productosRouter from "./routes/productos.routes.js";
import pedidosRouter from "./routes/pedidos.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PROD_FRONTEND_URL = "https://proyecto-mueblerias-jota.vercel.app";
const LOCAL_DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];

function normalizarOrigen(url) {
  return url.trim().replace(/\/+$/, "");
}

function obtenerOrigenesPermitidos() {
  const crudo = process.env.FRONTEND_URL || process.env.CORS_ORIGIN || "";
  const configurados = crudo
    .split(",")
    .map(normalizarOrigen)
    .filter(Boolean);

  const origenes = new Set(configurados);

  if (process.env.NODE_ENV !== "production") {
    for (const origenLocal of LOCAL_DEV_ORIGINS) {
      origenes.add(origenLocal);
    }
  } else if (origenes.size === 0) {
    console.warn(
      `FRONTEND_URL/CORS_ORIGIN no definida; permitiendo origen por defecto: ${DEFAULT_PROD_FRONTEND_URL}`
    );
    origenes.add(DEFAULT_PROD_FRONTEND_URL);
  }

  return origenes;
}

function crearOpcionesCors() {
  const origenesPermitidos = obtenerOrigenesPermitidos();

  return {
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      const origenNormalizado = normalizarOrigen(origin);
      if (origenesPermitidos.has(origenNormalizado)) {
        return callback(null, true);
      }

      const error = new Error(`Origen no permitido por CORS: ${origin}`);
      error.status = 403;
      return callback(error);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}

const aplicacion = express();
const puerto = process.env.PORT || 5000;

aplicacion.use(cors(crearOpcionesCors()));
aplicacion.use(express.json());
aplicacion.use(registrarSolicitud);

aplicacion.get("/", (req, res) => {
  res.json({
    ok: true,
    mensaje: "API de Mueblería Hermanos Jota funcionando",
  });
});

aplicacion.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    entorno: process.env.NODE_ENV || "development",
  });
});

aplicacion.use(
  "/assets/productos",
  express.static(path.join(__dirname, "../sprint1-2/Kit de imágenes"))
);
aplicacion.use("/api/auth", authRouter);
aplicacion.use("/api/productos", productosRouter);
aplicacion.use("/api/pedidos", pedidosRouter);

aplicacion.use(rutaNoEncontrada);
aplicacion.use(manejadorErrores);

async function iniciarServidor() {
  if (!process.env.JWT_SECRET) {
    console.warn(
      "Advertencia: JWT_SECRET no está definido; las rutas de autenticación fallarán."
    );
  }

  await connectDB();

  return aplicacion.listen(puerto, () => {
    console.log(`Servidor backend corriendo en http://localhost:${puerto}`);
  });
}

if (
  process.argv[1] === new URL(import.meta.url).pathname ||
  (process.argv[1] && path.resolve(process.argv[1]) === __filename)
) {
  await iniciarServidor();
}

export { aplicacion, iniciarServidor };
