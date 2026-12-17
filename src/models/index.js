const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Seat = require('./seat')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Choice = require('./choice')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);

User.hasMany(QuestionSet, { foreignKey: 'host_id' });
QuestionSet.belongsTo(User, { foreignKey: 'host_id', as: 'host' });

GameSession.hasMany(Seat, { foreignKey: 'game' });
Seat.belongsTo(GameSession, { foreignKey: 'game', as: 'session' });
Seat.belongsTo(User, { foreignKey: 'user_id' });

QuestionSet.hasMany(Question, { foreignKey: 'set_id', as: 'questions' });
Question.belongsTo(QuestionSet, { foreignKey: 'set_id' });

Question.hasMany(Choice, { foreignKey: 'question_id', as: 'choices' });
Choice.belongsTo(Question, { foreignKey: 'question_id' });

QuestionSet.hasMany(GameSession, { foreignKey: 'set_id', as: 'games' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'set_id' });
Seat.hasMany(Answer, { foreignKey: 'seat_id', as: 'answers' });
Answer.belongsTo(Seat, { foreignKey: 'seat_id' });
Answer.belongsTo(Question, { foreignKey: 'question_id' });
Answer.belongsTo(Choice, { foreignKey: 'choice_id' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  GameSession,
  Seat,
  Question,
  Choice,
  Answer,
};