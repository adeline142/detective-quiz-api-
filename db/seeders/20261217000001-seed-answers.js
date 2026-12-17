'use strict';



const PLAN = [
  
  { seat: 1, rows: [[true, 50, 20000], [true, 50, 20000], [true, 50, 20000]] },

  { seat: 2, rows: [[true, 50, 20000], [true, 80, 8000], [false, 0, 5000]] },
  
  { seat: 3, rows: [[true, 90, 4000], [false, 0, 6000], [false, 0, 7000]] },
];

module.exports = {
  async up(queryInterface) {
    const db = queryInterface.sequelize;
    const [sets] = await db.query('SELECT set_id FROM question_sets ORDER BY set_id');
    if (sets.length < 2) throw new Error('Seed the question sets first.');
    const firstSetId = sets[0].set_id;
    const lockedSetId = sets[1].set_id;

    await db.query('UPDATE game_sessions SET set_id = :setId WHERE game_session_id = 1', {
      replacements: { setId: firstSetId },
    });
    await db.query('UPDATE game_sessions SET set_id = :setId WHERE game_session_id = 2', {
      replacements: { setId: lockedSetId },
    });

    const [questions] = await db.query(
      'SELECT question_id FROM questions WHERE set_id = :setId ORDER BY position',
      { replacements: { setId: firstSetId } }
    );
    if (questions.length < 3) throw new Error('Case File 1 needs 3 questions.');

    const picks = [];
    for (const q of questions) {
      const [choices] = await db.query(
        'SELECT choice_id, is_correct FROM choices WHERE question_id = :id ORDER BY position',
        { replacements: { id: q.question_id } }
      );
      const right = choices.find((c) => c.is_correct);
      const wrong = choices.find((c) => !c.is_correct);
      picks.push({ questionId: q.question_id, right: right.choice_id, wrong: wrong.choice_id });
    }

    const when = new Date('2026-01-01T10:30:00Z');
    const rows = [];
    for (const player of PLAN) {
      player.rows.forEach(([correct, points, elapsed], index) => {
        const pick = picks[index];
        rows.push({
          seat_id: player.seat,
          question_id: pick.questionId,
          choice_id: correct ? pick.right : pick.wrong,
          is_correct: correct,
          elapsed_ms: elapsed,
          points,
          created_at: when,
          updated_at: when,
        });
      });
    }
    await queryInterface.bulkInsert('answers', rows);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('answers', null, {});
  },
};