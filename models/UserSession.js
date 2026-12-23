const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserSession = sequelize.define(
    'UserSession',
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
      session_family_id: {
        type: DataTypes.CHAR(36),
        allowNull: false,
      },
      refresh_token_hash: {
        type: DataTypes.CHAR(64),
        allowNull: false,
        unique: true,
      },
      refresh_expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      used_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      revoked_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'user_sessions',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
      indexes: [
        { name: 'idx_sessions_user_id', fields: ['user_id'] },
        { name: 'idx_sessions_family', fields: ['session_family_id'] },
      ],
    }
  );

  return UserSession;
};