import { Router } from 'express'
import { registrarUsuario, iniciarSesion, obtenerPerfil } from '../controllers/auth.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

router.post('/registro', registrarUsuario)
router.post('/login', iniciarSesion)
router.get('/perfil', authMiddleware, obtenerPerfil)

export default router