
import { isObjectIdOrHexString } from 'mongoose'
import { Product } from '../models/product.js'

function crearError(status, mensaje) {
  const error = new Error(mensaje)
  error.status = status
  return error
}

// Validar identificador de MongoDB
function validarId(id) {
  if (!isObjectIdOrHexString(id)) {
    throw crearError(404, 'Producto no encontrado: ID inválido')
  }
}

// Validar y seleccionar campos permitidos
function validarProducto(body, esCreacion = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw crearError(400, 'Datos del producto inválidos')
  }

  const camposPermitidos = [
    'nombre',
    'precio',
    'descripcion',
    'categoria',
    'stock',
    'imagenUrl',
    'imagen',
  ]

  const datos = {}

  for (const campo of camposPermitidos) {
    if (Object.hasOwn(body, campo)) {
      datos[campo] = body[campo]
    }
  }

  if (Object.keys(datos).length === 0) {
    throw crearError(400, 'No se enviaron campos válidos')
  }

  if (esCreacion || Object.hasOwn(datos, 'nombre')) {
    if (
      typeof datos.nombre !== 'string' ||
      !datos.nombre.trim()
    ) {
      throw crearError(400, 'El nombre es obligatorio')
    }

    datos.nombre = datos.nombre.trim()
  }

  if (esCreacion || Object.hasOwn(datos, 'precio')) {
    if (!Number.isFinite(datos.precio) || datos.precio < 0) {
      throw crearError(400, 'El precio debe ser un número no negativo')
    }
  }

  if (Object.hasOwn(datos, 'stock')) {
    if (!Number.isSafeInteger(datos.stock) || datos.stock < 0) {
      throw crearError(400, 'El stock debe ser un entero no negativo')
    }
  }

  for (const campo of ['descripcion', 'categoria', 'imagenUrl', 'imagen']) {
    if (Object.hasOwn(datos, campo)) {
      if (typeof datos[campo] !== 'string') {
        throw crearError(400, `El campo ${campo} debe ser texto`)
      }

      datos[campo] = datos[campo].trim()
    }
  }

  // Mantener compatibilidad entre ambos campos de imagen
  if (Object.hasOwn(datos, 'imagenUrl')) {
    datos.imagen = datos.imagenUrl
  } else if (Object.hasOwn(datos, 'imagen')) {
    datos.imagenUrl = datos.imagen
  }

  return datos
}

// GET /api/productos
export async function obtenerProductos(req, res) {
  const productos = await Product.find().sort({ createdAt: -1 })

  return res.status(200).json(productos)
}

// GET /api/productos/:id
export async function obtenerProductoPorId(req, res) {
  const { id } = req.params
  validarId(id)

  const producto = await Product.findById(id)

  if (!producto) {
    throw crearError(404, 'Producto no encontrado')
  }

  return res.status(200).json(producto)
}

// POST /api/productos
export async function crearProducto(req, res) {
  const datos = validarProducto(req.body, true)
  const producto = await Product.create(datos)

  return res.status(201).json(producto)
}

// PUT /api/productos/:id
export async function actualizarProducto(req, res) {
  const { id } = req.params
  validarId(id)

  const datos = validarProducto(req.body)

  const producto = await Product.findByIdAndUpdate(
    id,
    { $set: datos },
    {
      returnDocument: 'after',
      runValidators: true,
    }
  )

  if (!producto) {
    throw crearError(404, 'Producto no encontrado')
  }

  return res.status(200).json(producto)
}

// DELETE /api/productos/:id
export async function eliminarProducto(req, res) {
  const { id } = req.params
  validarId(id)

  const producto = await Product.findByIdAndDelete(id)

  if (!producto) {
    throw crearError(404, 'Producto no encontrado')
  }

  return res.status(200).json({
    mensaje: 'Producto eliminado correctamente',
  })
}