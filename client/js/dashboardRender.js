const categorias = {
    gasto: ['Alimentos', 'Transporte', 'Servicios', 'Ocio', 'Otros'],
    ingreso: ['Sueldo', 'Transferencia', 'Venta', 'Otros']
};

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

    const porcentaje = totalIngresos > 0 
        ? Math.min((totalGastos / totalIngresos) * 100, 100) 
        : 0;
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
    // Aquí irá el .map() de los movimientos
}

export function abrirModalMovimiento(DOM, tipo) {
    DOM.form.reset();
    DOM.inputTipo.value = tipo;

    const esGasto = tipo === 'gasto';
    DOM.modalTitulo.textContent = esGasto ? 'Registrar gasto' : 'Ingresar dinero';
    DOM.btnGuardar.textContent = esGasto ? 'Registrar gasto' : 'Ingresar dinero';
    DOM.btnGuardar.className = esGasto ? 'btn btn-expense' : 'btn btn-income';

    DOM.selectCategoria.innerHTML = categorias[tipo]
        .map(cat => `<option value="${cat.toLowerCase()}">${cat}</option>`)
        .join('');

    DOM.modal.showModal();
}

export function cerrarModalMovimiento(DOM) {
    DOM.modal.close();
}
