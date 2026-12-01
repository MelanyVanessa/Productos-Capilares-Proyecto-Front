// El localStorage solo se usa para guardar el token del usuario.
const CLAVE = "token";

export function guardarToken(token) {
  localStorage.setItem(CLAVE, token);
}

export function obtenerToken() {
  return localStorage.getItem(CLAVE);
}

export function borrarToken() {
  localStorage.removeItem(CLAVE);
}

export function haySesion() {
  return obtenerToken() !== null;
}

// Cada rol tiene su pagina: el administrador maneja el inventario y el cliente compra
export function paginaDelRol(rol) {
  return rol === "admin" ? "app.html" : "tienda.html";
}
