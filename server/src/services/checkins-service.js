import { conflict, notFound } from '../lib/errors.js';

const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createCheckinsService = (store) => {
  const checkins = store.collection('checkins');
  const members = store.collection('members');

  const decorate = (checkin) => {
    const member = members.byId(checkin.memberId);
    return {
      ...checkin,
      member: member
        ? {
            id: member.id,
            fullName: `${member.firstName} ${member.lastName}`,
            email: member.email,
            status: member.status,
          }
        : null,
    };
  };

  return {
    list({ memberId = '', from = '', to = '', today = false, limit = 100 } = {}) {
      const fromTime = today ? startOfDay(new Date()).getTime() : from ? new Date(from).getTime() : null;
      const toTime = to ? new Date(to).getTime() : null;

      return checkins
        .where((checkin) => {
          if (memberId && checkin.memberId !== memberId) return false;
          const at = new Date(checkin.checkedInAt).getTime();
          if (fromTime !== null && at < fromTime) return false;
          if (toTime !== null && at > toTime) return false;
          return true;
        })
        .sort((a, b) => b.checkedInAt.localeCompare(a.checkedInAt))
        .slice(0, limit)
        .map(decorate);
    },

    /**
     * Records a gym entry. Blocks members whose membership is not active and
     * silently returns the existing record when someone scans twice in a row.
     */
    create({ memberId, source = 'front-desk' }) {
      const member = members.byId(memberId);
      if (!member) throw notFound('Member not found');
      if (member.status !== 'active') {
        throw conflict(`${member.firstName}'s membership is ${member.status}. Check the front desk.`);
      }

      const fiveMinutesAgo = Date.now() - 5 * 60_000;
      const recent = checkins.find(
        (checkin) =>
          checkin.memberId === memberId && new Date(checkin.checkedInAt).getTime() > fiveMinutesAgo,
      );
      if (recent) return decorate(recent);

      return decorate(
        checkins.insert({ memberId, checkedInAt: new Date().toISOString(), source }),
      );
    },

    remove(id) {
      if (!checkins.byId(id)) throw notFound('Check-in not found');
      checkins.remove(id);
    },
  };
};

export default createCheckinsService;
