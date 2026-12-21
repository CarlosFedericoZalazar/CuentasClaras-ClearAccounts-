// const API_BASE_URL = "http://localhost:3000";
const API_BASE_URL = "https://cuentasclaras-clearaccounts-server.vercel.app";

export const loginUser = async (email, password) => {
  const respuestaServidor = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await respuestaServidor.json();

  if (!respuestaServidor.ok) {
    throw new Error(data.message || "Credenciales inválidas");
  }

  localStorage.setItem("token", data.token);
  return data;
};

export const registrarUsuario = async (usuario) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(usuario)
    });
    if (!response.ok) {
        throw new Error(`Error al registrar el usuario. ${response.message || 'Error desconocido'}`);

    }
    return await response.json();
  } catch (error) {
    console.error('Error al registrar el usuario:', error);
    throw error;
  }
};

export const solicitarRecuperacionApi = async (email) => {
  const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.mensaje || "No se pudo procesar la solicitud");
  }
  return data;
};


export const restablecerPasswordApi = async (token, passwordNueva) => {
  const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, passwordNueva }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.mensaje || "No se pudo restablecer la contraseña");
  }
  return data;
};
