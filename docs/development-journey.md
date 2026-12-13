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

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
