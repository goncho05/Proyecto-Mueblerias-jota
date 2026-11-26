import jwt from 'jsonwebtoken'

export function authMiddleware(req, res, next) {
  const headerAutorizacion = req.headers.authorization

  const coincidencia = headerAutorizacion?.match(/^Bearer\s+(\S+)$/i)

  if (!coincidencia) {
    return res.status(401).json({
      mensaje: 'No autorizado: falta el token o el formato no es Bearer <token>',
    })
  }

  const token = coincidencia[1]

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      mensaje: 'Error de configuración: falta JWT_SECRET',
    })
  }

  try {
    const decodificado = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    })

    if (
      typeof decodificado !== 'object' ||
      decodificado === null ||
      typeof decodificado.id !== 'string' ||
      !decodificado.id ||
      !['admin', 'cliente'].includes(decodificado.rol)
    ) {
      return res.status(401).json({
        mensaje: 'No autorizado: token inválido o expirado',
      })
    }

    req.user = {
      id: decodificado.id,
      rol: decodificado.rol,
    }
    return next()
  } catch {
    return res.status(401).json({
      mensaje: 'No autorizado: token inválido o expirado',
    })
  }
}