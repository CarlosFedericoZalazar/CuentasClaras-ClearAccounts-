import { Sequelize } from 'sequelize';

export const sequelize = new Sequelize(
  process.env.AIVEN_DB_NAME,
  process.env.AIVEN_DB_USER,
  process.env.AIVEN_DB_PASSWORD,
  {
    host: process.env.AIVEN_DB_HOST,
    port: Number(process.env.AIVEN_DB_PORT),
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  }
);

export const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conectado a MySQL en Aiven correctamente');
  } catch (error) {
    console.error('❌ Error al conectar con MySQL en Aiven:', error.message);
  }
};