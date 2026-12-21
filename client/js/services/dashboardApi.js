// const API_BASE_URL = "http://localhost:3000";
const API_BASE_URL = "https://cuentasclaras-clearaccounts-server.vercel.app";


export async function obtenerResumenCuenta() {
    const token = localStorage.getItem('token');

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

// Función para obtener categorías desde el backend
export async function obtenerCategorias(tipo) {
  const token = localStorage.getItem('token');
  const query = tipo ? `?tipo=${tipo.toUpperCase()}` : '';

  const response = await fetch(`${API_BASE_URL}/api/auth/categorias${query}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  if (!response.ok) throw new Error('Error al cargar categorías');
  return await response.json();
}

// Función para crear un nuevo movimiento (ingreso o gasto)
export async function crearMovimiento(tipo, datos) {
  const token = localStorage.getItem('token');
  const endpoint = tipo === 'ingreso' ? '/ingresos' : '/gastos';

  const response = await fetch(`${API_BASE_URL}/api/auth${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(datos)
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.mensaje || 'Error al registrar movimiento');
  }
  return data;
}

//actualizar perfil
export async function actualizarPerfil(formData) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${API_BASE_URL}/api/auth/perfil`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.mensaje || 'Error al actualizar el perfil');
  }
  return data;
}
