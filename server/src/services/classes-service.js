import { conflict, notFound } from '../lib/errors.js';
import { validate } from '../lib/validate.js';

export const CLASS_STATUSES = ['scheduled', 'cancelled', 'completed'];

const schema = {
  title: { type: 'string', required: true, min: 2, max: 80 },
  description: { type: 'string', max: 500 },
  category: { type: 'string', max: 40, default: 'General' },
  trainerId: { type: 'string', required: true, max: 60 },
  startsAt: { type: 'date', required: true },
  durationMinutes: { type: 'number', required: true, min: 10, max: 300 },
  capacity: { type: 'number', required: true, min: 1, max: 200 },
  room: { type: 'string', max: 60, default: 'Main floor' },
  status: { type: 'enum', values: CLASS_STATUSES, default: 'scheduled' },
};

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createClassesService = (store) => {
  const classes = store.collection('classes');
  const trainers = store.collection('trainers');
  const bookings = store.collection('bookings');
  const members = store.collection('members');

  const getRaw = (id) => {
    const session = classes.byId(id);
    if (!session) throw notFound('Class not found');
    return session;
  };

  const bookedCount = (classId) =>
    bookings.count((booking) => booking.classId === classId && booking.status !== 'cancelled');

  const decorate = (session) => {
    const trainer = trainers.byId(session.trainerId);
    const booked = bookedCount(session.id);
    return {
      ...session,
      endsAt: new Date(
        new Date(session.startsAt).getTime() + session.durationMinutes * 60_000,
      ).toISOString(),
      trainer: trainer
        ? { id: trainer.id, fullName: `${trainer.firstName} ${trainer.lastName}` }
        : null,
      bookedCount: booked,
      spotsLeft: Math.max(session.capacity - booked, 0),
      isFull: booked >= session.capacity,
    };
  };

  const assertTrainerExists = (trainerId) => {
    if (!trainerId) return;
    if (!trainers.byId(trainerId)) throw notFound('That trainer does not exist');
  };

  return {
    decorate,
    getRaw,
    bookedCount,

    list({ from = '', to = '', trainerId = '', category = '', status = '', upcoming = false } = {}) {
      const now = Date.now();
      return classes
        .where((session) => {
          const startsAt = new Date(session.startsAt).getTime();
          if (upcoming && startsAt < now) return false;
          if (from && startsAt < new Date(from).getTime()) return false;
          if (to && startsAt > new Date(to).getTime()) return false;
          if (trainerId && session.trainerId !== trainerId) return false;
          if (category && session.category !== category) return false;
          if (status && session.status !== status) return false;
          return true;
        })
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
        .map(decorate);
    },

    get(id) {
      const session = getRaw(id);
      const roster = bookings
        .where((booking) => booking.classId === id)
        .map((booking) => {
          const member = members.byId(booking.memberId);
          return {
            ...booking,
            member: member
              ? {
                  id: member.id,
                  fullName: `${member.firstName} ${member.lastName}`,
                  email: member.email,
                  status: member.status,
                }
              : null,
          };
        })
        .sort((a, b) => a.bookedAt.localeCompare(b.bookedAt));

      return { ...decorate(session), roster };
    },

    create(payload) {
      const data = validate(payload, schema);
      assertTrainerExists(data.trainerId);
      return decorate(classes.insert(data));
    },

    update(id, payload) {
      const session = getRaw(id);
      const data = validate(payload, schema, { partial: true });
      assertTrainerExists(data.trainerId);

      if (data.capacity !== undefined) {
        const booked = bookedCount(id);
        if (data.capacity < booked) {
          throw conflict(
            `${booked} people are already booked, capacity cannot drop below that.`,
          );
        }
      }

      if (data.status === 'cancelled' && session.status !== 'cancelled') {
        for (const booking of bookings.where(
          (booking) => booking.classId === id && booking.status === 'booked',
        )) {
          bookings.update(booking.id, { status: 'cancelled', cancelledAt: new Date().toISOString() });
        }
      }

      return decorate(classes.update(id, data));
    },

    remove(id) {
      getRaw(id);
      bookings.removeWhere((booking) => booking.classId === id);
      classes.remove(id);
    },
  };
};

export default createClassesService;
