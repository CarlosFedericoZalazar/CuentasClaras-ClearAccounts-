import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Cuenta = sequelize.define(
  'Cuenta',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    tipo: { type: DataTypes.ENUM('personal', 'compartida'), allowNull: false },
    codigo_invitacion: { type: DataTypes.STRING(20), allowNull: true, unique: true },
    creado_por: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'cuentas',
    timestamps: false,
  }
);