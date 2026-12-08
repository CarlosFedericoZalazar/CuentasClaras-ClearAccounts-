// js/api.js
const API_BASE_URL = "http://localhost:3000";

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