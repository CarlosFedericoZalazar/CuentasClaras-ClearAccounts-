import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  Usuario,
  Cuenta,
  CuentaUsuario,
} from "../db/sequelize/models/associations.js";
import { sequelize } from "../db/sequelize/connection.js";

const JWT_SECRET = process.env.JWT_SECRET;

export async function registrarUsuarioService({
  name,
  last_name,
  email,
  password,
}) {
  const existe = await Usuario.findOne({ where: { email } });
  if (existe) {
    throw new Error("El email ya está registrado");
  }

  const password_hash = await bcrypt.hash(password, 10);

  // Transacción: crea el usuario y su cuenta personal inicial al mismo tiempo
  const nuevoUsuario = await sequelize.transaction(async (t) => {
    const omitirVerificacion = process.env.SKIP_EMAIL_VERIFICATION === "true";

    const user = await Usuario.create(
      {
        nombre: name,
        apellido: last_name,
        email,
        password_hash,
        verificado: omitirVerificacion, // Queda true directo si está desactivado
      },
      { transaction: t },
    );

    const cuentaPersonal = await Cuenta.create(
      {
        nombre: "Personal",
        tipo: "personal",
        creado_por: user.id,
      },
      { transaction: t },
    );

    await CuentaUsuario.create(
      {
        cuenta_id: cuentaPersonal.id,
        usuario_id: user.id,
        rol: "admin",
      },
      { transaction: t },
    );

    return user;
  });

  return {
    userId: nuevoUsuario.id,
    message: "Usuario creado exitosamente en el backend",
  };
}

export const verificarUsuarioService = async (userId) => {
  const [filasActualizadas] = await Usuario.update(
    { verificado: true },
    { where: { id: userId } },
  );

  if (filasActualizadas === 0) {
    throw new Error("Usuario no encontrado para verificar");
  }

  return { id: userId, verificado: true };
};

export const loginUserService = async (email, password) => {
  const user = await Usuario.findOne({ where: { email } });

  if (!user) {
    return { data: null, error: { message: "Credenciales inválidas" } };
  }

  const passwordValida = await bcrypt.compare(password, user.password_hash);
  if (!passwordValida) {
    return { data: null, error: { message: "Credenciales inválidas" } };
  }

  if (!user.verificado) {
    return {
      data: null,
      error: { message: "Debes verificar tu correo antes de iniciar sesión" },
    };
  }

  const access_token = jwt.sign(
    { id: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" },
  );

  // Mismo formato que devolvía Supabase para no tocar el controller
  return {
    data: {
      session: { access_token },
      user: {
        id: user.id,
        email: user.email,
        user_metadata: {
          display_name: `${user.nombre} ${user.apellido}`,
        },
      },
    },
    error: null,
  };
};

export const getUserService = async (token) => {
  const decoded = jwt.verify(token, JWT_SECRET);

  const user = await Usuario.findByPk(decoded.id, {
    attributes: [
      "id",
      "nombre",
      "apellido",
      "email",
      "avatar_url",
      "verificado",
    ],
  });

  if (!user) {
    throw new Error("Usuario no encontrado");
  }

  return user;
};

