import * as mysqlService from './user.mysql.service.js';

const activeService = mysqlService;

export const {
  registrarUsuarioService,
  verificarUsuarioService,
  loginUserService,
  getUserService,
  getDashboardPersonalData,
  registrarIngresoService,
  registrarGastoService,
  obtenerCategoriasService,
  actualizarPerfilService,
  solicitarRecuperacionPasswordService,
  restablecerPasswordService,
} = activeService;