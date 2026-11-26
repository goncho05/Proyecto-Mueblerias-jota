export function adminGuard(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      mensaje: 'No autorizado: usuario no autenticado',
    })
  }

  if (req.user.rol !== 'admin') {
    return res.status(403).json({
      mensaje: 'Prohibido: se requiere rol de administrador',
    })
  }

  return next()
}