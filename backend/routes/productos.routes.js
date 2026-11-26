import { Router } from 'express'
import {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../controllers/producto.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { adminGuard } from '../middlewares/admin.middleware.js'

const router = Router()

// Rutas públicas de consulta
router.get('/', obtenerProductos)
router.get('/:id', obtenerProductoPorId)

// Rutas administrativas protegidas
router.post('/', authMiddleware, adminGuard, crearProducto)
router.put('/:id', authMiddleware, adminGuard, actualizarProducto)
router.delete('/:id', authMiddleware, adminGuard, eliminarProducto)

export default router