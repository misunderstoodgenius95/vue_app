import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

describe('auth', () => {
  let api;

  before(async () => {
    api = await startTestServer();
  });
  after(async () => api.close());

  it('issues a token for valid credentials', async () => {
    const res = await api.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@gym.test', password: 'admin123' },
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'admin');
    assert.equal(res.body.user.passwordHash, undefined);
  });

  it('rejects a wrong password without revealing which field failed', async () => {
    const res = await api.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@gym.test', password: 'nope' },
    });
    assert.equal(res.status, 401);
    assert.match(res.body.error.message, /incorrect/i);
  });

  it('protects endpoints without a bearer token', async () => {
    const res = await api.request('/api/members');
    assert.equal(res.status, 401);
  });

  it('rejects a tampered token', async () => {
    const token = await api.login();
    const res = await api.request('/api/auth/me', { token: `${token}x` });
    assert.equal(res.status, 401);
  });

  it('returns the signed-in user', async () => {
    const token = await api.login();
    const res = await api.request('/api/auth/me', { token });
    assert.equal(res.status, 200);
    assert.equal(res.body.email, 'admin@gym.test');
  });

  it('keeps destructive routes admin only', async () => {
    const staffToken = await api.login('staff@gym.test', 'staff123');
    const list = await api.request('/api/members', { token: staffToken });
    const memberId = list.body.items[0].id;
    const res = await api.request(`/api/members/${memberId}`, {
      method: 'DELETE',
      token: staffToken,
    });
    assert.equal(res.status, 401);
  });
});
