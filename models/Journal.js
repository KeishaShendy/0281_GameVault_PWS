const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Journal = sequelize.define(
    'Journal',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      game_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      entry_title: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      review_content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      rating: {
        type: DataTypes.SMALLINT,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },
      play_status: {
        type: DataTypes.ENUM('PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'),
        allowNull: false,
      },
      play_hours: {
        type: DataTypes.DECIMAL(6, 1),
        allowNull: false,
        defaultValue: 0.0,
        validate: {
          min: 0,
        },
      },
      played_date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
    },
    {
      tableName: 'journals',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { name: 'idx_journals_user_id', fields: ['user_id'] },
        { name: 'idx_journals_game_id', fields: ['game_id'] },
      ],
    }
  );

  return Journal;
};