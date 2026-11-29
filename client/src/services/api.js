export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export function extractErrorMessage(errorData, fallbackMessage) {
  return (
    errorData?.mensaje ||
    errorData?.error?.message ||
    (typeof errorData?.error === "string" ? errorData.error : null) ||
    fallbackMessage
  );
}

/**
 * Ejecuta una petición JSON contra la API y normaliza los errores HTTP.
 */
export async function requestJson(
  path,
  { method = "GET", body, token, signal, errorMessage } = {}
) {
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!respuesta.ok) {
    const errorData = await respuesta.json().catch(() => null);
    const error = new Error(
      extractErrorMessage(
        errorData,
        errorMessage || `Error en la solicitud (${respuesta.status}).`
      )
    );
    error.status = respuesta.status;
    throw error;
  }

  return respuesta.json();
}
