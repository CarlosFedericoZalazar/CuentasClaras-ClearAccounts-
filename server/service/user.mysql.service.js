import bcrypt from "bcryptjs";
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
        order: [['fecha', 'DESC']],
        limit: 5
    });

    return {
        cuentaId: cuentaPersonal.id,
        resumen: { totalIngresos, totalGastos, dineroRestante },
        movimientos
    };
};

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
