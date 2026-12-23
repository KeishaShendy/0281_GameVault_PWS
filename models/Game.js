const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Game = sequelize.define(
    'Game',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      genre_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      platform: {
        type: DataTypes.STRING(60),
        allowNull: false,
      },
      release_year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1970,
        },
      },
      developer: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      synopsis: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: 'games',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { name: 'idx_games_genre_id', fields: ['genre_id'] },
        {
          name: 'uq_games_title_platform',
          unique: true,
          fields: ['title', 'platform'],
        },
      ],
    }
  );

  return Game;
};