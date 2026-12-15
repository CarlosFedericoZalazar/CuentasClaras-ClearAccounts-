import { obtenerResumenCuenta } from '../js/services/dashboardApi.js';
import { inicializarEventos } from './dashboardEvents.js';

// 1. Objeto centralizado con todos los elementos del DOM
export const DOM = {
    dineroRestante: document.getElementById('dinero-restante'),
    totalGastado: document.getElementById('total-gastado'),
    textoGastado: document.getElementById('texto-gastado'),
    textoDisponible: document.getElementById('texto-disponible'),
    barraProgreso: document.getElementById('barra-progreso'),
    listaMovimientos: document.getElementById('lista-movimientos'),
    btnRegistrarGasto: document.getElementById('btn-registrar-gasto'),
    btnIngresarDinero: document.getElementById('btn-ingresar-dinero'),
    nameUserHeader: document.getElementById('user-name')
};

// 2. Función encargada de pintar los números y la lista en el HTML
export function renderizarDashboard(datos) {
    console.log('Datos del dashboard:', datos);
    DOM.nameUserHeader.textContent = datos.usuario.nombre;
    const { totalIngresos, totalGastos, dineroRestante, movimientos } = datos.resumen;

    // Pintar montos (si es nuevo, todo llega en 0)
    DOM.dineroRestante.textContent = `$${dineroRestante}`;
    DOM.totalGastado.textContent = `$${totalGastos}`;
    DOM.textoGastado.textContent = `$${totalGastos} gastados`;
    DOM.textoDisponible.textContent = `$${dineroRestante} disponibles`;

    // Calcular barra de progreso evitando dividir 0 / 0
    const porcentaje = totalIngresos > 0 
        ? Math.min((totalGastos / totalIngresos) * 100, 100) 
        : 0;
    DOM.barraProgreso.style.width = `${porcentaje}%`;

    // Pintar lista de movimientos o mensaje de estado vacío
    if (datos.movimientos.length === 0) {
        DOM.listaMovimientos.innerHTML = `
            <li class="movement-item" style="justify-content: center; color: #64748b;">
                Aún no tienes movimientos este mes. ¡Registra tu primer ingreso!
            </li>
        `;
        return;
    }

    // Si hay movimientos, los renderizamos (lo haremos en el siguiente paso)
}

// 3. Flujo de inicialización al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
    // Conectamos los eventos pasando el objeto DOM
    inicializarEventos(DOM);

    try {
        // Pedimos los datos reales al backend (o simulamos $0 mientras lo conectas)
        const datos = await obtenerResumenCuenta();
        renderizarDashboard(datos);
    } catch (error) {
        console.error('Error al cargar el dashboard:', error);
    }
});
