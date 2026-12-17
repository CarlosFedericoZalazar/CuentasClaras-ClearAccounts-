import {
  abrirModalMovimiento,
  cerrarModalMovimiento,
} from "./dashboardRender.js";

export function inicializarEventos(DOM) {
  // Abrir modal
  DOM.btnRegistrarGasto.addEventListener("click", () =>
    abrirModalMovimiento(DOM, "gasto"),
  );
  DOM.btnIngresarDinero.addEventListener("click", () =>
    abrirModalMovimiento(DOM, "ingreso"),
  );

  // Cerrar modal (usando tus referencias o botones de cierre)
  DOM.btnCerrarModal.addEventListener("click", () =>
    cerrarModalMovimiento(DOM),
  );
  DOM.btnCancelarModal.addEventListener("click", () =>
    cerrarModalMovimiento(DOM),
  );

  DOM.modal.addEventListener("click", (e) => {
    if (e.target === DOM.modal) cerrarModalMovimiento(DOM);
  });

  // Submit del formulario
  DOM.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nuevoMovimiento = {
      tipo: DOM.inputTipo.value,
      monto: parseFloat(DOM.form.monto.value),
      descripcion: DOM.form.descripcion.value.trim(),
      categoria: DOM.form.categoria.value,
    };

    console.log("Listo para enviar al backend:", nuevoMovimiento);
    // await crearMovimiento(nuevoMovimiento);
    cerrarModalMovimiento(DOM);
  });

  //  eventos del dropdown
  // Dentro de inicializarEventos(DOM) en dashboardEvents.js

  const btnSelectorCuenta = document.getElementById("btn-selector-cuenta");
  const menuCuentas = document.getElementById("menu-cuentas");

  const btnMenuUsuario = document.getElementById("btn-menu-usuario");
  const menuUsuario = document.getElementById("menu-usuario");

  // 1. Abrir/cerrar menú de cuentas
  btnSelectorCuenta.addEventListener("click", (e) => {
    e.stopPropagation(); // Evita que el clic llegue al document y lo cierre al instante
    menuUsuario.classList.remove("show"); // Cierra el otro menú si estaba abierto
    menuCuentas.classList.toggle("show");
  });

  // 2. Abrir/cerrar menú de usuario
  btnMenuUsuario.addEventListener("click", (e) => {
    e.stopPropagation();
    menuCuentas.classList.remove("show");
    menuUsuario.classList.toggle("show");
  });

  // 3. Cerrar ambos menús si se hace clic fuera de ellos
  document.addEventListener("click", (e) => {
    if (!menuCuentas.contains(e.target)) {
      menuCuentas.classList.remove("show");
    }
    if (!menuUsuario.contains(e.target)) {
      menuUsuario.classList.remove("show");
    }
  });

  // 4. Acción de cerrar sesión
  document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
    localStorage.removeItem("token"); // O como guardes el JWT
    window.location.href = "../index.html";
  });
}
