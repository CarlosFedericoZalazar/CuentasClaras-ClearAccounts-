import {
  abrirModalMovimiento,
  cerrarModalMovimiento,
  abrirModalConfig,
  cerrarModalConfig,
  renderizarDashboard
} from "./dashboardRender.js";

import { mostrarError, mostrarExito } from "./utils/notificaciones.js";

import {
  crearMovimiento,
  obtenerResumenCuenta,
  actualizarPerfil
} from "./services/dashboardApi.js";

export function inicializarEventos(DOM) {
  // Abrir modal
  DOM.btnRegistrarGasto.addEventListener("click", () =>
    abrirModalMovimiento(DOM, "gasto"),
  );
  DOM.btnIngresarDinero.addEventListener("click", () =>
    abrirModalMovimiento(DOM, "ingreso"),
  );

  // Cerrar modal
  DOM.btnCerrarModal.addEventListener("click", () =>
    cerrarModalMovimiento(DOM),
  );
  DOM.btnCancelarModal.addEventListener("click", () =>
    cerrarModalMovimiento(DOM),
  );

  DOM.modal.addEventListener("click", (e) => {
    if (e.target === DOM.modal) cerrarModalMovimiento(DOM);
  });

  // Submit del formulario (único)
  DOM.form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const tipo = DOM.inputTipo.value; // 'gasto' o 'ingreso'
    const nuevoMovimiento = {
      monto: parseFloat(DOM.form.monto.value),
      descripcion: DOM.form.descripcion.value.trim(),
      categoria_id: Number(DOM.form.categoria.value),
    };

    try {
      await crearMovimiento(tipo, nuevoMovimiento);
      cerrarModalMovimiento(DOM);

      // Refrescar dashboard con los nuevos totales y movimientos
      const datosActualizados = await obtenerResumenCuenta();
      renderizarDashboard(DOM, datosActualizados);
      mostrarExito("Movimiento registrado con éxito.");
    } catch (error) {
      mostrarError("Error al guardar movimiento:", error);
      alert(error.message);
    }
  });

  // Eventos de los dropdowns
  const btnSelectorCuenta = document.getElementById("btn-selector-cuenta");
  const menuCuentas = document.getElementById("menu-cuentas");

  const btnMenuUsuario = document.getElementById("btn-menu-usuario");
  const menuUsuario = document.getElementById("menu-usuario");

  btnSelectorCuenta.addEventListener("click", (e) => {
    e.stopPropagation();
    menuUsuario.classList.remove("show");
    menuCuentas.classList.toggle("show");
  });

  btnMenuUsuario.addEventListener("click", (e) => {
    e.stopPropagation();
    menuCuentas.classList.remove("show");
    menuUsuario.classList.toggle("show");
  });

  document.addEventListener("click", (e) => {
    if (!menuCuentas.contains(e.target)) {
      menuCuentas.classList.remove("show");
    }
    if (!menuUsuario.contains(e.target)) {
      menuUsuario.classList.remove("show");
    }
  });

  // Cerrar sesión
  document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "../index.html";
  });
    // Abrir modal de configuración desde el dropdown
  DOM.btnConfiguracion.addEventListener("click", () => {
    menuUsuario.classList.remove("show");
    abrirModalConfig(DOM);
  });

  // Cerrar modal de configuración
  DOM.btnCerrarConfig.addEventListener("click", () => cerrarModalConfig(DOM));
  DOM.btnCancelarConfig.addEventListener("click", () => cerrarModalConfig(DOM));
  DOM.modalConfig.addEventListener("click", (e) => {
    if (e.target === DOM.modalConfig) cerrarModalConfig(DOM);
  });

  // Vista previa instantánea del avatar al elegir archivo
  DOM.inputAvatar.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      DOM.previewAvatar.src = URL.createObjectURL(file);
    }
  });

  // Submit de configuración
  DOM.formConfig.addEventListener("submit", async (e) => {
    e.preventDefault();

    const archivoAvatar = DOM.inputAvatar.files[0];
    const passwordActual = DOM.inputPassActual.value.trim();
    const passwordNueva = DOM.inputPassNueva.value.trim();

    // Validación básica si intenta cambiar la contraseña
    if ((passwordActual && !passwordNueva) || (!passwordActual && passwordNueva)) {
      alert("Para cambiar la contraseña debes completar la contraseña actual y la nueva.");
      return;
    }

    if (!archivoAvatar && !passwordNueva) {
      alert("No realizaste ningún cambio.");
      return;
    }

    // Usamos FormData porque puede incluir un archivo de imagen
    const formData = new FormData();
    if (archivoAvatar) formData.append("avatar", archivoAvatar);
    if (passwordActual && passwordNueva) {
      formData.append("passwordActual", passwordActual);
      formData.append("passwordNueva", passwordNueva);
    }

    try {
      const respuesta = await actualizarPerfil(formData);

      // Si se actualizó el avatar, lo reflejamos al instante en el header
      if (respuesta.usuario?.avatar_url) {
        DOM.avatarUserHeader.src = respuesta.usuario.avatar_url;
      }

      mostrarExito(respuesta.mensaje || 'Perfil actualizado correctamente');
      cerrarModalConfig(DOM);
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      mostrarError(error.message);
    }
  });

}
