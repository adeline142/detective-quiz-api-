const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

jest.setTimeout(30000);
afterAll(() => sequelize.close());

const API = '/api/v1';
const pick = (body) => (body && body.data) || body;
const idOf = (o) => o.id !== undefined ? o.id : (o.set_id !== undefined ? o.set_id : o.question_id);
const cidOf = (c) => c.id !== undefined ? c.id : c.choice_id;

let host, player1, player2;
let setId;
let questions = [];
let code;

beforeAll(async () => {
  host = await bearer('2023-0001');
  player1 = await bearer('2023-0004');
  player2 = await bearer('2023-0005');
});

describe('auth', () => {
  test('GET /auth/me answers 401 without a token', async () => {
    const res = await request(app).get(API + '/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  test('GET /auth/me answers 200 with a token', async () => {
    const res = await request(app).get(API + '/auth/me').set('Authorization', host);
    expect(res.status).toBe(200);
  });

  test('a PLAYER cannot create a session (403)', async () => {
    const res = await request(app).post(API + '/sessions').set('Authorization', player1).send({ set_id: 1 });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});

describe('question bank', () => {
  test('POST /question-sets creates a set (201)', async () => {
    const res = await request(app).post(API + '/question-sets').set('Authorization', host)
      .send({ title: 'API Test Case', name: 'API Test Case', description: 'Made by the API test' });
    expect(res.status).toBe(201);
    setId = idOf(pick(res.body));
    expect(setId).toBeDefined();
  });

  test('GET /question-sets lists with paging', async () => {
    const res = await request(app).get(API + '/question-sets?page=1&limit=1').set('Authorization', host);
    expect(res.status).toBe(200);
  });

  test('GET /question-sets/:id reads one set', async () => {
    const res = await request(app).get(API + '/question-sets/' + setId).set('Authorization', host);
    expect(res.status).toBe(200);
  });

  test('POST /question-sets/:id/questions adds two questions (201)', async () => {
    for (const n of [1, 2]) {
      const res = await request(app).post(API + '/question-sets/' + setId + '/questions').set('Authorization', host)
        .send({
          prompt: 'Who took the key number ' + n + '?',
          time_limit_seconds: 30,
          base_points: 100,
          choices: [
            { text: 'The butler', is_correct: true },
            { text: 'The cook', is_correct: false },
            { text: 'The driver', is_correct: false },
            { text: 'The guest', is_correct: false }
          ]
        });
      expect(res.status).toBe(201);
    }
  });

  test('GET /question-sets/:id/questions lists them and hides nothing from the host', async () => {
    const res = await request(app).get(API + '/question-sets/' + setId + '/questions?sort=position').set('Authorization', host);
    expect(res.status).toBe(200);
    const items = pick(res.body);
    const list = Array.isArray(items) ? items : (items.items || []);
    expect(list.length).toBeGreaterThanOrEqual(2);
    questions = list.map((q) => ({
      id: idOf(q),
      correct: q.choices.find((c) => c.is_correct === true),
      wrong: q.choices.find((c) => c.is_correct === false)
    }));
  });

  test('PATCH /question-sets/:id/questions/:qid updates a question', async () => {
    const res = await request(app).patch(API + '/question-sets/' + setId + '/questions/' + questions[0].id)
      .set('Authorization', host).send({ base_points: 100 });
    expect(res.status).toBe(200);
  });

  test('POST a question with two correct choices answers 400', async () => {
    const res = await request(app).post(API + '/question-sets/' + setId + '/questions').set('Authorization', host)
      .send({ prompt: 'Bad question', choices: [{ text: 'a', is_correct: true }, { text: 'b', is_correct: true }] });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('a spare set can be created, patched and deleted (204)', async () => {
    const made = await request(app).post(API + '/question-sets').set('Authorization', host)
      .send({ title: 'Spare set', name: 'Spare set' });
    expect(made.status).toBe(201);
    const spare = idOf(pick(made.body));
    const patched = await request(app).patch(API + '/question-sets/' + spare).set('Authorization', host)
      .send({ title: 'Spare set renamed', name: 'Spare set renamed' });
    expect(patched.status).toBe(200);
    const gone = await request(app).delete(API + '/question-sets/' + spare).set('Authorization', host);
    expect(gone.status).toBe(204);
  });
});

describe('gameplay', () => {
  test('POST /sessions creates a game with a six-digit code (201)', async () => {
    const res = await request(app).post(API + '/sessions').set('Authorization', host).send({ set_id: setId });
    expect(res.status).toBe(201);
    code = String(pick(res.body).code);
    expect(code).toMatch(/^[0-9]{6}$/);
  });

  test('GET /sessions/:code reads it, unknown code answers 404', async () => {
    const ok = await request(app).get(API + '/sessions/' + code).set('Authorization', host);
    expect(ok.status).toBe(200);
    const missing = await request(app).get(API + '/sessions/999999').set('Authorization', host);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toEqual(expect.any(String));
  });

  test('two players join, a bad nickname answers 400', async () => {
    const a = await request(app).post(API + '/sessions/' + code + '/players').set('Authorization', player1).send({ nickname: 'TestOne' });
    expect(a.status).toBe(201);
    const b = await request(app).post(API + '/sessions/' + code + '/players').set('Authorization', player2).send({ nickname: 'TestTwo' });
    expect(b.status).toBe(201);
    const bad = await request(app).post(API + '/sessions/' + code + '/players').set('Authorization', player1).send({ nickname: 'a' });
    expect(bad.status).toBe(400);
    const list = await request(app).get(API + '/sessions/' + code + '/players');
    expect(list.status).toBe(200);
  });

  test('answering before the game starts is refused', async () => {
    const res = await request(app).post(API + '/sessions/' + code + '/answers').set('Authorization', player1)
      .send({ question_id: questions[0].id, choice_id: cidOf(questions[0].correct) });
    expect(res.status).toBe(409);
  });

  test('the host starts the game', async () => {
    const res = await request(app).patch(API + '/sessions/' + code).set('Authorization', host).send({ status: 'RUNNING' });
    expect(res.status).toBe(200);
  });

  test('a player reads the current question without is_correct', async () => {
    const res = await request(app).get(API + '/sessions/' + code + '/question').set('Authorization', player1);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain('is_correct');
  });

  test('wrong answers earn 0 points and a duplicate answers 409', async () => {
    const a = await request(app).post(API + '/sessions/' + code + '/answers').set('Authorization', player1)
      .send({ question_id: questions[0].id, choice_id: cidOf(questions[0].wrong) });
    expect(a.status).toBe(201);
    expect(a.body.correct).toBe(false);
    expect(a.body.points).toBe(0);
    const b = await request(app).post(API + '/sessions/' + code + '/answers').set('Authorization', player2)
      .send({ question_id: questions[0].id, choice_id: cidOf(questions[0].wrong) });
    expect(b.status).toBe(201);
    const dup = await request(app).post(API + '/sessions/' + code + '/answers').set('Authorization', player1)
      .send({ question_id: questions[0].id, choice_id: cidOf(questions[0].correct) });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('ALREADY_ANSWERED');
  });

  test('the host moves to the next question and a right answer scores', async () => {
    const move = await request(app).patch(API + '/sessions/' + code).set('Authorization', host).send({ current_position: 2 });
    expect(move.status).toBe(200);
    const a = await request(app).post(API + '/sessions/' + code + '/answers').set('Authorization', player1)
      .send({ question_id: questions[1].id, choice_id: cidOf(questions[1].correct) });
    expect(a.status).toBe(201);
    expect(a.body.correct).toBe(true);
    expect(a.body.points).toBeGreaterThanOrEqual(50);
    expect(a.body.points).toBeLessThanOrEqual(100);
    expect(a.body.completed).toBe(true);
  });

  test('the leaderboard ranks the player with points first', async () => {
    const res = await request(app).get(API + '/sessions/' + code + '/leaderboard?limit=5').set('Authorization', player1);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.data[0].rank).toBe(1);
    expect(res.body.data[0].nickname).toBe('TestOne');
    expect(res.body.data[1].rank).toBe(2);
  });

  test('an invalid leaderboard limit answers 400', async () => {
    const res = await request(app).get(API + '/sessions/' + code + '/leaderboard?limit=abc').set('Authorization', player1);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });
});
