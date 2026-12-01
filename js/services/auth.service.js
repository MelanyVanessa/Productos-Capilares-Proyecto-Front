// Todos los fetch de usuarios: registro e inicio de sesion.
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

// Hace la peticion y devuelve { ok, status, datos } para que la pagina decida que mostrar
async function enviar(ruta, cuerpo) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
  const datos = await respuesta.json().catch(() => null);
  return { ok: respuesta.ok, status: respuesta.status, datos };
}

// POST /registro -> 201 o 400 con { errores: { email, password } }
export function registrar(email, password) {
  return enviar("/registro", { email, password });
}

// POST /login -> 200 con { token }, 400 con errores por campo o 401
export function iniciarSesion(email, password) {
  return enviar("/login", { email, password });
}

// GET /perfil -> 200 con { id, email, rol } o 401 si el token no sirve
export async function obtenerPerfil() {
  const respuesta = await fetch(`${API_URL}/perfil`, {
    headers: { Authorization: `Bearer ${obtenerToken()}` },
  });
  const datos = await respuesta.json().catch(() => null);
  return { ok: respuesta.ok, status: respuesta.status, datos };
}
