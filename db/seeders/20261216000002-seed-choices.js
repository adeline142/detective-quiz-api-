'use strict';

const CHOICES = {
  1: [
    ['In the library reading room.', true],
    ['In the cafeteria.', false],
    ['At the gym.', false],
    ['In the parking lot.', false],
  ],
  2: [
    ['The librarian on duty.', true],
    ['The janitor.', false],
    ['A visiting student.', false],
    ['Nobody.', false],
  ],
  3: [
    ['The torn map fragment.', true],
    ['The red scarf.', false],
    ['The broken watch.', false],
    ['The old key.', false],
  ],
};

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const [sets] = await db.query('SELECT set_id FROM question_sets ORDER BY set_id LIMIT 1');
    if (sets.length === 0) throw new Error('Seed the question sets first.');

    
    await db.query(
      'UPDATE questions SET set_id = :setId, position = question_id WHERE set_id IS NULL',
      { replacements: { setId: sets[0].set_id } }
    );

    const now = new Date();
    const rows = [];
    for (const [questionId, list] of Object.entries(CHOICES)) {
      list.forEach(([text, isCorrect], index) => {
        rows.push({
          question_id: Number(questionId),
          text,
          is_correct: isCorrect,
          position: index + 1,
          created_at: now,
          updated_at: now,
        });
      });
    }
    await queryInterface.bulkInsert('choices', rows);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('choices', null, {});
  },
};