# Detective Quiz API

Backend API for **Detective Quiz**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Adeline D. Rodriguez (adeline142), BSCS 3-2
- Group and game concept: Team 3

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |
| GET | /question-sets | List your own question sets. HOST or ADMIN only | 200 |
| POST | /question-sets | Create a question set. HOST or ADMIN only | 201 | 
| GET | /question-sets/{id} | Read one question set. Owner or ADMIN only | 200 |
| PATCH | /question-sets/{id} | Change the title. Owner or ADMIN only | 200 |
| DELETE | /question-sets/{id} | Delete a question set. Owner or ADMIN only | 204 |
| POST | /sessions | Create a session with a server-generated 6-digit code. HOST or ADMIN only | 201|
| GET | /sessions/{code} | Read one session and its status | 200 |
| PATCH | /sessions/{code} | Change the status (LOBBY, RUNNING, CLOSED). Owner or ADMIN only | 200 |
| POST | /sessions/{code}/players | Join a session with a nickname. Rejoining keeps the same seat | 201 (200 on rejoin) |
| GET | /sessions/{code}/players | List the players in a session | 200 |

## What "completed" means in my game

A player completed the game when they answered every question, even if some answers were wrong or timed out, or when their hearts reached 0 and the game ended.

## Tables

1. users
2. game_sessions
3. seats
4. questions
5. question_sets

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Demo accounts

After npm run db:reset, these accounts exist. They all share the demo password Passw0rd!demo.

| School ID | Role | Used for |
|-----------|------|----------|
| 2023-0001 | HOST | main host in the Postman collection |
| 2023-0002 | HOST | a second host, to test that hosts cannot touch each other's sets |
| 2023-0003 | ADMIN | lists accounts and changes roles |
| 2023-0004 | PLAYER | joins games |
| 2023-0005 | PLAYER | a fresh player with no seat yet |

This password is for the demo database only. Real accounts register through POST /auth/register and always start as PLAYER.
## Gameplay rules (Module 3)

- A game moves LOBBY, then RUNNING, then CLOSED. When the host starts it, question 1 is current. The host moves on with PATCH /sessions/:code and the body { "current_position": 2 }. Only the next question is allowed.
- Players read the current question with GET /sessions/:code/question. The correct answer is never sent.
- Players answer with POST /sessions/:code/answers. One answer per player per question. A second try answers 409 ALREADY_ANSWERED.
- Points: a wrong answer gives 0. A right answer gives round(base_points x (1 - elapsed / (2 x time_limit))). The time is measured by the server from the moment the question became current. A right answer always gives between half and all of the base points.
- Completed: a player is completed when they have answered every question of the game's set. The server sets this by itself when the last answer is saved. This is the value /results reports.
- Leaderboard: GET /sessions/:code/leaderboard?limit=10 shows the best scores first. Equal scores share a rank (1, 2, 2, 4).

## How to Run the Tests

Run the test suite:

npm test

Run tests with line and branch coverage:

npm run test:coverage