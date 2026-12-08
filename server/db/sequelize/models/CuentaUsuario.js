import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const CuentaUsuario = sequelize.define(
  'CuentaUsuario',
  {
    cuenta_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
    usuario_id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
    rol: { type: DataTypes.ENUM('admin', 'miembro'), allowNull: false, defaultValue: 'miembro' },
    unido_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'cuenta_usuarios',
    timestamps: false,
  }
);