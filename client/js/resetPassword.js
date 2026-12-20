import { restablecerPasswordApi } from "./services/api.js";
import { validationFormatPass } from "./utils/validaciones.js";

const form = document.getElementById("form-reset");
const inputNueva = document.getElementById("password-nueva");
const inputConfirmar = document.getElementById("password-confirmar");
const mensaje = document.getElementById("mensaje-reset");
const btnGuardar = document.getElementById("btn-guardar-password");

// 1. Leer el token desde la URL (?token=...)
const params = new URLSearchParams(window.location.search);
const token = params.get("token");

if (!token) {
  mensaje.textContent = "Enlace inválido: falta el token de recuperación.";
  mensaje.style.color = "red";
  mensaje.style.display = "block";
  btnGuardar.disabled = true;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const passwordNueva = inputNueva.value;
  const passwordConfirmar = inputConfirmar.value;

  if (passwordNueva !== passwordConfirmar) {
    mensaje.textContent = "Las contraseñas no coinciden.";
    mensaje.style.color = "red";
    mensaje.style.display = "block";
    return;
  }

  if (!validationFormatPass(passwordNueva)) {
    mensaje.textContent = "La contraseña no cumple con el formato requerido.";
    mensaje.style.color = "red";
    mensaje.style.display = "block";
    return;
  }

  btnGuardar.disabled = true;
  btnGuardar.textContent = "Guardando...";
  mensaje.style.display = "none";

  try {
    const data = await restablecerPasswordApi(token, passwordNueva);
    mensaje.textContent =
      data.mensaje || "Contraseña actualizada correctamente.";
    mensaje.style.color = "green";
    mensaje.style.display = "block";
    form.reset();

    // Redirige al login después de 2 segundos
    setTimeout(() => {
      window.location.href = "../index.html";
    }, 2000);
  } catch (error) {
    mensaje.textContent = error.message;
    mensaje.style.color = "red";
    mensaje.style.display = "block";
    btnGuardar.disabled = false;
    btnGuardar.textContent = "Guardar contraseña";
  }
});
