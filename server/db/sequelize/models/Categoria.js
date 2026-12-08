import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Categoria = sequelize.define(
  'Categoria',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(80), allowNull: false },
    icono: { type: DataTypes.STRING(50), allowNull: true },
    color: { type: DataTypes.STRING(20), allowNull: true },
    cuenta_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  },
  {
    tableName: 'categorias',
    timestamps: false,
  }
);