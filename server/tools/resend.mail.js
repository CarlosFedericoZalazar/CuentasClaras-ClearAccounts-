import jwt from "jsonwebtoken";
import { Resend } from "resend";

const JWT_SECRET = "clave_secreta_de_prueba_123";

const resend = new Resend(process.env.RESEND_API_KEY);

export const generarToken = (nuevoUsuario) => {
  const token = jwt.sign(
    { userId: nuevoUsuario.userId },
    JWT_SECRET,
    { expiresIn: "5m" }
  );
  return token;
};

export const enviarEmailVerificacion = async (email, token) => {
  const baseUrl = process.env.BASE_URL || "http://localhost:3000";
  const urlVerificacion = `${baseUrl}/api/auth/verify?token=${token}`;
  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Confirma tu cuenta en Mi App",
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>¡Bienvenido!</h2>
          <p>Estás a un paso de activar tu cuenta. Haz clic en el siguiente botón para confirmar tu correo:</p>
          <a href="${urlVerificacion}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Verificar mi cuenta</a>
          <p>O copia y pega este enlace en tu navegador:</p>
          <p>${urlVerificacion}</p>
          <p><small>Este enlace expira en 15 minutos.</small></p>
        </div>
      `,
    });

    console.log(`✅ E-mail real enviado exitosamente a: ${email}`);
  } catch (error) {
    console.error(`❌ Error al enviar el e-mail a ${email}:`, error);
  }
};

export const enviarEmailRecuperacion = async (email, token) => {
  const frontendUrl = process.env.FRONTEND_URL || "http://127.0.0.1:5500";
  const urlRecuperacion = `${frontendUrl}/pages/reset-password.html?token=${token}`;


  try {
    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Restablecé tu contraseña en CuentasClaras",
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Recuperación de contraseña</h2>
          <p>Recibimos una solicitud para restablecer tu contraseña. Hacé clic en el siguiente botón:</p>
          <a href="${urlRecuperacion}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Restablecer contraseña</a>
          <p>O copiá y pegá este enlace en tu navegador:</p>
          <p>${urlRecuperacion}</p>
          <p><small>Este enlace expira en 1 hora. Si no fuiste vos, podés ignorar este correo.</small></p>
        </div>
      `,
    });

    console.log(`✅ E-mail de recuperación enviado a: ${email}`);
  } catch (error) {
    console.error(`❌ Error al enviar e-mail de recuperación a ${email}:`, error);
    throw error;
  }
};

export const verificarToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("Token verificado correctamente:", decoded);
    return decoded;
  } catch (error) {
    console.error("Error al verificar el token:", error);
    return null;
  }
};
