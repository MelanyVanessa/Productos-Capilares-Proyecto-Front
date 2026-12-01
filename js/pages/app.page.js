// DOM y eventos de app.html: el CRUD de productos.
import {
  listarProductos, obtenerProducto, crearProducto,
  reemplazarProducto, actualizarProducto, borrarProducto,
} from "../services/productos.service.js";
import { haySesion, borrarToken, paginaDelRol } from "../sesion.js";
import { obtenerPerfil } from "../services/auth.service.js";
import { mostrarErrores, limpiarErrores, avisar } from "./formularios.js";

// Sin token no se puede estar en esta pagina
if (!haySesion()) {
  location.href = "index.html";
}

// Esta pagina es solo para el administrador: el rol se pregunta a la API (se lee de la base de datos)
async function revisarRol() {
  try {
    const { ok, status, datos } = await obtenerPerfil();
    if (status === 401) return sesionVencida();
    if (ok && datos.rol !== "admin") return (location.href = paginaDelRol(datos.rol));
    if (ok) document.querySelector("#usuario-actual").textContent = `${datos.email} · Administrador`;
  } catch {
    sinConexion();
  }
}

const CATEGORIAS = { 1: "Limpieza", 2: "Acondicionado", 3: "Mascarillas", 4: "Tratamientos", 5: "Peinado" };
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

const form = document.querySelector("#form-producto");
const tituloForm = document.querySelector("#titulo-form");
const botonGuardar = document.querySelector("#boton-guardar");
const botonCancelar = document.querySelector("#boton-cancelar");
const tbody = document.querySelector("#lista-productos");
const detalle = document.querySelector("#detalle");

let editandoId = null; // null = creando; un numero = editando ese producto

// ---------- Fotos ----------

const SIN_FOTO = "img/sin-foto.svg";
const vistaFoto = document.querySelector("#vista-foto");

// Pone la foto en un <img>; si no hay enlace o no carga, muestra "Sin foto"
function ponerFoto(img, enlace) {
  img.onerror = () => {
    img.onerror = null;
    img.src = SIN_FOTO;
  };
  img.src = enlace || SIN_FOTO;
}

// Vista previa mientras se escribe el enlace en el formulario
form.imagen.addEventListener("input", () => ponerFoto(vistaFoto, form.imagen.value.trim()));

// ---------- Sesion ----------

document.querySelector("#cerrar-sesion").addEventListener("click", () => {
  borrarToken();
  location.href = "index.html";
});

// Si la API responde 401 el token vencio o no sirve: se borra y se vuelve al login
function sesionVencida() {
  borrarToken();
  location.href = "index.html?vencida=1";
}

function sinConexion() {
  avisar("No se pudo conectar con la API. ¿Está encendida?", "error");
}

// ---------- Leer (GET) ----------

async function cargarProductos() {
  try {
    const { ok, datos } = await listarProductos();
    if (!ok) return avisar("No se pudieron cargar los productos", "error");
    pintarProductos(datos);
  } catch {
    sinConexion();
  }
}

// Crea una celda con texto (textContent evita meter HTML por accidente)
function celda(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

function botonAccion(texto, accion, id, clase = "") {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = texto;
  boton.className = `boton-mini ${clase}`;
  boton.dataset.accion = accion;
  boton.dataset.id = id;
  return boton;
}

function pintarProductos(productos) {
  tbody.innerHTML = "";
  document.querySelector("#total").textContent = productos.length;
  document.querySelector("#sin-productos").hidden = productos.length > 0;

  for (const p of productos) {
    const fila = document.createElement("tr");
    const tdFoto = document.createElement("td");
    const foto = document.createElement("img");
    foto.className = "foto foto-mini";
    foto.alt = p.nombre;
    ponerFoto(foto, p.imagen);
    tdFoto.append(foto);
    fila.append(
      tdFoto,
      celda(p.nombre),
      celda(p.tipo),
      celda(p.marca),
      celda(CATEGORIAS[p.categoria_id] ?? "—"),
      celda(pesos.format(p.precio))
    );

    // Stock: se cambia directo en la tabla con PATCH
    const tdStock = document.createElement("td");
    const caja = document.createElement("div");
    caja.className = "stock";
    const inputStock = document.createElement("input");
    inputStock.type = "number";
    inputStock.value = p.stock;
    inputStock.id = `stock-${p.id}`;
    inputStock.setAttribute("aria-label", `Stock de ${p.nombre}`);
    caja.append(inputStock, botonAccion("✓", "stock", p.id));
    const errorStock = document.createElement("small");
    errorStock.className = "error";
    errorStock.id = `error-stock-${p.id}`;
    tdStock.append(caja, errorStock);
    fila.append(tdStock);

    const tdAcciones = document.createElement("td");
    tdAcciones.className = "acciones";
    tdAcciones.append(
      botonAccion("Ver", "ver", p.id),
      botonAccion("Editar", "editar", p.id),
      botonAccion("Borrar", "borrar", p.id, "peligro")
    );
    fila.append(tdAcciones);
    tbody.append(fila);
  }
}

// ---------- Crear (POST) y editar (PUT) ----------

function leerFormulario() {
  const numero = (valor) => (valor === "" ? "" : Number(valor));
  const datos = {
    nombre: form.nombre.value.trim(),
    tipo: form.tipo.value.trim(),
    marca: form.marca.value.trim(),
    precio: numero(form.precio.value),
    categoria_id: form.categoria_id.value === "" ? null : Number(form.categoria_id.value),
    imagen: form.imagen.value.trim() || null,
  };
  if (form.stock.value !== "") datos.stock = Number(form.stock.value);
  return datos;
}

function modoCrear() {
  editandoId = null;
  form.reset();
  limpiarErrores(form);
  ponerFoto(vistaFoto, "");
  tituloForm.textContent = "Agregar producto";
  botonGuardar.textContent = "Agregar";
  botonCancelar.hidden = true;
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(form);
  const datos = leerFormulario();

  try {
    const { status, datos: respuesta } = editandoId
      ? await reemplazarProducto(editandoId, datos)
      : await crearProducto(datos);

    if (status === 201 || status === 200) {
      avisar(status === 201 ? "Producto agregado" : "Producto actualizado");
      modoCrear();
      cargarProductos();
    } else if (status === 400) {
      mostrarErrores(form, respuesta.errores); // cada error debajo de su campo
    } else if (status === 401) {
      sesionVencida();
    } else if (status === 403) {
      avisar("Solo el administrador puede hacer esto", "error");
    } else if (status === 404) {
      avisar("Ese producto ya no existe", "error");
      modoCrear();
      cargarProductos();
    } else {
      avisar("Algo salió mal, intenta de nuevo", "error");
    }
  } catch {
    sinConexion();
  }
});

