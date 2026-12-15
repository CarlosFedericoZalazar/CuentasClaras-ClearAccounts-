// Ajusta el puerto (ej. 3000) y la ruta según lo que tengas en tu server/app.js
const API_BASE_URL = "http://localhost:3000";

export async function obtenerResumenCuenta() {
    const token = localStorage.getItem('token');

    // Si no hay sesión iniciada, redirige al login
    if (!token) {
        window.location.href = '../../login.html';
        return;
    }

    const response = await fetch(`${API_BASE_URL}/api/auth/resumen`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    // Si el token expiró o es inválido
    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token');
        window.location.href = '../../login.html';
        return;
    }

    if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status}`);
    }

    return await response.json();
}

