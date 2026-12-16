import { abrirModalMovimiento, cerrarModalMovimiento } from './dashboardRender.js';

export function inicializarEventos(DOM) {
    // Abrir modal
    DOM.btnRegistrarGasto.addEventListener('click', () => abrirModalMovimiento(DOM, 'gasto'));
    DOM.btnIngresarDinero.addEventListener('click', () => abrirModalMovimiento(DOM, 'ingreso'));

    // Cerrar modal (usando tus referencias o botones de cierre)
    DOM.btnCerrarModal.addEventListener('click', () => cerrarModalMovimiento(DOM));
    DOM.btnCancelarModal.addEventListener('click', () => cerrarModalMovimiento(DOM));

    DOM.modal.addEventListener('click', (e) => {
        if (e.target === DOM.modal) cerrarModalMovimiento(DOM);
    });

    // Submit del formulario
    DOM.form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nuevoMovimiento = {
            tipo: DOM.inputTipo.value,
            monto: parseFloat(DOM.form.monto.value),
            descripcion: DOM.form.descripcion.value.trim(),
            categoria: DOM.form.categoria.value
        };

        console.log('Listo para enviar al backend:', nuevoMovimiento);
        // await crearMovimiento(nuevoMovimiento);
        cerrarModalMovimiento(DOM);
    });
}
