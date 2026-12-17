'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('game_sessions', 'current_position', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
    await queryInterface.addColumn('game_sessions', 'question_started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.createTable('answers', {
      answer_id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      seat_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'seats', key: 'seat_id' },
        onDelete: 'CASCADE',
      },
      question_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'questions', key: 'question_id' },
        onDelete: 'CASCADE',
      },
      choice_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'choices', key: 'choice_id' },
        onDelete: 'CASCADE',
      },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false },
      elapsed_ms: { type: Sequelize.INTEGER, allowNull: false },
      points: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    await queryInterface.addConstraint('answers', {
      fields: ['seat_id', 'question_id'],
      type: 'unique',
      name: 'answers_seat_id_question_id_unique',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('answers');
    await queryInterface.removeColumn('game_sessions', 'question_started_at');
    await queryInterface.removeColumn('game_sessions', 'current_position');
  },
};