const { sequelize, Sequelize } = require('../config/database');
const defineUser = require('./User');
const defineUserSession = require('./UserSession');
const defineGenre = require('./Genre');
const defineGame = require('./Game');
const defineJournal = require('./Journal');

const User = defineUser(sequelize);
const UserSession = defineUserSession(sequelize);
const Genre = defineGenre(sequelize);
const Game = defineGame(sequelize);
const Journal = defineJournal(sequelize);

// 1-to-N: users -> user_sessions (ON DELETE CASCADE)
User.hasMany(UserSession, {
  foreignKey: { name: 'user_id', allowNull: false },
  as: 'sessions',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
UserSession.belongsTo(User, {
  foreignKey: { name: 'user_id', allowNull: false },
  as: 'user',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// 1-to-N: users -> journals (ON DELETE CASCADE)
User.hasMany(Journal, {
  foreignKey: { name: 'user_id', allowNull: false },
  as: 'journals',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Journal.belongsTo(User, {
  foreignKey: { name: 'user_id', allowNull: false },
  as: 'user',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});

// 1-to-N: genres -> games (ON DELETE RESTRICT)
Genre.hasMany(Game, {
  foreignKey: { name: 'genre_id', allowNull: false },
  as: 'games',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
Game.belongsTo(Genre, {
  foreignKey: { name: 'genre_id', allowNull: false },
  as: 'genre',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

// 1-to-N: games -> journals (ON DELETE RESTRICT)
Game.hasMany(Journal, {
  foreignKey: { name: 'game_id', allowNull: false },
  as: 'journals',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
Journal.belongsTo(Game, {
  foreignKey: { name: 'game_id', allowNull: false },
  as: 'game',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  UserSession,
  Genre,
  Game,
  Journal,
};