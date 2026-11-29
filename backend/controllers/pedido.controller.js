
import { isObjectIdOrHexString } from 'mongoose'
import { Pedido } from '../models/pedido.js'
import { Product } from '../models/product.js'
import { User } from '../models/user.js'

export async function crearPedido(req, res, next) {
  try {
    const usuario = req.user?.id
    const items = req.body?.items

    // Validar usuario autenticado
    if (!usuario || !isObjectIdOrHexString(usuario)) {
      return res.status(401).json({
        mensaje: 'Usuario no autenticado',
      })
    }

    if (!(await User.exists({ _id: usuario }))) {
      return res.status(401).json({
        mensaje: 'Usuario no encontrado',
      })
    }

    // Validar contenido del pedido
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        mensaje: 'El pedido debe contener productos',
      })
    }

    // Agrupar productos repetidos
    const cantidades = new Map()

    for (const item of items) {
      if (
        !item ||
        typeof item.producto !== 'string' ||
        !isObjectIdOrHexString(item.producto) ||
        !Number.isSafeInteger(item.cantidad) ||
        item.cantidad < 1
      ) {
        return res.status(400).json({
          mensaje: 'Producto o cantidad inválida',
        })
      }

      const id = item.producto.toLowerCase()
      const cantidad = (cantidades.get(id) || 0) + item.cantidad

      if (!Number.isSafeInteger(cantidad)) {
        return res.status(400).json({
          mensaje: 'Cantidad inválida',
        })
      }

      cantidades.set(id, cantidad)
    }

    const itemsPedido = []
    let total = 0

    // Consultar productos y precios reales
    for (const [id, cantidad] of cantidades) {
      const producto = await Product.findById(id)

      if (!producto) {
        return res.status(404).json({
          mensaje: 'Producto no encontrado',
        })
      }

      if (producto.stock < cantidad) {
        return res.status(400).json({
          mensaje: `Stock insuficiente para ${producto.nombre}`,
        })
      }

      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        cantidad,
        precioUnitario: producto.precio,
      })

      total += producto.precio * cantidad
    }

    // Guardar pedido asociado al usuario
    const pedido = await Pedido.create({
      usuario,
      items: itemsPedido,
      total: Math.round(total * 100) / 100,
      estado: 'pendiente',
    })

    return res.status(201).json({
      mensaje: 'Pedido creado correctamente',
      pedido,
    })
  } catch (error) {
    return next(error)
  }
}

export async function obtenerMisPedidos(req, res, next) {
  try {
    const usuario = req.user?.id

    if (!usuario || !isObjectIdOrHexString(usuario)) {
      return res.status(401).json({
        mensaje: 'Usuario no autenticado',
      })
    }

    const pedidos = await Pedido.find({ usuario }).sort({ createdAt: -1 })

    return res.status(200).json({
      pedidos,
    })
  } catch (error) {
    return next(error)
  }
}
