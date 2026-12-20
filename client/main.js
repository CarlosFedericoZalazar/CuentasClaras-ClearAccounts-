// js/main.js
import { loginUser } from "./js/services/api.js";
import { validationFormatPass } from "./js/utils/validaciones.js";
import { inicializarModalRecuperacion } from "./js/recuperarPassword.js";

const DOM = {
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  form: document.getElementById("form-login"),
  showPasswordCheckbox: document.getElementById("showPasswordCheckbox"),
};

// Inicializamos sel modal de recuperación
inicializarModalRecuperacion();

DOM.showPasswordCheckbox.addEventListener("change", () => {
    console.log("Checkbox changed:", DOM.showPasswordCheckbox.checked);
    if (DOM.showPasswordCheckbox.checked) {
      DOM.password.type = "text";
    } else {
      DOM.password.type = "password";
    }
  });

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
    window.location.href = "./pages/dashboard.html"; // Redirigir a la página protegida
    // Redirigir o llamar a la ruta protegida con middleware para obtener el usuario
  } catch (error) {
    alert(error.message || "No se pudo iniciar sesión.");
  }
});