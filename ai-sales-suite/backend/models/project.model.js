const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define('Project', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    client: { type: DataTypes.STRING },
    budget: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.ENUM('PLANNING', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'), defaultValue: 'PLANNING' },
    start_date: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    deadline: { type: DataTypes.DATEONLY },
    progress: { type: DataTypes.INTEGER, defaultValue: 0 },
    tasks: { type: DataTypes.JSONB, defaultValue: [] },
    meetings: { type: DataTypes.JSONB, defaultValue: [] },
    lead_id: { type: DataTypes.UUID },
    owner_id: { type: DataTypes.UUID }
  }, { tableName: 'projects' });
