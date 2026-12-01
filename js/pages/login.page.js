// DOM y eventos de index.html: iniciar sesion y registrarse.
import { registrar, iniciarSesion, obtenerPerfil } from "../services/auth.service.js";
import { guardarToken, borrarToken, haySesion, paginaDelRol } from "../sesion.js";
import { mostrarErrores, limpiarErrores, avisar } from "./formularios.js";

// Si ya hay sesion, se manda a la pagina de su rol (el rol se pregunta a la API)
if (haySesion()) {
  obtenerPerfil()
    .then(({ ok, datos }) => (ok ? (location.href = paginaDelRol(datos.rol)) : borrarToken()))
    .catch(() => {});
}

const formLogin = document.querySelector("#form-login");
const formRegistro = document.querySelector("#form-registro");
const pestanas = document.querySelectorAll(".pestana");

// Si la sesion vencio, app.html nos manda aqui con ?vencida=1
if (new URLSearchParams(location.search).has("vencida")) {
  avisar("Tu sesión terminó. Vuelve a iniciar sesión.", "error");
}

// Cambiar entre "Iniciar sesion" y "Crear cuenta"
function mostrarPestana(nombre) {
  pestanas.forEach((p) => p.classList.toggle("activa", p.dataset.pestana === nombre));
  formLogin.hidden = nombre !== "login";
  formRegistro.hidden = nombre !== "registro";
}
pestanas.forEach((p) => p.addEventListener("click", () => mostrarPestana(p.dataset.pestana)));

// Iniciar sesion
formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formLogin);
  const email = formLogin.email.value.trim();
  const password = formLogin.password.value;

  try {
    const { status, datos } = await iniciarSesion(email, password);
    if (status === 200) {
      guardarToken(datos.token);
      location.href = paginaDelRol(datos.rol); // admin -> app.html, cliente -> tienda.html
    } else if (status === 400) {
      mostrarErrores(formLogin, datos.errores);
    } else if (status === 401) {
      mostrarErrores(formLogin, { general: datos.error });
    } else {
      mostrarErrores(formLogin, { general: "Algo salió mal, intenta de nuevo" });
    }
  } catch {
    mostrarErrores(formLogin, { general: "No se pudo conectar con la API. ¿Está encendida?" });
  }
});

// Registrarse
formRegistro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formRegistro);
  const email = formRegistro.email.value.trim();
  const password = formRegistro.password.value;

  try {
    const { status, datos } = await registrar(email, password);
    if (status === 201) {
      formRegistro.reset();
      mostrarPestana("login");
      formLogin.email.value = email;
      avisar("Cuenta creada. Ahora inicia sesión.");
    } else if (status === 400) {
      mostrarErrores(formRegistro, datos.errores);
    } else {
      mostrarErrores(formRegistro, { general: "Algo salió mal, intenta de nuevo" });
    }
  } catch {
    mostrarErrores(formRegistro, { general: "No se pudo conectar con la API. ¿Está encendida?" });
  }
});
