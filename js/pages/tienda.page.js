// DOM y eventos de tienda.html: el cliente ve los productos y compra.
import { listarProductos } from "../services/productos.service.js";
import { comprar, misCompras } from "../services/compras.service.js";
import { obtenerPerfil } from "../services/auth.service.js";
import { haySesion, borrarToken } from "../sesion.js";
import { avisar } from "./formularios.js";

if (!haySesion()) {
  location.href = "index.html";
}

const SIN_FOTO = "img/sin-foto.svg";
const pesos = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const catalogo = document.querySelector("#catalogo");
const buscador = document.querySelector("#buscar");
let productos = [];

function sesionVencida() {
  borrarToken();
  location.href = "index.html?vencida=1";
}

function sinConexion() {
  avisar("No se pudo conectar con la API. ¿Está encendida?", "error");
}

document.querySelector("#cerrar-sesion").addEventListener("click", () => {
  borrarToken();
  location.href = "index.html";
});

// Quien esta comprando (el rol viene de la base de datos)
async function cargarPerfil() {
  try {
    const { ok, status, datos } = await obtenerPerfil();
    if (status === 401) return sesionVencida();
    if (!ok) return;
    document.querySelector("#usuario-actual").textContent = datos.email;
    document.querySelector("#enlace-admin").hidden = datos.rol !== "admin";
  } catch {
    sinConexion();
  }
}

function ponerFoto(img, enlace) {
  img.onerror = () => {
    img.onerror = null;
    img.src = SIN_FOTO;
  };
  img.src = enlace || SIN_FOTO;
}

function elemento(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// ---------- Catalogo (GET /productos) ----------

async function cargarProductos() {
  try {
    const { ok, datos } = await listarProductos();
    if (!ok) return avisar("No se pudieron cargar los productos", "error");
    productos = datos;
    pintar();
  } catch {
    sinConexion();
  }
}

function pintar() {
  const texto = buscador.value.trim().toLowerCase();
  const visibles = productos.filter((p) =>
    `${p.nombre} ${p.marca} ${p.tipo}`.toLowerCase().includes(texto)
  );
  catalogo.innerHTML = "";
  document.querySelector("#total").textContent = visibles.length;
  document.querySelector("#sin-productos").hidden = visibles.length > 0;

  for (const p of visibles) {
    const tarjeta = elemento("article", "tarjeta-producto");
    const foto = elemento("img", "foto foto-tarjeta");
    foto.alt = p.nombre;
    ponerFoto(foto, p.imagen);

    const info = elemento("div", "info-producto");
    info.append(
      elemento("p", "marca-producto", p.marca),
      elemento("h3", "", p.nombre),
      elemento("p", "tipo-producto", p.tipo),
      elemento("p", "precio", pesos.format(p.precio))
    );

    const agotado = p.stock <= 0;
    const stock = elemento("p", agotado ? "stock-texto agotado" : "stock-texto", agotado ? "Agotado" : `${p.stock} disponibles`);
    stock.id = `stock-${p.id}`;

    // Formulario de compra: cantidad + boton, con el error debajo
    const form = elemento("form", "form-compra");
    form.noValidate = true;
    form.dataset.id = p.id;
    const cantidad = elemento("input", "cantidad");
    cantidad.type = "number";
    cantidad.name = "cantidad";
    cantidad.value = 1;
    cantidad.min = 1;
    cantidad.setAttribute("aria-label", `Cantidad de ${p.nombre}`);
    const boton = elemento("button", "boton", agotado ? "Agotado" : "Comprar");
    boton.type = "submit";
    boton.disabled = agotado;
    const fila = elemento("div", "fila-compra");
    fila.append(cantidad, boton);
    const error = elemento("small", "error");
    error.dataset.error = "cantidad";
    form.append(fila, error);

    tarjeta.append(foto, info, stock, form);
    catalogo.append(tarjeta);
  }
}

buscador.addEventListener("input", pintar);

// ---------- Comprar (POST /compras) ----------

catalogo.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const form = evento.target;
  const id = Number(form.dataset.id);
  const input = form.cantidad;
  const error = form.querySelector("[data-error='cantidad']");
  error.textContent = "";
  input.classList.remove("invalido");

  try {
    const valor = input.value === "" ? "" : Number(input.value);
    const { status, datos } = await comprar(id, valor);
    if (status === 201) {
      avisar(`¡Compra lista! ${datos.cantidad} × ${datos.producto} por ${pesos.format(datos.total)}`);
      const producto = productos.find((p) => p.id === id);
      if (producto) producto.stock = datos.stock_restante;
      pintar();
    } else if (status === 400) {
      // Cada error debajo de su campo (aqui el unico campo es la cantidad)
      error.textContent = datos.errores.cantidad ?? datos.errores.producto_id;
      input.classList.add("invalido");
    } else if (status === 401) {
      sesionVencida();
    } else if (status === 404) {
      avisar("Ese producto ya no existe", "error");
      cargarProductos();
    } else {
      avisar("Algo salió mal, intenta de nuevo", "error");
    }
  } catch {
    sinConexion();
  }
});

// ---------- Mis compras (GET /compras) ----------

const ventanaCompras = document.querySelector("#compras");
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" });

document.querySelector("#ver-compras").addEventListener("click", async () => {
  try {
    const { ok, status, datos } = await misCompras();
    if (status === 401) return sesionVencida();
    if (!ok) return avisar("No se pudieron cargar tus compras", "error");

    const tbody = document.querySelector("#lista-compras");
    tbody.innerHTML = "";
    document.querySelector("#sin-compras").hidden = datos.length > 0;
    for (const c of datos) {
      const fila = document.createElement("tr");
      fila.append(
        elemento("td", "", fecha.format(new Date(c.fecha))),
        elemento("td", "", c.producto),
        elemento("td", "", c.cantidad),
        elemento("td", "", pesos.format(c.total))
      );
      tbody.append(fila);
    }
    ventanaCompras.showModal();
  } catch {
    sinConexion();
  }
});

cargarPerfil();
cargarProductos();
