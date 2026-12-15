import { Usuario } from './Usuario.js';
import { Cuenta } from './Cuenta.js';
import { CuentaUsuario } from './CuentaUsuario.js';
import { Categoria } from './Categoria.js';
import { Movimiento } from './Movimiento.js';

// Usuario <-> Cuenta (Creador)
Usuario.hasMany(Cuenta, { foreignKey: 'creado_por', as: 'cuentasCreadas' });
Cuenta.belongsTo(Usuario, { foreignKey: 'creado_por', as: 'creador' });

// Usuario <-> Cuenta (Relación N:M a través de CuentaUsuario)
Usuario.belongsToMany(Cuenta, {
  through: CuentaUsuario,
  foreignKey: 'usuario_id',
  otherKey: 'cuenta_id',
  as: 'cuentas',
});
Cuenta.belongsToMany(Usuario, {
  through: CuentaUsuario,
  foreignKey: 'cuenta_id',
  otherKey: 'usuario_id',
  as: 'miembros',
});

// Cuenta <-> Categoria
Cuenta.hasMany(Categoria, { foreignKey: 'cuenta_id', as: 'categorias' });
Categoria.belongsTo(Cuenta, { foreignKey: 'cuenta_id', as: 'cuenta' });

// Cuenta <-> Movimiento
Cuenta.hasMany(Movimiento, { foreignKey: 'cuenta_id', as: 'movimiento' });
Movimiento.belongsTo(Cuenta, { foreignKey: 'cuenta_id', as: 'cuenta' });

// Usuario <-> Movimiento (Usuario)
// Usuario.hasMany(Movimiento, { foreignKey: 'usuario_id', as: 'movimiento' });
// Movimiento.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

// Categoria <-> Movimiento
Categoria.hasMany(Movimiento, { foreignKey: 'categoria_id', as: 'movimiento' });
Movimiento.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

export { Usuario, Cuenta, CuentaUsuario, Categoria, Movimiento };