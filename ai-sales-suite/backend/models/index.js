const { sequelize } = require('../config/database');
const User = require('./user.model')(sequelize);
const Lead = require('./lead.model')(sequelize);
const Project = require('./project.model')(sequelize);

// Associations
User.hasMany(Lead, { foreignKey: 'owner_id', as: 'leads' });
Lead.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

User.hasMany(Project, { foreignKey: 'owner_id', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

Lead.hasOne(Project, { foreignKey: 'lead_id', as: 'project' });
Project.belongsTo(Lead, { foreignKey: 'lead_id', as: 'lead' });

module.exports = { sequelize, User, Lead, Project };
