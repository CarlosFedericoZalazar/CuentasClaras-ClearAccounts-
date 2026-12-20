// js/components/recuperarPassword.js
import { solicitarRecuperacionApi } from "../js/services/api.js";

export function inicializarModalRecuperacion() {
  const btnOlvide = document.getElementById("btn-olvide-password");
  const modal = document.getElementById("modal-recuperar");
  const btnCerrar = document.getElementById("btn-cerrar-recuperar");
  const btnCancelar = document.getElementById("btn-cancelar-recuperar");
  const form = document.getElementById("form-recuperar");
  const inputEmail = document.getElementById("input-email-recuperar");
  const mensaje = document.getElementById("mensaje-recuperar");
  const btnEnviar = document.getElementById("btn-enviar-recuperar");

  if (!btnOlvide || !modal) return;

  const cerrarModal = () => modal.close();

  btnOlvide.addEventListener("click", (e) => {
    e.preventDefault();
    form.reset();
    mensaje.style.display = "none";
    modal.showModal();
  });

  btnCerrar?.addEventListener("click", cerrarModal);
  btnCancelar?.addEventListener("click", cerrarModal);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = inputEmail.value.trim();

    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando...";
    mensaje.style.display = "none";

    try {
      const data = await solicitarRecuperacionApi(email);
      mensaje.textContent = data.mensaje;
      mensaje.style.color = "green";
      mensaje.style.display = "block";
      form.reset();
    } catch (error) {
      mensaje.textContent = error.message;
      mensaje.style.color = "red";
      mensaje.style.display = "block";
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = "Enviar enlace";
    }
  });
}
