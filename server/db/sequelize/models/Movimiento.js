import { DataTypes } from 'sequelize';
import { sequelize } from '../connection.js';

export const Movimiento = sequelize.define('Movimiento', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  cuenta_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false
  },
  pagado_por: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false
  },
  categoria_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true // Opcional para los ingresos
  },
  tipo: {
    type: DataTypes.ENUM('INGRESO', 'GASTO'),
    allowNull: false,
    defaultValue: 'GASTO'
  },
  monto: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  comprobante_url: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATEONLY, // En tu MySQL es tipo DATE (YYYY-MM-DD)
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'movimiento',
  timestamps: false
});
