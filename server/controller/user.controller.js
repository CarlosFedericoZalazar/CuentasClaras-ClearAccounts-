import {
  registrarUsuarioService,
  verificarUsuarioService,
  loginUserService,
  getDashboardPersonalData,
  registrarIngresoService,
  registrarGastoService,
  obtenerCategoriasService,
  actualizarPerfilService,
  solicitarRecuperacionPasswordService,
  restablecerPasswordService,
} from "../service/user.service.js";
import {
  generarToken,
  enviarEmailVerificacion,
  enviarEmailRecuperacion,
  verificarToken,
} from "../tools/resend.mail.js";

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

export const obtenerDashboardPersonal = async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const datosDashboard = await getDashboardPersonalData(usuarioId);

        res.json({
            usuario: {
                nombre: req.user.nombre,
                avatar: req.user.avatar_url
            },
            ...datosDashboard
        });

    } catch (error) {
        console.error('Error en dashboard:', error);
        res.status(500).json({ mensaje: 'Error al obtener datos del dashboard' });
    }
};
//REGISTRO INGRESO
export const registrarIngreso = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { cuenta_id, categoria_id, monto, descripcion, fecha } = req.body;

    // Validación básica del monto
    if (monto === undefined || monto === null || isNaN(monto) || Number(monto) <= 0) {
      return res.status(400).json({
        mensaje: "El monto es obligatorio y debe ser mayor a 0",
      });
    }

    const ingreso = await registrarIngresoService({
      usuarioId,
      cuentaId: cuenta_id,
      categoriaId: categoria_id,
      monto,
      descripcion,
      fecha,
    });

    res.status(201).json({
      mensaje: "Ingreso registrado correctamente",
      movimiento: ingreso,
    });
  } catch (error) {
    console.error("Error al registrar ingreso:", error);
    res.status(500).json({
      mensaje: "Error al registrar el ingreso",
      error: error.message,
    });
  }
};
//REGISTRO GASTO
export const registrarGasto = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { cuenta_id, categoria_id, monto, descripcion, fecha, comprobante_url } = req.body;

    if (monto === undefined || monto === null || isNaN(monto) || Number(monto) <= 0) {
      return res.status(400).json({
        mensaje: "El monto es obligatorio y debe ser mayor a 0",
      });
    }

    const gasto = await registrarGastoService({
      usuarioId,
      cuentaId: cuenta_id,
      categoriaId: categoria_id,
      monto,
      descripcion,
      fecha,
      comprobanteUrl: comprobante_url,
    });

    res.status(201).json({
      mensaje: "Gasto registrado correctamente",
      movimiento: gasto,
    });
  } catch (error) {
    console.error("Error al registrar gasto:", error);
    res.status(500).json({
      mensaje: "Error al registrar el gasto",
      error: error.message,
    });
  }
};
// OBTENER CATEGORIAS
export const obtenerCategorias = async (req, res) => {
  try {
    const { tipo } = req.query; // Opcional: ?tipo=INGRESO o ?tipo=GASTO
    const categorias = await obtenerCategoriasService(tipo);
    res.json(categorias);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ mensaje: 'Error al obtener las categorías' });
  }
};

// ACTUALIZAR PERFIL
export const actualizarPerfil = async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const { passwordActual, passwordNueva } = req.body;
    const fileBuffer = req.file ? req.file.buffer : null;

    const usuarioActualizado = await actualizarPerfilService({
      usuarioId,
      fileBuffer,
      passwordActual,
      passwordNueva,
    });

    res.status(200).json({
      mensaje: 'Perfil actualizado correctamente',
      usuario: usuarioActualizado,
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(400).json({
      mensaje: 'No se pudo actualizar el perfil',
      error: error.message,
    });
  }
};

// SOLICITAR RECUPERACIÓN DE CONTRASEÑA
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ mensaje: "El correo electrónico es obligatorio" });
    }

    const resultado = await solicitarRecuperacionPasswordService(email.trim().toLowerCase());

    if (resultado) {
      await enviarEmailRecuperacion(resultado.email, resultado.token);
    }

    // Por seguridad, siempre respondemos 200 aunque el correo no exista en la BD
    res.status(200).json({
      mensaje: "Si el correo está registrado, te enviamos un enlace para restablecer tu contraseña",
    });
  } catch (error) {
    console.error("Error en forgotPassword:", error);
    res.status(500).json({
      mensaje: "Error al procesar la solicitud de recuperación",
      error: error.message,
    });
  }
};

// RESTABLECER CONTRASEÑA CON TOKEN
export const resetPassword = async (req, res) => {
  try {
    const { token, passwordNueva } = req.body;

    if (!token || !passwordNueva) {
      return res.status(400).json({
        mensaje: "El token y la nueva contraseña son obligatorios",
      });
    }

    const resultado = await restablecerPasswordService(token, passwordNueva);

    res.status(200).json({
      mensaje: resultado.message,
    });
  } catch (error) {
    console.error("Error en resetPassword:", error);
    res.status(400).json({
      mensaje: error.message,
    });
  }
};
