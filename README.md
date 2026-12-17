# Pixel Garden

A habit tracker where a pixel garden grows when you keep your habits and dies when you stop.

Built with Node.js, Express and PostgreSQL.

## How the garden works

Each habit is a plant. Doing a habit grows its plant through five stages: seed, sprout, small plant, bud and bloom.

| Mode | What happens when you miss days |
| --- | --- |
| Easy | The plant wilts but never dies. Growth is based on every day you ever did it |
| Medium | The plant wilts after 1 missed day and dies after 3. It comes back as a sprout when you do it again |
| Hard | Missing one day on any habit wipes the whole garden and everything starts over |

Today never counts as a missed day because there is still time to do it. "Today" uses the user's own time zone.

## Setup

You need Node 20 or newer and PostgreSQL.

1. Go into the backend folder and install packages

   ```
   cd backend
   npm install
   ```

2. Create a database

   ```
   createdb pixel_garden
   ```

3. Copy `backend/.env.example` to `backend/.env` and fill in your database URL and a long random `JWT_SECRET`

4. Create the tables

   ```
   npm run db:init
   ```

5. Start the server

   ```
   npm run dev
   ```

6. Open http://localhost:3000 (the server also serves the frontend)

Run the tests with `npm test` from the `backend` folder.

The API tests need their own database because they wipe it before every test. Make one with `createdb pixel_garden_test` and set `TEST_DATABASE_URL` in `backend/.env` to point at it. Without it the API tests are skipped and only the garden rule tests run.

## Environment variables

Set these in `backend/.env`. See `backend/.env.example`.

| Variable | What it does |
| --- | --- |
| DATABASE_URL | The PostgreSQL database the app uses |
| JWT_SECRET | Long random string used to sign login tokens |
| PORT | Port to run on. Defaults to 3000 |
| AUTH_RATE_LIMIT_MAX | Login and sign up requests allowed per IP in each window. Defaults to 20 |
| AUTH_RATE_LIMIT_WINDOW_MINUTES | Length of that window in minutes. Defaults to 15 |
| TEST_DATABASE_URL | Separate database for the API tests. Never use your real one |

## Login protection

There are two layers, like most sites use.

- **Per IP:** each IP address gets 20 login and sign up requests every 15 minutes. After that it gets a 429 error until the window resets
- **Per account:** 5 wrong passwords in a row lock that account for 10 minutes, even if the right password is used. A correct login before then resets the count. Emails are lowercased first so `A@x.com` and `a@x.com` are the same account

Both return `Too many attempts. Try again in a few minutes`. A wrong password and an unknown email both return `Wrong email or password`.

The IP counts live in the server's memory. They reset when the server restarts and aren't shared between servers.

## API

All routes except auth need an `Authorization: Bearer <token>` header.

| Method | Route | What it does |
| --- | --- | --- |
| POST | /api/auth/register | Make an account. Body: email, password, timezone |
| POST | /api/auth/login | Log in. Body: email, password |
| GET | /api/me | Get your email, mode and time zone |
| PATCH | /api/me | Change mode or time zone |
| GET | /api/habits | List your habits |
| POST | /api/habits | Add a habit. Body: name |
| DELETE | /api/habits/:id | Delete a habit |
| POST | /api/habits/:id/checkin | Mark a habit done today |
| DELETE | /api/habits/:id/checkin | Undo today's check in |
| GET | /api/garden | Get every plant with its stage, health and streak |

## Project layout

```
backend/
  db/schema.sql        database tables
  scripts/init-db.js   creates the tables
  src/server.js        starts the app
  src/garden.js        the garden rules (no database so it's easy to test)
  src/dates.js         date helpers
  src/routes/          API routes
  test/                unit and API tests
frontend/
  index.html           plain HTML page for testing
  app.js               talks to the API
```

## To do

### Phase 1: Backend basics
- [x] Database tables for users habits and check ins
- [x] Sign up and log in with hashed passwords
- [x] Add, list and delete habits
- [x] Mark a habit done and undo it
- [x] Garden rules for easy, medium and hard
- [x] Unit tests for the garden rules
- [ ] Run it locally and try every route
- [ ] Rename a habit
- [x] Tests for the login protection (supertest plus a test database)
- [ ] Tests for the other API routes
- [x] Rate limit the login route

### Phase 2: Deploy early
- [ ] Push to GitHub
- [ ] Set up a billing alert on AWS before anything else
- [ ] Deploy the server (Elastic Beanstalk or EC2)
- [ ] Set up the database (RDS PostgreSQL)
- [ ] Keep secrets in environment variables, not in the code

### Phase 3: Stats page (data science part)
- [ ] Completion rate per habit
- [ ] Longest streak per habit
- [ ] Chart of habits done over time
- [ ] Which day of the week gets missed the most

### Phase 4: Make it fun
- [ ] Pick a pixel art pack and palette (keep a credits list)
- [ ] Draw sprout, wilted and dead versions of plants
- [ ] Garden scene that shows each plant's stage
- [ ] Day and night mode
- [ ] Sound effects with a mute button
- [ ] Garden buddy mascot that reacts to how you're doing
