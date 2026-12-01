// Todos los fetch de compras: comprar y ver mis compras (los dos necesitan token).
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

async function pedir(ruta, { metodo = "GET", cuerpo } = {}) {
  const headers = { Authorization: `Bearer ${obtenerToken()}` };
  if (cuerpo) headers["Content-Type"] = "application/json";
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const datos = await respuesta.json().catch(() => null);
  return { ok: respuesta.ok, status: respuesta.status, datos };
}

// POST /compras -> 201, 400 (errores por campo o sin stock), 401 o 404
export function comprar(productoId, cantidad) {
  return pedir("/compras", { metodo: "POST", cuerpo: { producto_id: productoId, cantidad } });
}

// GET /compras -> 200 con las compras del usuario
export function misCompras() {
  return pedir("/compras");
}
