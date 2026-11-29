import { requestJson } from "./api";

export async function registrarUsuario({ nombre, email, password }) {
  return requestJson("/auth/registro", {
    method: "POST",
    body: { nombre, email, password },
    errorMessage: "No se pudo completar el registro.",
  });
}

export async function iniciarSesion({ email, password }) {
  return requestJson("/auth/login", {
    method: "POST",
    body: { email, password },
    errorMessage: "No se pudo iniciar sesión.",
  });
}

export async function obtenerPerfil(token, { signal } = {}) {
  const data = await requestJson("/auth/perfil", {
    token,
    signal,
    errorMessage: "No se pudo obtener el perfil del usuario.",
  });

  return data?.usuario || data;
}
