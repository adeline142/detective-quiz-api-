require('dotenv').config({ quiet: true });

const REQUIRED = process.env.DATABASE_URL
  ? ['HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS']
  : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS'];
const missing = REQUIRED.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    'Missing required .env keys: ${missing.join(', ')}. ' +
    'Copy .env.example to .env and fill in your own values.'
  );
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  bcryptRounds: 10,
  corsOrigins: (process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
  db: {
    url: process.env.DATABASE_URL || null,
    ssl: process.env.DB_SSL === 'true',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: process.env.NODE_ENV === 'test'
      ? '${process.env.DB_NAME}_test'
      : process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
};