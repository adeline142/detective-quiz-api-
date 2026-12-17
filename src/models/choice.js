module.exports = (sequelize, DataTypes) =>
  sequelize.define(
    'Choice',
    {
      choice_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      question_id: { type: DataTypes.INTEGER, allowNull: false },
      text: { type: DataTypes.STRING(255), allowNull: false },
      is_correct: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    },
    { tableName: 'choices', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );