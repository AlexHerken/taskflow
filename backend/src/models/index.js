const sequelize = require('../config/database');
const User = require('./User');
const Task = require('./Task');

// Associações
User.hasMany(Task, { foreignKey: 'user_id', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Task };
