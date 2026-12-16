import { registrarUsuarioService, verificarUsuarioService, loginUserService } from "../service/user.service.js";
import { generarToken, enviarEmailVerificacion, verificarToken } from "../tools/resend.mail.js";

export const registerUser = async (req, res) => {
  try {
    const { name, last_name, email, password } = req.body;
    const user = await registrarUsuarioService({
      name,
      last_name,
      email,
      password,
    });
    console.log("USUARIO CREADO:", user)

    const token = generarToken(user); // Generar el token de verificación
    await enviarEmailVerificacion(email, token);

    res.status(201).json({ message: "User registered successfully desde Controller" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error registering user", error: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email y contraseña son obligatorios" });
    }

    const { data, error } = await loginUserService(email, password);

    if (error || !data?.session) {
      console.log("Error de login:", error?.message);
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    res.status(200).json({
      message: "User logged in successfully",
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.display_name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error logging in user", error: error.message });
  }
};

export const verifyUser = async (req, res) => {
  const { token } = req.query;
  
  if (!token) {
    return res.status(400).send("<h1>❌ Error: Token no proporcionado</h1>");
  }

  // 1. Verificar el token usando la función que creaste (o jwt.verify directo)
  const decoded = verificarToken(token);

  if (!decoded) {
    return res.status(400).send(`
      <h1>❌ Enlace inválido o expirado</h1>
      <p>El token de verificación ya expiró o no es válido.</p>
    `);
  }

  try {
    // 2. Buscar al usuario por el ID que viene dentro del token y actualizar su estado a verificado en la BD
    // (Asumiendo que tenés una función en tu service para esto, ej: verificarUsuarioService)
    console.log(`Usuario con ID ${decoded.userId}.`);
    await verificarUsuarioService(decoded.userId);

    res.send(`
      <h1>✅ ¡Cuenta verificada con éxito!</h1>
      <p>Tu cuenta ya está activa. ¡Ahora puedes iniciar sesión!</p>
    `);
  } catch (error) {
    res.status(500).send(`
      <h1>❌ Error del servidor</h1>
      <p>No se pudo verificar la cuenta: ${error.message}</p>
    `);
  }
};

export const resumenCuentaUser = async (req, res) => {
  try {
    // Aquí deberías obtener el resumen de la cuenta del usuario desde tu base de datos
    res.status(200).json(resumen);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener el resumen de la cuenta", error: error.message });
  }
};

import { Op, fn, col } from 'sequelize';
import { Movimiento, Cuenta, Categoria } from '../db/sequelize/models/associations.js';

export const obtenerDashboardPersonal = async (req, res) => {
    try {
        const usuarioId = req.user.id;

        // 1. Buscar la cuenta personal usando 'creado_por' (según tu associations.js)
        // Nota: Si tu tabla Cuenta usa otro campo para distinguir personal/grupal (ej. es_grupal: false), ajústalo aquí
        const cuentaPersonal = await Cuenta.findOne({
            where: { creado_por: usuarioId }
        });

        if (!cuentaPersonal) {
            return res.json({
                usuario: {
                    nombre: req.user.nombre,
                    avatar: req.user.avatar_url
                },
                resumen: { totalIngresos: 0, totalGastos: 0, dineroRestante: 0 },
                movimientos: []
            });
        }

        // 2. Inicio del mes actual
        const inicioMes = new Date();
        inicioMes.setDate(1);
        inicioMes.setHours(0, 0, 0, 0);

        // 3. Calcular totales del mes de esa cuenta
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

        // 4. Últimos 5 movimientos incluyendo la categoría con su alias 'categoria'
        const movimientos = await Movimiento.findAll({
            where: { cuenta_id: cuentaPersonal.id },
            include: [
                {
                    model: Categoria,
                    as: 'categoria',
                    attributes: ['nombre'] // Si tienes columna 'icono' en Categoria.js, agrégala aquí: ['nombre', 'icono']
                }
            ],
            order: [['fecha', 'DESC']],
            limit: 5
        });

        res.json({
            usuario: {
                nombre: req.user.nombre,
                avatar: req.user.avatar_url
            },
            cuentaId: cuentaPersonal.id,
            resumen: { totalIngresos, totalGastos, dineroRestante },
            movimientos
        });

    } catch (error) {
        console.error('Error en dashboard:', error);
        res.status(500).json({ mensaje: 'Error al obtener datos del dashboard' });
    }
};