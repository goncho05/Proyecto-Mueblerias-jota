import { Router } from 'express'
import { crearPedido, obtenerMisPedidos } from '../controllers/pedido.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

// Consultar pedidos propios: requiere autenticación JWT
router.get('/', authMiddleware, obtenerMisPedidos)
router.get('/mis-pedidos', authMiddleware, obtenerMisPedidos)

// Crear pedido: requiere autenticación JWT
router.post('/', authMiddleware, crearPedido)

export default router
