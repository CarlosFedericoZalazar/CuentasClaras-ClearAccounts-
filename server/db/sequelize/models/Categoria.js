import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Categoria = sequelize.define(
  'Categoria',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING(80), allowNull: false },
    tipo: { type: DataTypes.ENUM('INGRESO', 'GASTO'), allowNull: false },
    icono: { type: DataTypes.STRING(50), allowNull: true },
    color: { type: DataTypes.STRING(20), allowNull: true },
    cuenta_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }, // Quítalo si ya borraste la columna en MySQL
  },
  {
    tableName: 'categoria',
    timestamps: false,
  }
);
