
import { Schema, model } from 'mongoose'

const itemSchema = new Schema(
  {
    producto: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isInteger,
    },
    precioUnitario: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
)

const pedidoSchema = new Schema(
  {
    usuario: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [itemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'El pedido debe contener productos',
      },
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    estado: {
      type: String,
      enum: ['pendiente', 'confirmado', 'enviado', 'cancelado'],
      default: 'pendiente',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
)

export const Pedido = model('Pedido', pedidoSchema)
