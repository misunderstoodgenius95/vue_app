const startOfDay = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

const dayKey = (date) => startOfDay(date).toISOString().slice(0, 10);

/**
 * Read-only aggregations powering the dashboard.
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createStatsService = (store) => {
  const members = store.collection('members');
  const plans = store.collection('plans');
  const classes = store.collection('classes');
  const bookings = store.collection('bookings');
  const checkins = store.collection('checkins');

  return {
    overview() {
      const now = new Date();
      const today = startOfDay(now);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60_000);

      const allMembers = members.all();
      const activeMembers = allMembers.filter((member) => member.status === 'active');

      // Monthly recurring revenue, normalised from each plan's billing period.
      const monthlyRevenueCents = activeMembers.reduce((total, member) => {
        const plan = plans.byId(member.planId);
        if (!plan || plan.durationDays < 7) return total;
        return total + Math.round((plan.priceCents / plan.durationDays) * 30);
      }, 0);

      const upcomingClasses = classes
        .where(
          (session) =>
            session.status === 'scheduled' &&
            new Date(session.startsAt) >= now &&
            new Date(session.startsAt) <= weekAhead,
        )
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

      const upcomingCapacity = upcomingClasses.reduce((sum, session) => sum + session.capacity, 0);
      const upcomingBooked = upcomingClasses.reduce(
        (sum, session) =>
          sum +
          bookings.count(
            (booking) => booking.classId === session.id && booking.status !== 'cancelled',
          ),
        0,
      );

      // Check-ins per day for the last 7 days, oldest first.
      const attendanceTrend = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today.getTime() - (6 - index) * 24 * 60 * 60_000);
        const key = dayKey(date);
        return {
          date: key,
          count: checkins.count((checkin) => dayKey(new Date(checkin.checkedInAt)) === key),
        };
      });

      return {
        members: {
          total: allMembers.length,
          active: activeMembers.length,
          paused: allMembers.filter((member) => member.status === 'paused').length,
          expired: allMembers.filter((member) => member.status === 'expired').length,
          joinedThisMonth: allMembers.filter(
            (member) => new Date(member.joinedAt) >= monthStart,
          ).length,
        },
        checkins: {
          today: checkins.count((checkin) => new Date(checkin.checkedInAt) >= today),
          last7Days: attendanceTrend.reduce((sum, day) => sum + day.count, 0),
          trend: attendanceTrend,
        },
        classes: {
          upcoming: upcomingClasses.length,
          occupancyRate:
            upcomingCapacity === 0 ? 0 : Math.round((upcomingBooked / upcomingCapacity) * 100),
          nextUp: upcomingClasses.slice(0, 5).map((session) => ({
            id: session.id,
            title: session.title,
            startsAt: session.startsAt,
            room: session.room,
            capacity: session.capacity,
            bookedCount: bookings.count(
              (booking) => booking.classId === session.id && booking.status !== 'cancelled',
            ),
          })),
        },
        revenue: {
          monthlyRecurringCents: monthlyRevenueCents,
          byPlan: plans
            .all()
            .map((plan) => ({
              planId: plan.id,
              name: plan.name,
              memberCount: activeMembers.filter((member) => member.planId === plan.id).length,
            }))
            .sort((a, b) => b.memberCount - a.memberCount),
        },
      };
    },
  };
};

export default createStatsService;
