const { Sequelize } = require('sequelize');
const pg = require('pg');
const config = require('./config');

const env = process.env.NODE_ENV || 'development';
const envConfig = config[env] || config.development;
const databaseUrl = process.env[envConfig.use_env_variable];

if (!databaseUrl) {
  throw new Error(
    `Variabel environment ${envConfig.use_env_variable} belum diatur di file .env`
  );
}

const sequelize = new Sequelize(databaseUrl, {
  dialect: envConfig.dialect,
  dialectModule: pg,
  logging: envConfig.logging,
  dialectOptions: envConfig.dialectOptions,
  define: envConfig.define,
  pool: envConfig.pool,
});

module.exports = { sequelize, Sequelize };