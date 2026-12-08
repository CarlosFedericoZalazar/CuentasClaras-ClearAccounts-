import { Usuario } from './Usuario.js';
import { Cuenta } from './Cuenta.js';
import { CuentaUsuario } from './CuentaUsuario.js';
import { Categoria } from './Categoria.js';
import { Gasto } from './Gasto.js';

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

// Cuenta <-> Gasto
Cuenta.hasMany(Gasto, { foreignKey: 'cuenta_id', as: 'gastos' });
Gasto.belongsTo(Cuenta, { foreignKey: 'cuenta_id', as: 'cuenta' });

// Usuario <-> Gasto (Pagador)
Usuario.hasMany(Gasto, { foreignKey: 'pagado_por', as: 'gastosPagados' });
Gasto.belongsTo(Usuario, { foreignKey: 'pagado_por', as: 'pagador' });

// Categoria <-> Gasto
Categoria.hasMany(Gasto, { foreignKey: 'categoria_id', as: 'gastos' });
Gasto.belongsTo(Categoria, { foreignKey: 'categoria_id', as: 'categoria' });

export { Usuario, Cuenta, CuentaUsuario, Categoria, Gasto };