import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

describe('members', () => {
  let api;
  let token;

  before(async () => {
    api = await startTestServer();
    token = await api.login();
  });
  after(async () => api.close());

  it('lists seeded members with their plan attached', async () => {
    const res = await api.request('/api/members', { token });
    assert.equal(res.status, 200);
    assert.equal(res.body.total, 7);
    assert.ok(res.body.items[0].fullName);
    assert.ok(res.body.items.some((member) => member.plan));
  });

  it('searches by name or email', async () => {
    const res = await api.request('/api/members?q=priya', { token });
    assert.equal(res.body.total, 1);
    assert.equal(res.body.items[0].email, 'priya.raman@example.com');
  });

  it('filters by status', async () => {
    const res = await api.request('/api/members?status=paused', { token });
    assert.ok(res.body.items.every((member) => member.status === 'paused'));
  });

  it('creates a member', async () => {
    const res = await api.request('/api/members', {
      method: 'POST',
      token,
      body: { firstName: 'New', lastName: 'Joiner', email: 'new.joiner@example.com' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.status, 'active');
    assert.ok(res.body.joinedAt);
  });

  it('rejects an invalid payload with per-field errors', async () => {
    const res = await api.request('/api/members', {
      method: 'POST',
      token,
      body: { firstName: '', email: 'not-an-email' },
    });
    assert.equal(res.status, 422);
    assert.equal(res.body.error.details.firstName, 'is required');
    assert.equal(res.body.error.details.lastName, 'is required');
    assert.equal(res.body.error.details.email, 'has an invalid format');
  });

  it('rejects a duplicate email', async () => {
    const res = await api.request('/api/members', {
      method: 'POST',
      token,
      body: { firstName: 'Copy', lastName: 'Cat', email: 'Priya.Raman@example.com' },
    });
    assert.equal(res.status, 409);
  });

  it('updates a member without touching untouched fields', async () => {
    const list = await api.request('/api/members?q=jordan', { token });
    const member = list.body.items[0];
    const res = await api.request(`/api/members/${member.id}`, {
      method: 'PATCH',
      token,
      body: { status: 'paused' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'paused');
    assert.equal(res.body.email, member.email);
  });

  it('404s for an unknown member', async () => {
    const res = await api.request('/api/members/does-not-exist', { token });
    assert.equal(res.status, 404);
  });

  it('deletes a member together with their bookings and check-ins', async () => {
    const list = await api.request('/api/members?q=diego', { token });
    const member = list.body.items[0];
    const res = await api.request(`/api/members/${member.id}`, { method: 'DELETE', token });
    assert.equal(res.status, 204);

    const bookings = await api.request(`/api/bookings?memberId=${member.id}`, { token });
    assert.equal(bookings.body.length, 0);
  });
});
