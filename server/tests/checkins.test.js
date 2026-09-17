import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

describe('check-ins and dashboard stats', () => {
  let api;
  let token;

  before(async () => {
    api = await startTestServer();
    token = await api.login();
  });
  after(async () => api.close());

  const activeMember = async () => {
    const res = await api.request('/api/members?status=active', { token });
    return res.body.items[0];
  };

  it('records a check-in for an active member', async () => {
    const member = await activeMember();
    const res = await api.request('/api/checkins', {
      method: 'POST',
      token,
      body: { memberId: member.id },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.member.id, member.id);
    assert.ok(res.body.checkedInAt);
  });

  it('is idempotent within a five minute window', async () => {
    const member = await activeMember();
    const first = await api.request('/api/checkins', {
      method: 'POST',
      token,
      body: { memberId: member.id },
    });
    const second = await api.request('/api/checkins', {
      method: 'POST',
      token,
      body: { memberId: member.id },
    });
    assert.equal(second.body.id, first.body.id);
  });

  it('blocks check-ins for expired memberships', async () => {
    const expired = (await api.request('/api/members?status=expired', { token })).body.items[0];
    const res = await api.request('/api/checkins', {
      method: 'POST',
      token,
      body: { memberId: expired.id },
    });
    assert.equal(res.status, 409);
    assert.match(res.body.error.message, /expired/i);
  });

  it('404s when checking in someone who does not exist', async () => {
    const res = await api.request('/api/checkins', {
      method: 'POST',
      token,
      body: { memberId: 'ghost' },
    });
    assert.equal(res.status, 404);
  });

  it("lists today's check-ins newest first", async () => {
    const res = await api.request('/api/checkins?today=true', { token });
    assert.equal(res.status, 200);
    const times = res.body.map((checkin) => checkin.checkedInAt);
    assert.deepEqual(times, [...times].sort().reverse());
  });

  it('summarises the gym on the dashboard endpoint', async () => {
    const res = await api.request('/api/stats/overview', { token });
    assert.equal(res.status, 200);

    const { members, checkins, classes, revenue } = res.body;
    assert.equal(members.total, 7);
    assert.ok(members.active > 0);
    assert.equal(checkins.trend.length, 7);
    assert.ok(checkins.today >= 1);
    assert.ok(classes.occupancyRate >= 0 && classes.occupancyRate <= 100);
    assert.ok(revenue.monthlyRecurringCents > 0);
    assert.ok(revenue.byPlan.length > 0);
  });

  it('excludes day passes from recurring revenue', async () => {
    const plans = (await api.request('/api/plans', { token })).body;
    const dayPass = plans.find((plan) => plan.durationDays === 1);
    assert.ok(dayPass, 'seed data should contain a day pass');

    const before = (await api.request('/api/stats/overview', { token })).body.revenue
      .monthlyRecurringCents;
    const created = await api.request('/api/members', {
      method: 'POST',
      token,
      body: {
        firstName: 'Drop',
        lastName: 'In',
        email: 'drop.in@example.com',
        planId: dayPass.id,
      },
    });
    assert.equal(created.status, 201);

    const after = (await api.request('/api/stats/overview', { token })).body.revenue
      .monthlyRecurringCents;
    assert.equal(after, before);
  });
});
