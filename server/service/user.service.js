import * as mysqlService from './user.mysql.service.js';
import * as supabaseService from './user.supabase.service.js';

const activeService = process.env.DB_ENGINE === 'mysql' ? mysqlService : supabaseService;

export const {
  registrarUsuarioService,
  verificarUsuarioService,
  loginUserService,
  getUserService,
} = activeService;