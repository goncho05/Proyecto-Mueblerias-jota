import { Product } from "../models/product.js";

function crearErrorNoEncontrado(mensaje = "Producto no encontrado") {
  const error = new Error(mensaje);
  error.status = 404;
  return error;
}

// GET /api/productos (Listar todos)
export async function obtenerProductos(req, res) {
  const productos = await Product.find().sort({ createdAt: -1 });
  res.json(productos);
}

// GET /api/productos/:id (Obtener uno por ID)
export async function obtenerProductoPorId(req, res, next) {
  const { id } = req.params;
  const producto = await Product.findById(id);

  if (!producto) {
    return next(crearErrorNoEncontrado());
  }

  res.json(producto);
}

// POST /api/productos (Crear producto)
export async function crearProducto(req, res) {
  const nuevoProducto = new Product(req.body);
  await nuevoProducto.save();
  res.status(201).json(nuevoProducto);
}

// PUT /api/productos/:id (Actualizar producto)
export async function actualizarProducto(req, res, next) {
  const { id } = req.params;
  const productoActualizado = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!productoActualizado) {
    return next(crearErrorNoEncontrado());
  }

  res.json(productoActualizado);
}

// DELETE /api/productos/:id (Eliminar producto)
export async function eliminarProducto(req, res, next) {
  const { id } = req.params;
  const productoEliminado = await Product.findByIdAndDelete(id);

  if (!productoEliminado) {
    return next(crearErrorNoEncontrado());
  }

  res.json({ mensaje: "Producto eliminado correctamente" });
}
