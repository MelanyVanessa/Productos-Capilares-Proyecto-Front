// Funciones de DOM que usan los dos formularios: mostrar y limpiar errores.

// Cada campo tiene debajo un <small class="error" data-error="nombreDelCampo">.
// errores llega de la API, por ejemplo { nombre: "El nombre es obligatorio" }
export function mostrarErrores(formulario, errores) {
  for (const [campo, mensaje] of Object.entries(errores)) {
    const lugar = formulario.querySelector(`[data-error="${campo}"]`) ?? formulario.querySelector('[data-error="general"]');
    if (lugar) lugar.textContent = mensaje;
    const input = formulario.querySelector(`[name="${campo}"]`);
    if (input) input.classList.add("invalido");
  }
}

export function limpiarErrores(formulario) {
  formulario.querySelectorAll("[data-error]").forEach((el) => (el.textContent = ""));
  formulario.querySelectorAll(".invalido").forEach((el) => el.classList.remove("invalido"));
}

// Mensaje de aviso arriba de la pagina (exito o error)
export function avisar(texto, tipo = "exito") {
  const aviso = document.querySelector("#aviso");
  aviso.textContent = texto;
  aviso.className = `aviso ${tipo}`;
  aviso.hidden = false;
  clearTimeout(avisar.temporizador);
  avisar.temporizador = setTimeout(() => (aviso.hidden = true), 4000);
}
