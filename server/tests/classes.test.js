import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

const inHours = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();

describe('classes and bookings', () => {
  let api;
  let token;
  let trainerId;
  let activeMemberId;

  before(async () => {
    api = await startTestServer();
    token = await api.login();
  });
  after(async () => api.close());

  beforeEach(async () => {
    const trainers = await api.request('/api/trainers', { token });
    trainerId = trainers.body[0].id;
    const members = await api.request('/api/members?status=active', { token });
    activeMemberId = members.body.items[0].id;
  });

  const createClass = (overrides = {}) =>
    api.request('/api/classes', {
      method: 'POST',
      token,
      body: {
        title: 'Test Session',
        trainerId,
        startsAt: inHours(24),
        durationMinutes: 45,
        capacity: 2,
        ...overrides,
      },
    });

  it('creates a class and derives its end time and free spots', async () => {
    const res = await createClass();
    assert.equal(res.status, 201);
    assert.equal(res.body.spotsLeft, 2);
    assert.equal(res.body.bookedCount, 0);
    assert.equal(
      new Date(res.body.endsAt).getTime() - new Date(res.body.startsAt).getTime(),
      45 * 60_000,
    );
  });

  it('refuses a class for an unknown trainer', async () => {
    const res = await createClass({ trainerId: 'ghost' });
    assert.equal(res.status, 404);
  });

  it('only returns upcoming classes when asked', async () => {
    await createClass({ title: 'Yesterday', startsAt: inHours(-48) });
    const res = await api.request('/api/classes?upcoming=true', { token });
    assert.ok(res.body.every((session) => new Date(session.startsAt) >= new Date()));
    assert.ok(!res.body.some((session) => session.title === 'Yesterday'));
  });

  it('books a member onto a class and tracks remaining spots', async () => {
    const session = (await createClass()).body;
    const res = await api.request(`/api/classes/${session.id}/bookings`, {
      method: 'POST',
      token,
      body: { memberId: activeMemberId },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.status, 'booked');

    const refreshed = await api.request(`/api/classes/${session.id}`, { token });
    assert.equal(refreshed.body.bookedCount, 1);
    assert.equal(refreshed.body.spotsLeft, 1);
    assert.equal(refreshed.body.roster.length, 1);
  });

  it('refuses a duplicate booking', async () => {
    const session = (await createClass()).body;
    const book = () =>
      api.request('/api/bookings', {
        method: 'POST',
        token,
        body: { classId: session.id, memberId: activeMemberId },
      });
    assert.equal((await book()).status, 201);
    const second = await book();
    assert.equal(second.status, 409);
    assert.match(second.body.error.message, /already booked/i);
  });

  it('refuses bookings once capacity is reached', async () => {
    const session = (await createClass({ capacity: 1 })).body;
    const members = (await api.request('/api/members?status=active', { token })).body.items;

    const first = await api.request('/api/bookings', {
      method: 'POST',
      token,
      body: { classId: session.id, memberId: members[0].id },
    });
    assert.equal(first.status, 201);

    const second = await api.request('/api/bookings', {
      method: 'POST',
      token,
      body: { classId: session.id, memberId: members[1].id },
    });
    assert.equal(second.status, 409);
    assert.match(second.body.error.message, /fully booked/i);
  });

  it('refuses bookings for a class that already started', async () => {
    const session = (await createClass({ startsAt: inHours(-2) })).body;
    const res = await api.request('/api/bookings', {
      method: 'POST',
      token,
      body: { classId: session.id, memberId: activeMemberId },
    });
    assert.equal(res.status, 409);
    assert.match(res.body.error.message, /already started/i);
  });

  it('refuses bookings for members who are not active', async () => {
    const paused = (await api.request('/api/members?status=paused', { token })).body.items[0];
    const session = (await createClass()).body;
    const res = await api.request('/api/bookings', {
      method: 'POST',
      token,
      body: { classId: session.id, memberId: paused.id },
    });
    assert.equal(res.status, 409);
  });

  it('frees a spot when a booking is cancelled', async () => {
    const session = (await createClass({ capacity: 1 })).body;
    const booking = (
      await api.request('/api/bookings', {
        method: 'POST',
        token,
        body: { classId: session.id, memberId: activeMemberId },
      })
    ).body;

    const cancelled = await api.request(`/api/bookings/${booking.id}`, {
      method: 'DELETE',
      token,
    });
    assert.equal(cancelled.body.status, 'cancelled');

    const refreshed = await api.request(`/api/classes/${session.id}`, { token });
    assert.equal(refreshed.body.spotsLeft, 1);
    assert.equal(refreshed.body.isFull, false);
  });

  it('marks attendance', async () => {
    const session = (await createClass()).body;
    const booking = (
      await api.request('/api/bookings', {
        method: 'POST',
        token,
        body: { classId: session.id, memberId: activeMemberId },
      })
    ).body;

    const res = await api.request(`/api/bookings/${booking.id}`, {
      method: 'PATCH',
      token,
      body: { status: 'attended' },
    });
    assert.equal(res.body.status, 'attended');
    assert.ok(res.body.attendedAt);
  });

  it('cancels every booking when the class is cancelled', async () => {
    const session = (await createClass()).body;
    await api.request('/api/bookings', {
      method: 'POST',
      token,
      body: { classId: session.id, memberId: activeMemberId },
    });

    await api.request(`/api/classes/${session.id}`, {
      method: 'PATCH',
      token,
      body: { status: 'cancelled' },
    });

    const refreshed = await api.request(`/api/classes/${session.id}`, { token });
    assert.ok(refreshed.body.roster.every((booking) => booking.status === 'cancelled'));
    assert.equal(refreshed.body.bookedCount, 0);
  });

  it('refuses to shrink capacity below the number of bookings', async () => {
    const session = (await createClass({ capacity: 3 })).body;
    const members = (await api.request('/api/members?status=active', { token })).body.items;
    for (const member of members.slice(0, 2)) {
      const booked = await api.request('/api/bookings', {
        method: 'POST',
        token,
        body: { classId: session.id, memberId: member.id },
      });
      assert.equal(booked.status, 201);
    }

    const res = await api.request(`/api/classes/${session.id}`, {
      method: 'PATCH',
      token,
      body: { capacity: 1 },
    });
    assert.equal(res.status, 409);
    assert.match(res.body.error.message, /already booked/i);
  });
});
