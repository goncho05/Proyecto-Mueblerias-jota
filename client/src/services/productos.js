import { API_BASE_URL, requestJson } from "./api";

function getStoredToken(explicitToken) {
  if (explicitToken) {
    return explicitToken;
  }

  try {
    return localStorage.getItem("authToken") || undefined;
  } catch {
    return undefined;
  }
}

export async function obtenerProductos({ signal } = {}) {
  const json = await requestJson("/productos", {
    signal,
    errorMessage: "No se pudo cargar el catálogo.",
  });

  return Array.isArray(json) ? json : json.data || [];
}

export async function obtenerProducto(id, { signal } = {}) {
  try {
    const json = await requestJson(`/productos/${encodeURIComponent(id)}`, {
      signal,
    });
    return json.data !== undefined ? json.data : json;
  } catch (error) {
    if (error.status === 404) {
      throw new Error("No se encontró el producto solicitado.");
    }
    throw error;
  }
}

export async function crearProducto(datos, token) {
  const json = await requestJson("/productos", {
    method: "POST",
    body: datos,
    token: getStoredToken(token),
    errorMessage: "Error al crear el producto.",
  });

  return json.data !== undefined ? json.data : json;
}

export async function actualizarProducto(id, datos, token) {
  const json = await requestJson(`/productos/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: datos,
    token: getStoredToken(token),
    errorMessage: "Error al actualizar el producto.",
  });

  return json.data !== undefined ? json.data : json;
}

export async function eliminarProducto(id, token) {
  return requestJson(`/productos/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token: getStoredToken(token),
    errorMessage: "Error al eliminar el producto.",
  });
}

export function obtenerUrlImagen(imagen) {
  if (!imagen) {
    return "";
  }

  if (
    imagen.startsWith("http://") ||
    imagen.startsWith("https://") ||
    imagen.startsWith("data:")
  ) {
    return imagen;
  }

  const nombreArchivo = imagen.split(/[\\/]/).pop();
  const apiUrl = new URL(API_BASE_URL, window.location.origin);

  return new URL(
    `/assets/productos/${encodeURIComponent(nombreArchivo)}`,
    apiUrl.origin
  ).toString();
}
