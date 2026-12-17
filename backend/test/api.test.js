const { describe, test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app, db, skipReason, setupDb, resetDb, closeDb } = require('./helpers');

const TOO_MANY = 'Too many attempts. Try again in a few minutes';
const WRONG = 'Wrong email or password';

function register(email, password = 'right-password') {
  return request(app).post('/api/auth/register').send({ email, password, timezone: 'America/Chicago' });
}

function login(email, password) {
  return request(app).post('/api/auth/login').send({ email, password });
}

async function failLogins(email, times) {
  for (let i = 0; i < times; i += 1) {
    const res = await login(email, 'wrong-password');
    assert.equal(res.status, 401);
    assert.equal(res.body.error, WRONG);
  }
}

describe('login protection', { skip: skipReason }, () => {
  before(setupDb);
  beforeEach(resetDb);
  after(closeDb);

  test('going over the IP limit returns 429', async () => {
    process.env.AUTH_RATE_LIMIT_MAX = '3';
    try {
      for (let i = 0; i < 3; i += 1) {
        assert.equal((await login('nobody@example.com', 'whatever1')).status, 401);
      }
      const res = await login('nobody@example.com', 'whatever1');
      assert.equal(res.status, 429);
      assert.equal(res.body.error, TOO_MANY);

      // Sign up shares the same limit
      assert.equal((await register('someone@example.com')).status, 429);
    } finally {
      process.env.AUTH_RATE_LIMIT_MAX = '1000';
    }
  });

  test('wrong password and unknown email give the same message', async () => {
    await register('a@example.com');
    const wrongPassword = await login('a@example.com', 'wrong-password');
    const unknownEmail = await login('missing@example.com', 'wrong-password');
    assert.equal(wrongPassword.status, 401);
    assert.equal(unknownEmail.status, 401);
    assert.equal(wrongPassword.body.error, WRONG);
    assert.equal(unknownEmail.body.error, WRONG);
  });

  test('5 wrong passwords lock the account and the right password is refused', async () => {
    await register('a@example.com');
    await failLogins('a@example.com', 5);

    const res = await login('a@example.com', 'right-password');
    assert.equal(res.status, 429);
    assert.equal(res.body.error, TOO_MANY);
    assert.equal(res.body.token, undefined);
  });

  test('another account is not affected by a lock', async () => {
    await register('a@example.com');
    await register('b@example.com');
    await failLogins('a@example.com', 5);

    const res = await login('b@example.com', 'right-password');
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
  });

  test('a correct login before 5 tries resets the count', async () => {
    await register('a@example.com');
    await failLogins('a@example.com', 4);
    assert.equal((await login('a@example.com', 'right-password')).status, 200);

    // 4 more wrong tries should not lock it because the count started over
    await failLogins('a@example.com', 4);
    assert.equal((await login('a@example.com', 'right-password')).status, 200);
  });

  test('the lock ends after the time passes', async () => {
    await register('a@example.com');
    await failLogins('a@example.com', 5);
    assert.equal((await login('a@example.com', 'right-password')).status, 429);

    // Pretend the 10 minutes are over
    await db.query("UPDATE users SET locked_until = now() - interval '1 minute' WHERE email = $1", [
      'a@example.com',
    ]);

    assert.equal((await login('a@example.com', 'right-password')).status, 200);
    const { rows } = await db.query('SELECT failed_logins, locked_until FROM users WHERE email = $1', [
      'a@example.com',
    ]);
    assert.equal(rows[0].failed_logins, 0);
    assert.equal(rows[0].locked_until, null);
  });

  test('a wrong password after an old lock ends starts the count again', async () => {
    await register('a@example.com');
    await failLogins('a@example.com', 5);
    await db.query("UPDATE users SET locked_until = now() - interval '1 minute' WHERE email = $1", [
      'a@example.com',
    ]);

    // One wrong try should not lock it again straight away
    await failLogins('a@example.com', 1);
    assert.equal((await login('a@example.com', 'right-password')).status, 200);
  });

  test('the lock works with different capital letters', async () => {
    await register('a@example.com');
    await login('A@example.com', 'wrong-password');
    await login('a@EXAMPLE.com', 'wrong-password');
    await login('A@Example.Com', 'wrong-password');
    await login('a@example.COM', 'wrong-password');
    await login('A@EXAMPLE.COM', 'wrong-password');

    assert.equal((await login('a@example.com', 'right-password')).status, 429);
  });
});
