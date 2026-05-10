const { DataTypes } = require('sequelize');

module.exports = (sequelize) =>
  sequelize.define('Lead', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    company_name: { type: DataTypes.STRING, allowNull: false },
    contact_name: { type: DataTypes.STRING },
    contact_email: { type: DataTypes.STRING },
    contact_phone: { type: DataTypes.STRING },
    niche: { type: DataTypes.STRING },
    location: { type: DataTypes.STRING },
    website: { type: DataTypes.STRING },
    employees: { type: DataTypes.INTEGER, defaultValue: 0 },
    estimated_budget: { type: DataTypes.INTEGER, defaultValue: 0 },
    requirements: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
    score: { type: DataTypes.INTEGER, defaultValue: 0 },
    category: { type: DataTypes.ENUM('HOT', 'WARM', 'COLD'), defaultValue: 'COLD' },
    stage: {
      type: DataTypes.ENUM('NEW', 'CONTACTED', 'PROPOSAL', 'NEGOTIATION', 'WON'),
      defaultValue: 'NEW'
    },
    notes: { type: DataTypes.TEXT },
    owner_id: { type: DataTypes.UUID }
  }, { tableName: 'leads' });
