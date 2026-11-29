import 'dotenv/config'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = randomBytes(32).toString('hex')

const { aplicacion } = await import('../server.js')
const { Product } = await import('../models/product.js')
const { User } = await import('../models/user.js')
const { Pedido } = await import('../models/pedido.js')

test('Pruebas de API - Hermanos Jota', async (t) => {
  const uri = process.env.TEST_MONGO_URI || process.env.MONGO_URI
  const dbName = `jota_test_${randomBytes(8).toString('hex')}`

  assert.ok(uri, 'Falta configurar la URI de MongoDB')

  let server

  // Limpiar exclusivamente la base temporal de pruebas
  t.after(async () => {
    try {
      if (server) {
        await new Promise(resolve => server.close(resolve))
      }

      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.name === dbName
      ) {
        await mongoose.connection.dropDatabase()
      }
    } finally {
      await mongoose.disconnect()
    }
  })

  // Conectar a una base aislada
  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 10000,
  })

  assert.equal(mongoose.connection.name, dbName)

  await new Promise((resolve, reject) => {
    server = aplicacion.listen(0, '127.0.0.1', resolve)
    server.once('error', reject)
  })

  const baseURL = `http://127.0.0.1:${server.address().port}/api`

  let tokenCliente
  let tokenAdmin
  let usuarioId
  let productoId

  async function solicitar(method, ruta, body, token) {
    const headers = {
      'Content-Type': 'application/json',
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const respuesta = await fetch(`${baseURL}${ruta}`, {
      method,
      headers,
      body: body === undefined
        ? undefined
        : JSON.stringify(body),
    })

    return {
      status: respuesta.status,
      data: await respuesta.json(),
    }
  }

  const cliente = {
    nombre: 'Cliente de prueba',
    email: 'cliente@test.com',
    password: 'Prueba123456',
  }

  const producto = {
    nombre: 'Mesa de prueba',
    precio: 15000,
    stock: 10,
    categoria: 'Mesas',
    descripcion: 'Producto para pruebas de API',
  }

  // AUTENTICACION

  await t.test('Registro de usuario - 201', async () => {
    const r = await solicitar(
      'POST', '/auth/registro', cliente
    )

    assert.equal(r.status, 201)
    assert.ok(r.data.token)
    assert.equal(r.data.usuario.rol, 'cliente')
    assert.equal('password' in r.data.usuario, false)

    usuarioId = r.data.usuario.id

    const guardado = await User.findById(usuarioId)
    assert.notEqual(guardado.password, cliente.password)
  })

  await t.test('Registro duplicado - 409', async () => {
    const r = await solicitar(
      'POST', '/auth/registro', cliente
    )

    assert.equal(r.status, 409)
  })

  await t.test('Login correcto - 200', async () => {
    const r = await solicitar('POST', '/auth/login', {
      email: cliente.email,
      password: cliente.password,
    })

    assert.equal(r.status, 200)
    assert.ok(r.data.token)
    assert.equal('password' in r.data.usuario, false)

    tokenCliente = r.data.token
  })

  await t.test('Login incorrecto - 401', async () => {
    const r = await solicitar('POST', '/auth/login', {
      email: cliente.email,
      password: 'incorrecta',
    })

    assert.equal(r.status, 401)
  })

  await t.test('Consultar perfil autenticado - 200', async () => {
    const r = await solicitar('GET', '/auth/perfil', undefined, tokenCliente)

    assert.equal(r.status, 200)
    assert.equal(r.data.usuario.email, cliente.email)
    assert.equal(r.data.usuario.nombre, cliente.nombre)
    assert.equal('password' in r.data.usuario, false)
  })

  await t.test('Consultar perfil sin token - 401', async () => {
    const r = await solicitar('GET', '/auth/perfil')

    assert.equal(r.status, 401)
  })

  // Crear administrador en la base de pruebas

  const admin = {
    nombre: 'Administrador de prueba',
    email: 'admin@test.com',
    password: 'Admin123456',
  }

  const registroAdmin = await solicitar(
    'POST', '/auth/registro', admin
  )

  assert.equal(registroAdmin.status, 201)

  await User.updateOne(
    { email: admin.email },
    { $set: { rol: 'admin' } }
  )

  const loginAdmin = await solicitar(
    'POST', '/auth/login', {
      email: admin.email,
      password: admin.password,
    }
  )

  assert.equal(loginAdmin.status, 200)
  assert.equal(loginAdmin.data.usuario.rol, 'admin')

  tokenAdmin = loginAdmin.data.token

  // PRODUCTOS Y AUTORIZACION

  await t.test('Catalogo publico - 200', async () => {
    const r = await solicitar('GET', '/productos')

    assert.equal(r.status, 200)
    assert.ok(Array.isArray(r.data))
  })

  await t.test('Crear producto sin token - 401', async () => {
    const r = await solicitar(
      'POST', '/productos', producto
    )

    assert.equal(r.status, 401)
  })

  await t.test('Token invalido - 401', async () => {
    const r = await solicitar(
      'POST', '/productos', producto, 'token-invalido'
    )

    assert.equal(r.status, 401)
  })

  await t.test('Cliente sin permisos - 403', async () => {
    const r = await solicitar(
      'POST', '/productos', producto, tokenCliente
    )

    assert.equal(r.status, 403)
  })

  await t.test('Crear producto como admin - 201', async () => {
    const r = await solicitar(
      'POST', '/productos', producto, tokenAdmin
    )

    assert.equal(r.status, 201)
    assert.ok(r.data._id)

    productoId = r.data._id
  })

  await t.test('Consultar detalle - 200', async () => {
    const r = await solicitar(
      'GET', `/productos/${productoId}`
    )

    assert.equal(r.status, 200)
    assert.equal(r.data.nombre, producto.nombre)
  })

  await t.test('Producto inexistente - 404', async () => {
    const r = await solicitar(
      'GET', '/productos/000000000000000000000000'
    )

    assert.equal(r.status, 404)
  })

  await t.test('ID invalido - 404', async () => {
    const r = await solicitar(
      'GET', '/productos/id-invalido'
    )

    assert.equal(r.status, 404)
  })

  await t.test('Precio negativo - 400', async () => {
    const r = await solicitar(
      'POST', '/productos',
      { ...producto, precio: -100 },
      tokenAdmin
    )

    assert.equal(r.status, 400)
  })

  await t.test('Stock decimal - 400', async () => {
    const r = await solicitar(
      'POST', '/productos',
      { ...producto, stock: 2.5 },
      tokenAdmin
    )

    assert.equal(r.status, 400)
  })

  await t.test('Actualizar producto como admin - 200', async () => {
    const r = await solicitar(
      'PUT', `/productos/${productoId}`,
      { precio: 20000 },
      tokenAdmin
    )

    assert.equal(r.status, 200)
    assert.equal(r.data.precio, 20000)
  })

  // PEDIDOS

  const datosPedido = {
    items: [
      {
        producto: productoId,
        cantidad: 2,
      },
    ],
  }

  await t.test('Pedido sin token - 401', async () => {
    const r = await solicitar(
      'POST', '/pedidos', datosPedido
    )

    assert.equal(r.status, 401)
  })

  await t.test('Pedido vacio - 400', async () => {
    const r = await solicitar(
      'POST', '/pedidos', { items: [] }, tokenCliente
    )

    assert.equal(r.status, 400)
  })

  await t.test('Cantidad invalida - 400', async () => {
    const r = await solicitar(
      'POST', '/pedidos',
      {
        items: [
          { producto: productoId, cantidad: -1 },
        ],
      },
      tokenCliente
    )

    assert.equal(r.status, 400)
  })

  await t.test('Stock insuficiente - 400', async () => {
    const r = await solicitar(
      'POST', '/pedidos',
      {
        items: [
          { producto: productoId, cantidad: 100 },
        ],
      },
      tokenCliente
    )

    assert.equal(r.status, 400)
  })

  await t.test('Crear pedido autenticado - 201', async () => {
    const r = await solicitar(
      'POST', '/pedidos', datosPedido, tokenCliente
    )

    assert.equal(r.status, 201)
    assert.equal(r.data.pedido.usuario, usuarioId)
    assert.equal(r.data.pedido.total, 40000)
    assert.equal(r.data.pedido.estado, 'pendiente')

    const guardado = await Pedido.findById(
      r.data.pedido._id
    )

    assert.ok(guardado)
    assert.equal(guardado.total, 40000)
  })

  await t.test('Ignorar manipulacion de precio y usuario', async () => {
    const r = await solicitar(
      'POST', '/pedidos',
      {
        usuario: '000000000000000000000000',
        total: 1,
        items: [
          {
            producto: productoId,
            cantidad: 2,
            precioUnitario: 1,
          },
        ],
      },
      tokenCliente
    )

    assert.equal(r.status, 201)
    assert.equal(r.data.pedido.total, 40000)
    assert.equal(r.data.pedido.usuario, usuarioId)
  })

  await t.test('Consultar mis pedidos autenticado - 200', async () => {
    const r = await solicitar('GET', '/pedidos', undefined, tokenCliente)

    assert.equal(r.status, 200)
    assert.ok(Array.isArray(r.data.pedidos))
    assert.equal(r.data.pedidos.length, 2)
  })

  await t.test('Consultar mis pedidos sin token - 401', async () => {
    const r = await solicitar('GET', '/pedidos')

    assert.equal(r.status, 401)
  })

  // ELIMINACION Y MANEJO DE ERRORES

  await t.test('Eliminar producto como cliente - 403', async () => {
    const r = await solicitar(
      'DELETE', `/productos/${productoId}`,
      undefined, tokenCliente
    )

    assert.equal(r.status, 403)
  })

  await t.test('Eliminar producto como admin - 200', async () => {
    const r = await solicitar(
      'DELETE', `/productos/${productoId}`,
      undefined, tokenAdmin
    )

    assert.equal(r.status, 200)
    assert.equal(await Product.findById(productoId), null)
  })

  await t.test('Error interno controlado - 500', async () => {
    const findOriginal = Product.find

    try {
      Product.find = () => {
        throw new Error('Error interno simulado')
      }

      const r = await solicitar('GET', '/productos')

      assert.equal(r.status, 500)
      assert.equal(
        r.data.error.message,
        'Error interno del servidor'
      )
    } finally {
      Product.find = findOriginal
    }
  })
})
