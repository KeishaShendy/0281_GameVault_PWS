require('dotenv').config();
const pg = require('pg');

const isSSL = process.env.DB_SSL !== 'false';

const sslOptions = isSSL
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    }
  : {};

const baseConfig = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: sslOptions,
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  pool: {
    max: process.env.NODE_ENV === 'production' ? 2 : 10,
    min: 0,
    acquire: 30000,
    idle: 5000,
    evict: 5000,
  },
};

module.exports = {
  development: { use_env_variable: 'DATABASE_URL', ...baseConfig },
  test: { use_env_variable: 'DATABASE_URL', ...baseConfig },
  production: { use_env_variable: 'DATABASE_URL', ...baseConfig },
};