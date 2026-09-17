import { conflict, notFound } from '../lib/errors.js';
import { validate } from '../lib/validate.js';

export const MEMBER_STATUSES = ['active', 'paused', 'expired', 'cancelled'];

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const schema = {
  firstName: { type: 'string', required: true, min: 1, max: 60 },
  lastName: { type: 'string', required: true, min: 1, max: 60 },
  email: { type: 'string', required: true, max: 120, pattern: EMAIL_PATTERN },
  phone: { type: 'string', max: 30 },
  status: { type: 'enum', values: MEMBER_STATUSES, default: 'active' },
  planId: { type: 'string', max: 60 },
  joinedAt: { type: 'date' },
  membershipStart: { type: 'date' },
  membershipEnd: { type: 'date' },
  notes: { type: 'string', max: 2000 },
};

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createMembersService = (store) => {
  const members = store.collection('members');
  const plans = store.collection('plans');
  const bookings = store.collection('bookings');
  const checkins = store.collection('checkins');

  const assertPlanExists = (planId) => {
    if (!planId) return;
    if (!plans.byId(planId)) throw notFound('That membership plan no longer exists');
  };

  const assertEmailIsFree = (email, exceptId) => {
    const taken = members.find(
      (member) => member.email.toLowerCase() === email.toLowerCase() && member.id !== exceptId,
    );
    if (taken) throw conflict('Another member already uses that email address');
  };

  /** Members carry their plan inline so the UI needs a single request. */
  const decorate = (member) => ({
    ...member,
    fullName: `${member.firstName} ${member.lastName}`,
    plan: member.planId ? plans.byId(member.planId) : null,
  });

  const getRaw = (id) => {
    const member = members.byId(id);
    if (!member) throw notFound('Member not found');
    return member;
  };

  return {
    list({ q = '', status = '', planId = '', page = 1, pageSize = 25 } = {}) {
      const needle = q.trim().toLowerCase();
      const filtered = members
        .where((member) => {
          if (status && member.status !== status) return false;
          if (planId && member.planId !== planId) return false;
          if (!needle) return true;
          return [member.firstName, member.lastName, member.email, member.phone]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(needle));
        })
        .sort((a, b) => a.lastName.localeCompare(b.lastName));

      const start = (page - 1) * pageSize;
      return {
        items: filtered.slice(start, start + pageSize).map(decorate),
        total: filtered.length,
        page,
        pageSize,
      };
    },

    get(id) {
      const member = getRaw(id);
      const memberBookings = bookings
        .where((booking) => booking.memberId === id)
        .sort((a, b) => b.bookedAt.localeCompare(a.bookedAt));
      const memberCheckins = checkins
        .where((checkin) => checkin.memberId === id)
        .sort((a, b) => b.checkedInAt.localeCompare(a.checkedInAt));

      return {
        ...decorate(member),
        bookings: memberBookings,
        checkins: memberCheckins.slice(0, 20),
        stats: {
          totalVisits: memberCheckins.length,
          upcomingBookings: memberBookings.filter((booking) => booking.status === 'booked').length,
        },
      };
    },

    create(payload) {
      const data = validate(payload, schema);
      assertEmailIsFree(data.email);
      assertPlanExists(data.planId);

      const joinedAt = data.joinedAt ?? new Date().toISOString();
      return decorate(
        members.insert({
          ...data,
          joinedAt,
          membershipStart: data.membershipStart ?? joinedAt,
        }),
      );
    },

    update(id, payload) {
      getRaw(id);
      const data = validate(payload, schema, { partial: true });
      if (data.email) assertEmailIsFree(data.email, id);
      if (data.planId) assertPlanExists(data.planId);
      return decorate(members.update(id, data));
    },

    remove(id) {
      getRaw(id);
      bookings.removeWhere((booking) => booking.memberId === id);
      checkins.removeWhere((checkin) => checkin.memberId === id);
      members.remove(id);
    },
  };
};

export default createMembersService;
