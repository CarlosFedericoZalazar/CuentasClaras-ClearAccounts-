import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import {
  Usuario,
  Cuenta,
  CuentaUsuario,
  Categoria,
  Movimiento
} from "../db/sequelize/models/associations.js";
import { sequelize } from "../db/sequelize/connection.js";

import { Op, fn, col } from 'sequelize';
import { uploadToCloudinary } from './cloudinary.service.js';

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

// obtener el resumen de la cuenta personal del usuario
export const getDashboardPersonalData = async (usuarioId) => {
    // 1. Buscar la cuenta personal
    const cuentaPersonal = await Cuenta.findOne({
        where: { creado_por: usuarioId }
    });

    if (!cuentaPersonal) {
        return {
            cuentaId: null,
            resumen: { totalIngresos: 0, totalGastos: 0, dineroRestante: 0 },
            movimientos: []
        };
    }

    // 2. Inicio del mes actual
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);

    // 3. Calcular totales del mes
    const totales = await Movimiento.findAll({
        where: {
            cuenta_id: cuentaPersonal.id,
            fecha: { [Op.gte]: inicioMes }
        },
        attributes: [
            'tipo',
            [fn('SUM', col('monto')), 'total']
        ],
        group: ['tipo'],
        raw: true
    });

    let totalIngresos = 0;
    let totalGastos = 0;

    totales.forEach(item => {
        if (item.tipo === 'INGRESO') totalIngresos = Number(item.total);
        if (item.tipo === 'GASTO') totalGastos = Number(item.total);
    });

    const dineroRestante = totalIngresos - totalGastos;

    // 4. Últimos 5 movimientos
    const movimientos = await Movimiento.findAll({
        where: { cuenta_id: cuentaPersonal.id },
        include: [
            {
                model: Categoria,
                as: 'categoria',
                attributes: ['nombre']
            }
        ],
        order: [
            ['fecha', 'DESC'],
            ['id', 'DESC'] // <--- Desempata por el último creado
        ],
        limit: 5
    });

    return {
        cuentaId: cuentaPersonal.id,
        resumen: { totalIngresos, totalGastos, dineroRestante },
        movimientos
    };
};
// INGRESOS
export const registrarIngresoService = async ({
  usuarioId,
  cuentaId,
  categoriaId,
  monto,
  descripcion,
  fecha
}) => {
  // 1. Si no mandan cuentaId, buscamos la cuenta personal del usuario
  let cuenta;
  if (cuentaId) {
    cuenta = await Cuenta.findByPk(cuentaId);
  } else {
    cuenta = await Cuenta.findOne({ where: { creado_por: usuarioId } });
  }

  if (!cuenta) {
    throw new Error("Cuenta no encontrada para este usuario");
  }

  // 2. Validar que la categoría exista (si es opcional en tu BD, puedes envolver esto en un if)
  if (categoriaId) {
    const categoria = await Categoria.findByPk(categoriaId);
    if (!categoria) {
      throw new Error("La categoría seleccionada no existe");
    }
  }

  // 3. Crear el ingreso en MySQL
  const nuevoIngreso = await Movimiento.create({
  cuenta_id: cuenta.id,
  pagado_por: usuarioId, // <--- En lugar de usuario_id
  categoria_id: categoriaId || null,
  tipo: "INGRESO",
  monto: Number(monto),
  descripcion: descripcion?.trim() || "Ingreso",
  fecha: fecha || new Date(),
});

  return nuevoIngreso;
};
// EGRESOS
export const registrarGastoService = async ({
  usuarioId,
  cuentaId,
  categoriaId,
  monto,
  descripcion,
  fecha,
  comprobanteUrl,
}) => {
  // 1. Buscar la cuenta (específica o personal por defecto)
  let cuenta;
  if (cuentaId) {
    cuenta = await Cuenta.findByPk(cuentaId);
  } else {
    cuenta = await Cuenta.findOne({ where: { creado_por: usuarioId } });
  }

  if (!cuenta) {
    throw new Error("Cuenta no encontrada para este usuario");
  }

  // 2. Validar que la categoría exista y que sea de tipo GASTO
  if (categoriaId) {
    const categoria = await Categoria.findByPk(categoriaId);
    if (!categoria) {
      throw new Error("La categoría seleccionada no existe");
    }
    if (categoria.tipo !== "GASTO") {
      throw new Error("La categoría seleccionada no corresponde a un gasto");
    }
  }

  // 3. Crear el gasto en MySQL
  const nuevoGasto = await Movimiento.create({
    cuenta_id: cuenta.id,
    pagado_por: usuarioId,
    categoria_id: categoriaId || null,
    tipo: "GASTO",
    monto: Number(monto),
    descripcion: descripcion?.trim() || "Gasto",
    comprobante_url: comprobanteUrl || null,
    fecha: fecha || new Date(),
  });

  return nuevoGasto;
};
// TRAEMOS LAS CATEGORIAS EXISTENTES 
export const obtenerCategoriasService = async (tipo) => {
  const where = tipo ? { tipo: tipo.toUpperCase() } : {};
  return await Categoria.findAll({
    where,
    attributes: ['id', 'nombre', 'tipo', 'icono', 'color'],
    order: [['nombre', 'ASC']],
  });
};

export const actualizarPerfilService = async ({
  usuarioId,
  fileBuffer,
  passwordActual,
  passwordNueva,
}) => {
  const usuario = await Usuario.findByPk(usuarioId);
  if (!usuario) {
    throw new Error('Usuario no encontrado');
  }

  // 1. Si subió un nuevo avatar, lo enviamos a Cloudinary
    // 1. Si subió un nuevo avatar, lo enviamos a Cloudinary con su ID
  if (fileBuffer) {
    const { url } = await uploadToCloudinary(fileBuffer, {
      folder: 'cuentas-claras/avatars',
      publicId: `usuario_${usuario.id}`,
    });
    usuario.avatar_url = url;
  }


  // 2. Si quiere cambiar la contraseña
  if (passwordActual && passwordNueva) {
    const passwordValida = await bcrypt.compare(passwordActual, usuario.password_hash);
    if (!passwordValida) {
      throw new Error('La contraseña actual es incorrecta');
    }
    usuario.password_hash = await bcrypt.hash(passwordNueva, 10);
  }

  await usuario.save();

  return {
    id: usuario.id,
    nombre: usuario.nombre,
    email: usuario.email,
    avatar_url: usuario.avatar_url,
  };
};

// SOLICITAR RECUPERACIÓN DE CONTRASEÑA
export const solicitarRecuperacionPasswordService = async (email) => {
  const user = await Usuario.findOne({ where: { email } });

  // Por seguridad, si no existe no lanzamos error para no revelar correos registrados
  if (!user) {
    return null;
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expira = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

  user.token_recuperacion = token;
  user.token_recuperacion_expira = expira;
  await user.save();

  return { email: user.email, token };
};

// RESTABLECER CONTRASEÑA CON EL TOKEN
export const restablecerPasswordService = async (token, passwordNueva) => {
  const user = await Usuario.findOne({
    where: {
      token_recuperacion: token,
      token_recuperacion_expira: {
        [Op.gt]: new Date(), // Que todavía no haya expirado
      },
    },
  });

  if (!user) {
    throw new Error("El enlace de recuperación es inválido o ha expirado");
  }

  user.password_hash = await bcrypt.hash(passwordNueva, 10);
  user.token_recuperacion = null;
  user.token_recuperacion_expira = null;
  await user.save();

  return { message: "Contraseña actualizada correctamente" };
};

