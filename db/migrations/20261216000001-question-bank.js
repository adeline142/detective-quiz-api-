'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
   
    await queryInterface.addColumn('questions', 'set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onDelete: 'CASCADE',
    });
    await queryInterface.addColumn('questions', 'position', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
    });
    await queryInterface.addColumn('questions', 'time_limit_seconds', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 20,
    });
    await queryInterface.addColumn('questions', 'base_points', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 100,
    });

   
    await queryInterface.createTable('choices', {
      choice_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'question_id' },
        onDelete: 'CASCADE',
      },
      text: { type: Sequelize.STRING(255), allowNull: false },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      position: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

   
    await queryInterface.addColumn('question_sets', 'picture', {
      type: Sequelize.STRING(255),
      allowNull: true,
    });

    await queryInterface.addColumn('game_sessions', 'set_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'question_sets', key: 'set_id' },
      onDelete: 'RESTRICT',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('game_sessions', 'set_id');
    await queryInterface.removeColumn('question_sets', 'picture');
    await queryInterface.dropTable('choices');
    await queryInterface.removeColumn('questions', 'base_points');
    await queryInterface.removeColumn('questions', 'time_limit_seconds');
    await queryInterface.removeColumn('questions', 'position');
    await queryInterface.removeColumn('questions', 'set_id');
  },
};