botonCancelar.addEventListener("click", modoCrear);

// ---------- Botones de la tabla: ver, editar, stock (PATCH) y borrar (DELETE) ----------

tbody.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const id = Number(boton.dataset.id);
  const acciones = { ver: verProducto, editar: editarProducto, stock: cambiarStock, borrar: eliminarProducto };
  acciones[boton.dataset.accion](id);
});

// Trae el producto con GET por id; si ya no existe avisa y recarga la lista
async function traerProducto(id) {
  try {
    const { status, datos } = await obtenerProducto(id);
    if (status === 200) return datos;
    if (status === 404) {
      avisar("Ese producto ya no existe", "error");
      cargarProductos();
    }
  } catch {
    sinConexion();
  }
  return null;
}

async function verProducto(id) {
  const p = await traerProducto(id);
  if (!p) return;
  const fotoDetalle = document.querySelector("#detalle-foto");
  ponerFoto(fotoDetalle, p.imagen);
  fotoDetalle.alt = p.nombre;
  document.querySelector("#detalle-nombre").textContent = p.nombre;
  document.querySelector("#detalle-tipo").textContent = p.tipo;
  document.querySelector("#detalle-marca").textContent = p.marca;
  document.querySelector("#detalle-categoria").textContent = CATEGORIAS[p.categoria_id] ?? "Sin categoría";
  document.querySelector("#detalle-precio").textContent = pesos.format(p.precio);
  document.querySelector("#detalle-stock").textContent = `${p.stock} unidades`;
  document.querySelector("#detalle-id").textContent = p.id;
  detalle.showModal();
}

async function editarProducto(id) {
  const p = await traerProducto(id);
  if (!p) return;
  limpiarErrores(form);
  editandoId = id;
  form.nombre.value = p.nombre;
  form.tipo.value = p.tipo;
  form.marca.value = p.marca;
  form.precio.value = p.precio;
  form.stock.value = p.stock;
  form.categoria_id.value = p.categoria_id ?? "";
  form.imagen.value = p.imagen ?? "";
  ponerFoto(vistaFoto, p.imagen);
  tituloForm.textContent = `Editar: ${p.nombre}`;
  botonGuardar.textContent = "Guardar cambios";
  botonCancelar.hidden = false;
  form.scrollIntoView({ behavior: "smooth" });
}

async function cambiarStock(id) {
  const input = document.querySelector(`#stock-${id}`);
  const error = document.querySelector(`#error-stock-${id}`);
  error.textContent = "";
  input.classList.remove("invalido");

  try {
    const { status, datos } = await actualizarProducto(id, { stock: input.value === "" ? "" : Number(input.value) });
    if (status === 200) {
      avisar(`Stock actualizado: ${datos.stock} unidades`);
    } else if (status === 400) {
      error.textContent = datos.errores.stock ?? datos.errores.general;
      input.classList.add("invalido");
    } else if (status === 401) {
      sesionVencida();
    } else if (status === 403) {
      avisar("Solo el administrador puede hacer esto", "error");
    } else if (status === 404) {
      avisar("Ese producto ya no existe", "error");
      cargarProductos();
    }
  } catch {
    sinConexion();
  }
}

async function eliminarProducto(id) {
  if (!confirm("¿Seguro que quieres borrar este producto?")) return;
  try {
    const { status } = await borrarProducto(id);
    if (status === 204) {
      avisar("Producto borrado");
      if (editandoId === id) modoCrear();
      cargarProductos();
    } else if (status === 401) {
      sesionVencida();
    } else if (status === 403) {
      avisar("Solo el administrador puede hacer esto", "error");
    } else if (status === 404) {
      avisar("Ese producto ya no existe", "error");
      cargarProductos();
    }
  } catch {
    sinConexion();
  }
}

document.querySelector("#recargar").addEventListener("click", cargarProductos);

revisarRol();
cargarProductos();
