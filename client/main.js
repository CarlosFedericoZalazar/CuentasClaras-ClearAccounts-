// js/main.js
import { loginUser } from "./js/api.js";
import { validationFormatPass } from "./js/validaciones.js";

const DOM = {
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  form: document.getElementById("form-login"),
};

DOM.form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = DOM.email.value.trim();
  const password = DOM.password.value;

  const passValida = validationFormatPass(password);
  if (!passValida) {
    alert("La contraseña no cumple con el formato requerido.");
    return;
  }

  try {
    await loginUser(email, password);
    console.log("Login correcto, token guardado.");
    // Redirigir o llamar a la ruta protegida con middleware para obtener el usuario
  } catch (error) {
    alert(error.message || "No se pudo iniciar sesión.");
  }
});