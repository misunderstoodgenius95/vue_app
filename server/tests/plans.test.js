import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

describe('plans and trainers', () => {
  let api;
  let token;

  before(async () => {
    api = await startTestServer();
    token = await api.login();
  });
  after(async () => api.close());

  it('lists plans cheapest first with member counts', async () => {
    const res = await api.request('/api/plans', { token });
    assert.equal(res.status, 200);
    const prices = res.body.map((plan) => plan.priceCents);
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
    assert.ok(res.body.every((plan) => typeof plan.memberCount === 'number'));
  });

  it('creates a plan and rejects a duplicate name', async () => {
    const payload = { name: 'Student Monthly', priceCents: 2900, durationDays: 30 };
    const first = await api.request('/api/plans', { method: 'POST', token, body: payload });
    assert.equal(first.status, 201);

    const duplicate = await api.request('/api/plans', {
      method: 'POST',
      token,
      body: { ...payload, name: 'student monthly' },
    });
    assert.equal(duplicate.status, 409);
  });

  it('refuses to delete a plan that members are on', async () => {
    const plans = (await api.request('/api/plans', { token })).body;
    const inUse = plans.find((plan) => plan.memberCount > 0);
    const res = await api.request(`/api/plans/${inUse.id}`, { method: 'DELETE', token });
    assert.equal(res.status, 409);
    assert.match(res.body.error.message, /still use this plan/i);
  });

  it('deletes an unused plan', async () => {
    const created = (
      await api.request('/api/plans', {
        method: 'POST',
        token,
        body: { name: 'Temporary Pass', priceCents: 1000, durationDays: 7 },
      })
    ).body;
    const res = await api.request(`/api/plans/${created.id}`, { method: 'DELETE', token });
    assert.equal(res.status, 204);
    assert.equal((await api.request(`/api/plans/${created.id}`, { token })).status, 404);
  });

  it('refuses to delete a trainer who still leads classes', async () => {
    const trainers = (await api.request('/api/trainers', { token })).body;
    const busy = trainers.find((trainer) => trainer.classCount > 0);
    const res = await api.request(`/api/trainers/${busy.id}`, { method: 'DELETE', token });
    assert.equal(res.status, 409);
  });

  it('validates plan fields', async () => {
    const res = await api.request('/api/plans', {
      method: 'POST',
      token,
      body: { name: 'X', priceCents: -5, durationDays: 0 },
    });
    assert.equal(res.status, 422);
    assert.ok(res.body.error.details.name);
    assert.ok(res.body.error.details.priceCents);
    assert.ok(res.body.error.details.durationDays);
  });
});
