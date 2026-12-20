import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Usuario = sequelize.define(
  'Usuario',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    apellido: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    avatar_url: { type: DataTypes.TEXT, allowNull: true },
    verificado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    token_verificacion: { type: DataTypes.STRING(255), allowNull: true },
    token_recuperacion: { type: DataTypes.STRING(255), allowNull: true, defaultValue: null },
    token_recuperacion_expira: { type: DataTypes.DATE, allowNull: true, defaultValue: null },
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'usuario',
    timestamps: false,
  }
);
