import { obtenerResumenCuenta } from './services/dashboardApi.js';
import { inicializarEventos } from './dashboardEvents.js';
import { renderizarDashboard } from './dashboardRender.js';

export const DOM = {
    dineroRestante: document.getElementById('dinero-restante'),
    totalGastado: document.getElementById('total-gastado'),
    textoGastado: document.getElementById('texto-gastado'),
    textoDisponible: document.getElementById('texto-disponible'),
    barraProgreso: document.getElementById('barra-progreso'),
    listaMovimientos: document.getElementById('lista-movimientos'),
    btnRegistrarGasto: document.getElementById('btn-registrar-gasto'),
    btnIngresarDinero: document.getElementById('btn-ingresar-dinero'),
    nameUserHeader: document.getElementById('user-name'),
    avatarUserHeader: document.getElementById('user-avatar'),

    // Modal
    modal: document.getElementById('modal-movimiento'),
    form: document.getElementById('form-movimiento'),
    modalTitulo: document.getElementById('modal-titulo'),
    inputTipo: document.getElementById('movimiento-tipo'),
    selectCategoria: document.getElementById('movimiento-categoria'),
    btnGuardar: document.getElementById('btn-guardar-movimiento'),
    btnCerrarModal: document.getElementById('btn-cerrar-modal'),
    btnCancelarModal: document.getElementById('btn-cancelar-modal'),

        // Modal Configuración
    btnConfiguracion: document.getElementById('btn-configuracion'),
    modalConfig: document.getElementById('modal-configuracion'),
    formConfig: document.getElementById('form-configuracion'),
    btnCerrarConfig: document.getElementById('btn-cerrar-config'),
    btnCancelarConfig: document.getElementById('btn-cancelar-config'),
    inputAvatar: document.getElementById('config-avatar'),
    previewAvatar: document.getElementById('preview-avatar'),
    inputPassActual: document.getElementById('config-password-actual'),
    inputPassNueva: document.getElementById('config-password-nueva')
};

document.addEventListener('DOMContentLoaded', async () => {
    inicializarEventos(DOM);

    try {
        const datos = await obtenerResumenCuenta();
        renderizarDashboard(DOM, datos);
    } catch (error) {
        console.error('Error al cargar el dashboard:', error);
    }
});
