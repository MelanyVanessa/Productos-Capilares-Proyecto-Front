// Todos los fetch de productos: los 6 endpoints de la API.
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

// Hace la peticion y devuelve { ok, status, datos }.
// Si conToken es true, manda el token en el encabezado Authorization.
async function pedir(ruta, { metodo = "GET", cuerpo, conToken = false } = {}) {
  const headers = {};
  if (cuerpo) headers["Content-Type"] = "application/json";
  if (conToken) headers["Authorization"] = `Bearer ${obtenerToken()}`;

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  // 204 (borrado) no trae cuerpo
  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);
  return { ok: respuesta.ok, status: respuesta.status, datos };
}

// 1. GET /productos -> lista de productos
export function listarProductos() {
  return pedir("/productos");
}

// 2. GET /productos/:id -> un producto (404 si no existe)
export function obtenerProducto(id) {
  return pedir(`/productos/${id}`);
}

// 3. POST /productos -> crea (necesita token)
export function crearProducto(producto) {
  return pedir("/productos", { metodo: "POST", cuerpo: producto, conToken: true });
}

// 4. PUT /productos/:id -> reemplaza el producto completo (necesita token)
export function reemplazarProducto(id, producto) {
  return pedir(`/productos/${id}`, { metodo: "PUT", cuerpo: producto, conToken: true });
}

// 5. PATCH /productos/:id -> cambia solo algunos campos (necesita token)
export function actualizarProducto(id, cambios) {
  return pedir(`/productos/${id}`, { metodo: "PATCH", cuerpo: cambios, conToken: true });
}

// 6. DELETE /productos/:id -> borra (necesita token)
export function borrarProducto(id) {
  return pedir(`/productos/${id}`, { metodo: "DELETE", conToken: true });
}
