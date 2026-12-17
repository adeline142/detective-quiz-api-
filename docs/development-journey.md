# Development journey: Detective Quiz API

Student: Adeline D. Rodriguez · Section: 3-2 · Group: Team 3

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: Dec 5 to Dec 13, 2026 · Time spent: 6 hours
- Goal: Let a person register and log in with a password, receive a token, and protect the admin-only endpoints.
- What I built: a 'password_hash' column and demo-password seeder; 'POST /auth/register', 'POST /auth/login', 'GET /auth/me'; 'GET /users' and 'PATCH /users/:id/role' for ADMIN only; validators, service, controller and routes for both; a Postman collection with a login folder and 73 requests.
- Evidence: https://github.com/adeline142/detective-quiz-api-/pull/4 · 5d34a7c (password_hash migration) · dec2582 (register and login service) · 9d0e656 (fix for the users rouote)
- Problem I hit: The API that didn't start because of the missing ./ in require('user.routes') · The auth.services.js
- How I solved it: I try npm run check and it says the API didn't start. · and the timeout 5 node src/server.js that shows the real error.
- Decision I made and why: The register endpoint never reads a role from the request. The validator has no rule for role, the controller keeps only the fields that passed validation (matchedData), and the service always saves the new account as PLAYER. I did this because if the API trusted the body, anyone could send "role": "ADMIN" and make themselves an administrator. Now only an existing admin can change a role, through PATCH /users/:id/role. The cost is that the first admin and every host must be created or promoted by someone else, so a new host cannot sign up by themselves.
I tested it with a Postman request that sends "role": "ADMIN" and checks that the new account comes back as PLAYER.
- Changes to my design set: The users table now has a password_hash column (60 characters, bcrypt). The endpoint table has five new endpoints. (Data dictionary and endpoint table will be updated in M5/M6.)
- What I would explain to a classmate: A hash keeps your password safe in the database, because no one can read the real password from it. A token is your proof that you already logged in.
## M2 · The question bank
Dates worked: Dec 16 to Dec 17, 2026 · Time spent: 6 hours
Goal: Let a host save quiz questions with their choices, and let people list, search and open them in pages.
What I built: a 'choices' table and new columns on 'questions', 'question_sets' and 'game_sessions'; 'GET /question-sets' with paging, sorting and search; 'GET /question-sets/:id?include=questions'; create, list, edit and delete for questions inside a set; 'PUT /question-sets/:id/cover' to upload a cover picture; a Postman folder "02 Question bank" (the collection now has 123 requests).
Evidence: https://github.com/adeline142/detective-quiz-api-/pull/5 · be39ff0 (include=questions with eager loading) · 3dcd736 (cover upload with safe file checks) · c04852a (Postman question bank tests)
Problem I hit: After I added paging, the old Postman test "200 list my question sets" failed with ".map is not a function". Only line I was red in npm run check.
How I solved it: I read the error and saw that the list is now inside "data" ({ data, meta }), not a plain array like before. My test still treated the response as an array. I changed the test to use .data.map and ran npm run check again. It passed.
Decision I made and why: A question set that a game is already using cannot be edited or deleted (409 QUESTION_SET_IN_USE). I did this because changing the questions in the middle of a game would break the scores. The cost is that a host must make a new set to change it. I tested it with a Postman request on the locked demo set.
Changes to my design set: New 'choices' table. 'questions' now has set_id, position, time_limit_seconds and base_points. 'question_sets' has a 'picture' column. 'game_sessions' has set_id. (Data dictionary and endpoint table will be updated in M5/M6.)
What I would explain to a classmate: Paging means the API sends a small part of a long list at a time, so it stays fast. Saving a question and its choices in one transaction means both are saved or none is, so there is never a question without its answers.

## M3 · Gameplay
Dates: Dec 17

Time spent: 5 hours

Goal: Let players play a full game. They read a question, answer it, get points, and see the leaderboard.

What I built: I added an answers table, and current_position and question_started_at for games. Players can read the current question, and the right answer is never sent. Players can answer, and the server gives points and keeps the score. The host moves to the next question with PATCH. There is a leaderboard where equal scores share the same rank. I also added a Postman folder that plays a whole game, and a seed with answers.

Evidence: PR link (I will add it after I open the PR). Commits 10166f9, d583786, 83b2558, a95a6d9, 176c51e, 98eb740.

Problem I hit: After I added the answers table, the check said Every table has seed rows failed, because the answers table was empty.

How I solved it: I looked at my seeders. The finished game used a set with no questions, so I moved it to Case File 1. Then I wrote a new seeder with answers for the three players who finished. The check went green.

Decision: A player is completed when they answered every question of the game. The server sets it when the last answer is saved.

Changes to my design set: I added the answers table. Games now have current_position and question_started_at. A game uses a question set through set_id.

What I would explain to a classmate: When a player answers, the server checks that it is the current question and that the player did not answer it before. Then it saves the answer and adds the points to the score in one transaction, so both happen or neither does.

## M4 · Automated tests and server preparation
Time spent: 3 hours

Goal: Reach at least 15 passing automated tests and 60%+ line coverage for M4, document how to run tests in README.md, and record the M4 development journey entry.

What I built: Added unit tests for auth, player, session, question-set, and gameplay services, reached 29 passing tests across 7 test suites with 60.89% line coverage on All files, and added test execution instructions to README.md.

Evidence: PR link (I will add it after opening the PR). Commits c899a17 (and follow-up M4 journey commit).

Problem I hit: My player service test threw a ReferenceError from a stray word at the end of the file, and initial line coverage sat below 60% before adding service unit tests.

How I solved it: Removed the stray line in player.service.test.js and added unit tests covering session, auth, and gameplay services, bringing line coverage to 60.89%.

Decision: Mocked repository and helper modules in service unit tests so business logic and error branches run fast and deterministically.

Changes to my design set: Added unit test files under tests/unit/ and documented npm test and npm run test:coverage in README.md.

What I would explain to a classmate: Unit tests verify service rules and error codes by mocking repositories so we can test invalid choices, duplicate accounts, and session states without relying on live database state for every branch.

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
