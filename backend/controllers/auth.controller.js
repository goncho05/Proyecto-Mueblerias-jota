import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/user.js'

function obtenerJwtSecret() {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    const error = new Error('Error de configuración: falta JWT_SECRET')
    error.status = 500
    throw error
  }

  return secret
}

function crearToken(usuario, secret) {
  return jwt.sign(
    {
      id: usuario._id.toString(),
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    },
    secret,
    { algorithm: 'HS256', expiresIn: '7d' }
  )
}

export async function registrarUsuario(req, res, next) {
  try {
    const secret = obtenerJwtSecret()
    const cuerpo = req.body && typeof req.body === 'object' ? req.body : {}
    const { nombre, email, password } = cuerpo

    if (
      typeof nombre !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !nombre.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        mensaje: 'Nombre, email y contraseña son obligatorios',
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener al menos 6 caracteres',
      })
    }

    const emailNormalizado = email.trim().toLowerCase()
    const existe = await User.findOne({ email: emailNormalizado })

    if (existe) {
      return res.status(409).json({
        mensaje: 'Ya existe un usuario registrado con ese email',
      })
    }

    const salt = await bcrypt.genSalt(10)
    const passwordHasheada = await bcrypt.hash(password, salt)
    const usuario = await User.create({
      nombre: nombre.trim(),
      email: emailNormalizado,
      password: passwordHasheada,
      rol: 'cliente',
    })

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token: crearToken(usuario, secret),
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe un usuario registrado con ese email',
      })
    }

    return next(error)
  }
}

export async function iniciarSesion(req, res, next) {
  try {
    const secret = obtenerJwtSecret()
    const cuerpo = req.body && typeof req.body === 'object' ? req.body : {}
    const { email, password } = cuerpo

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        mensaje: 'Email y contraseña son obligatorios',
      })
    }

    const emailNormalizado = email.trim().toLowerCase()
    const usuario = await User.findOne({ email: emailNormalizado })

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({
        mensaje: 'Credenciales inválidas',
      })
    }

    return res.status(200).json({
      mensaje: 'Inicio de sesión exitoso',
      token: crearToken(usuario, secret),
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    })
  } catch (error) {
    return next(error)
  }
}

export async function obtenerPerfil(req, res, next) {
  try {
    const usuario = await User.findById(req.user?.id).select('-password')

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'Usuario no encontrado',
      })
    }

    return res.status(200).json({
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        createdAt: usuario.createdAt,
      },
    })
  } catch (error) {
    return next(error)
  }
}
