export async function obtenerResumenCuenta() {
    // Simulamos la respuesta inicial de un usuario recién creado:
    return {
        totalIngresos: 0,
        totalGastos: 0,
        dineroRestante: 0,
        movimientos: []
    };

    /* Cuando conectes tu backend real:
    const token = localStorage.getItem('token');
    const res = await fetch('http://localhost:3000/api/cuentas/personal/resumen', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return await res.json();
    */
}
