import { Router } from 'express'
import { crearPedido } from '../controllers/pedido.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

// Crear pedido: requiere autenticación JWT
router.post('/', authMiddleware, crearPedido)

export default router
