import { requestJson } from "./api";

export async function obtenerMisPedidos(token, { signal } = {}) {
  const data = await requestJson("/pedidos", {
    token,
    signal,
    errorMessage: "No se pudieron cargar tus pedidos.",
  });

  return Array.isArray(data) ? data : data?.pedidos || [];
}

export async function crearPedido(items, token) {
  return requestJson("/pedidos", {
    method: "POST",
    body: { items },
    token,
    errorMessage: "No se pudo procesar el pedido.",
  });
}
