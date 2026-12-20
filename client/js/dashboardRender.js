import { obtenerCategorias } from "./services/dashboardApi.js";

export function renderizarDashboard(DOM, datos) {
  DOM.nameUserHeader.textContent = datos.usuario.nombre;
  const { totalIngresos, totalGastos, dineroRestante } = datos.resumen;

  if (datos.usuario.avatar) {
    DOM.avatarUserHeader.src = datos.usuario.avatar;
  }

  DOM.dineroRestante.textContent = `$${dineroRestante}`;
  DOM.totalGastado.textContent = `$${totalGastos}`;
  DOM.textoGastado.textContent = `$${totalGastos} gastados`;
  DOM.textoDisponible.textContent = `$${dineroRestante} disponibles`;

  const porcentaje =
    totalIngresos > 0 ? Math.min((totalGastos / totalIngresos) * 100, 100) : 0;
  DOM.barraProgreso.style.width = `${porcentaje}%`;

  renderizarMovimientos(DOM, datos.movimientos);
}

function renderizarMovimientos(DOM, movimientos) {
  if (!movimientos || movimientos.length === 0) {
    DOM.listaMovimientos.innerHTML = `
            <li class="movement-item" style="justify-content: center; color: #64748b;">
                Aún no tienes movimientos este mes. ¡Registra tu primer ingreso!
            </li>
        `;
    return;
  }

  DOM.listaMovimientos.innerHTML = movimientos
    .map((mov) => {
      const esIngreso = mov.tipo === "INGRESO";
      const signo = esIngreso ? "+" : "-";
      const claseMonto = esIngreso ? "amount-income" : "amount-expense";
      const clasePunto = esIngreso
        ? "status-dot is-income"
        : "status-dot is-expense";
      const nombreCategoria = mov.categoria?.nombre || "Sin categoría";

      return `
    <li class="movement-item">
        <div class="movement-info">
            <span class="${clasePunto}"></span>
            <div class="movement-details">
                <strong class="movement-title">${mov.descripcion}</strong>
                <small class="movement-category">${nombreCategoria} • ${mov.fecha}</small>
            </div>
        </div>
        <span class="${claseMonto}">${signo}$${Number(mov.monto)}</span>
    </li>
`;
    })
    .join("");
}

export async function abrirModalMovimiento(DOM, tipo) {
  DOM.form.reset();
  DOM.inputTipo.value = tipo;

  const esGasto = tipo === "gasto";
  DOM.modalTitulo.textContent = esGasto ? "Registrar gasto" : "Ingresar dinero";
  DOM.btnGuardar.textContent = esGasto ? "Registrar gasto" : "Ingresar dinero";
  DOM.btnGuardar.className = esGasto ? "btn btn-expense" : "btn btn-income";

  // Cargar categorías reales desde MySQL con el ID en el value
  DOM.selectCategoria.innerHTML = '<option value="">Cargando...</option>';
  try {
    const categorias = await obtenerCategorias(tipo);
    DOM.selectCategoria.innerHTML = categorias
      .map((cat) => `<option value="${cat.id}">${cat.nombre}</option>`)
      .join("");
  } catch (error) {
    console.error("Error al cargar categorías:", error);
    DOM.selectCategoria.innerHTML = '<option value="">Error al cargar</option>';
  }

  DOM.modal.showModal();
}

export function cerrarModalMovimiento(DOM) {
  DOM.modal.close();
}

// configuracion de usuario
export function abrirModalConfig(DOM) {
  DOM.formConfig.reset();
  // Mostrar el avatar actual que tiene el header
  DOM.previewAvatar.src = DOM.avatarUserHeader.src;
  DOM.modalConfig.showModal();
}

export function cerrarModalConfig(DOM) {
  DOM.modalConfig.close();
}
