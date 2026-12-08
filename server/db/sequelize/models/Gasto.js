import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Gasto = sequelize.define(
  'Gasto',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    cuenta_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    pagado_por: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    categoria_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    monto: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    descripcion: { type: DataTypes.STRING(255), allowNull: false },
    comprobante_url: { type: DataTypes.TEXT, allowNull: true },
    fecha: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'gastos',
    timestamps: false,
  }
);