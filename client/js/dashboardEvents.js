export function inicializarEventos(DOM) {
    DOM.btnRegistrarGasto.addEventListener('click', () => {
        console.log('Abrir modal para REGISTRAR GASTO');
        // Aquí abriremos el modal en modo GASTO
    });

    DOM.btnIngresarDinero.addEventListener('click', () => {
        console.log('Abrir modal para INGRESAR DINERO');
        // Aquí abriremos el modal en modo INGRESO
    });
}
