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
    const [sets] = await db.query(
      'SELECT set_id, host_id FROM question_sets ORDER BY set_id LIMIT 1'
    );
    if (sets.length === 0) throw new Error('Seed the question sets first.');
    const first = sets[0];

    
    await db.query(
      'UPDATE questions SET set_id = :setId, position = question_id WHERE set_id IS NULL',
      { replacements: { setId: first.set_id } }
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

    
    const [locked] = await db.query(
      "INSERT INTO question_sets (host_id, title) VALUES (:hostId, 'Case File 2: Locked Case') RETURNING set_id",
      { replacements: { hostId: first.host_id } }
    );
    await db.query(
      'UPDATE game_sessions SET set_id = :lockedId WHERE game_session_id = (SELECT MIN(game_session_id) FROM game_sessions)',
      { replacements: { lockedId: locked[0].set_id } }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('choices', null, {});
  },
};