import { conflict, notFound, badRequest } from '../lib/errors.js';

export const BOOKING_STATUSES = ['booked', 'attended', 'no-show', 'cancelled'];

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createBookingsService = (store) => {
  const bookings = store.collection('bookings');
  const classes = store.collection('classes');
  const members = store.collection('members');

  const decorate = (booking) => {
    const session = classes.byId(booking.classId);
    const member = members.byId(booking.memberId);
    return {
      ...booking,
      class: session
        ? {
            id: session.id,
            title: session.title,
            startsAt: session.startsAt,
            room: session.room,
            status: session.status,
          }
        : null,
      member: member
        ? { id: member.id, fullName: `${member.firstName} ${member.lastName}`, email: member.email }
        : null,
    };
  };

  const getRaw = (id) => {
    const booking = bookings.byId(id);
    if (!booking) throw notFound('Booking not found');
    return booking;
  };

  return {
    list({ classId = '', memberId = '', status = '', upcoming = false } = {}) {
      const now = Date.now();
      return bookings
        .where((booking) => {
          if (classId && booking.classId !== classId) return false;
          if (memberId && booking.memberId !== memberId) return false;
          if (status && booking.status !== status) return false;
          if (upcoming) {
            const session = classes.byId(booking.classId);
            if (!session || new Date(session.startsAt).getTime() < now) return false;
          }
          return true;
        })
        .map(decorate)
        .sort((a, b) => (a.class?.startsAt ?? '').localeCompare(b.class?.startsAt ?? ''));
    },

    /**
     * Books a member onto a class. Enforces capacity, duplicates, membership
     * status and the class start time.
     */
    create({ classId, memberId }) {
      if (!classId || !memberId) throw badRequest('classId and memberId are both required');

      const session = classes.byId(classId);
      if (!session) throw notFound('Class not found');
      const member = members.byId(memberId);
      if (!member) throw notFound('Member not found');

      if (session.status !== 'scheduled') throw conflict('That class is not open for bookings');
      if (new Date(session.startsAt).getTime() < Date.now()) {
        throw conflict('That class has already started');
      }
      if (member.status !== 'active') {
        throw conflict(`${member.firstName}'s membership is ${member.status}, so they cannot book`);
      }

      const existing = bookings.find(
        (booking) =>
          booking.classId === classId &&
          booking.memberId === memberId &&
          booking.status !== 'cancelled',
      );
      if (existing) throw conflict('That member is already booked onto this class');

      const booked = bookings.count(
        (booking) => booking.classId === classId && booking.status !== 'cancelled',
      );
      if (booked >= session.capacity) throw conflict('That class is fully booked');

      return decorate(
        bookings.insert({
          classId,
          memberId,
          status: 'booked',
          bookedAt: new Date().toISOString(),
        }),
      );
    },

    /**
     * @param {string} id
     * @param {'booked'|'attended'|'no-show'|'cancelled'} status
     */
    setStatus(id, status) {
      getRaw(id);
      if (!BOOKING_STATUSES.includes(status)) {
        throw badRequest(`status must be one of: ${BOOKING_STATUSES.join(', ')}`);
      }
      const patch = { status };
      if (status === 'cancelled') patch.cancelledAt = new Date().toISOString();
      if (status === 'attended') patch.attendedAt = new Date().toISOString();
      return decorate(bookings.update(id, patch));
    },

    cancel(id) {
      const booking = getRaw(id);
      if (booking.status === 'cancelled') return decorate(booking);
      return decorate(
        bookings.update(id, { status: 'cancelled', cancelledAt: new Date().toISOString() }),
      );
    },

    remove(id) {
      getRaw(id);
      bookings.remove(id);
    },
  };
};

export default createBookingsService;
