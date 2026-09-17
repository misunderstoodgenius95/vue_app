import { randomUUID } from 'node:crypto';
import { hashPassword } from '../lib/auth.js';
import { config } from '../config.js';
import { createStore } from './store.js';

const dayOffset = (days, hour, minute = 0) => {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

const stamp = () => new Date().toISOString();
const withStamps = (doc) => ({ createdAt: stamp(), updatedAt: stamp(), ...doc });

/**
 * Demo data so the app is usable the moment it boots.
 * @returns {Record<string, unknown[]>}
 */
export const seedData = () => {
  const plans = [
    {
      id: randomUUID(),
      name: 'Day Pass',
      description: 'Single visit, gym floor access only.',
      priceCents: 1500,
      durationDays: 1,
      classCredits: 0,
      active: true,
    },
    {
      id: randomUUID(),
      name: 'Monthly Standard',
      description: 'Unlimited gym floor plus 8 group classes per month.',
      priceCents: 4900,
      durationDays: 30,
      classCredits: 8,
      active: true,
    },
    {
      id: randomUUID(),
      name: 'Monthly Unlimited',
      description: 'Unlimited gym floor and unlimited group classes.',
      priceCents: 7900,
      durationDays: 30,
      classCredits: 999,
      active: true,
    },
    {
      id: randomUUID(),
      name: 'Annual Unlimited',
      description: 'Twelve months of everything, billed up front.',
      priceCents: 79000,
      durationDays: 365,
      classCredits: 999,
      active: true,
    },
  ].map(withStamps);

  const trainers = [
    {
      id: randomUUID(),
      firstName: 'Nina',
      lastName: 'Okafor',
      email: 'nina@gym.test',
      phone: '+1 555 0111',
      specialties: ['Strength', 'Powerlifting'],
      bio: 'Former national powerlifter, coaches barbell technique.',
      active: true,
    },
    {
      id: randomUUID(),
      firstName: 'Marco',
      lastName: 'Silva',
      email: 'marco@gym.test',
      phone: '+1 555 0112',
      specialties: ['HIIT', 'Conditioning'],
      bio: 'Conditioning specialist with a soft spot for kettlebells.',
      active: true,
    },
    {
      id: randomUUID(),
      firstName: 'Aya',
      lastName: 'Tanaka',
      email: 'aya@gym.test',
      phone: '+1 555 0113',
      specialties: ['Yoga', 'Mobility'],
      bio: 'Teaches vinyasa and mobility work for lifters.',
      active: true,
    },
  ].map(withStamps);

  const members = [
    ['Jordan', 'Reyes', 'jordan.reyes@example.com', '+1 555 0201', 1, 'active'],
    ['Priya', 'Raman', 'priya.raman@example.com', '+1 555 0202', 2, 'active'],
    ['Tom', 'Weber', 'tom.weber@example.com', '+1 555 0203', 1, 'active'],
    ['Elena', 'Costa', 'elena.costa@example.com', '+1 555 0204', 3, 'active'],
    ['Sam', 'Idris', 'sam.idris@example.com', '+1 555 0205', 0, 'paused'],
    ['Hana', 'Lee', 'hana.lee@example.com', '+1 555 0206', 2, 'active'],
    ['Diego', 'Moreno', 'diego.moreno@example.com', '+1 555 0207', 1, 'expired'],
  ].map(([firstName, lastName, email, phone, planIndex, status], index) => {
    const plan = plans[planIndex];
    const joinedAt = dayOffset(-120 + index * 12, 9);
    const start = new Date(joinedAt);
    const end = new Date(start);
    end.setDate(end.getDate() + plan.durationDays);

    return withStamps({
      id: randomUUID(),
      firstName,
      lastName,
      email,
      phone,
      status,
      planId: plan.id,
      joinedAt,
      membershipStart: start.toISOString(),
      membershipEnd: status === 'expired' ? dayOffset(-5, 9) : end.toISOString(),
      notes: '',
    });
  });

  const classes = [
    ['Barbell Basics', 0, 'Strength', 1, 18, 7],
    ['Sunrise HIIT', 1, 'Conditioning', 1, 24, 6],
    ['Vinyasa Flow', 2, 'Yoga', 2, 20, 18],
    ['Deadlift Club', 0, 'Strength', 3, 12, 19],
    ['Kettlebell Circuit', 1, 'Conditioning', 4, 16, 12],
    ['Mobility Reset', 2, 'Mobility', 5, 20, 17],
  ].map(([title, trainerIndex, category, inDays, capacity, hour]) =>
    withStamps({
      id: randomUUID(),
      title,
      description: `${category} session in the main studio.`,
      category,
      trainerId: trainers[trainerIndex].id,
      startsAt: dayOffset(inDays, hour),
      durationMinutes: 60,
      capacity,
      room: inDays % 2 === 0 ? 'Studio A' : 'Studio B',
      status: 'scheduled',
    }),
  );

  const bookings = [
    [0, 0],
    [0, 1],
    [1, 2],
    [1, 3],
    [2, 1],
    [3, 0],
  ].map(([classIndex, memberIndex]) =>
    withStamps({
      id: randomUUID(),
      classId: classes[classIndex].id,
      memberId: members[memberIndex].id,
      status: 'booked',
      bookedAt: stamp(),
    }),
  );

  const checkins = [
    [0, 0],
    [1, 0],
    [3, 0],
    [1, -1],
    [2, -1],
    [5, -2],
    [0, -3],
  ].map(([memberIndex, dayDelta]) =>
    withStamps({
      id: randomUUID(),
      memberId: members[memberIndex].id,
      checkedInAt: dayOffset(dayDelta, 8 + (memberIndex % 6)),
      source: 'front-desk',
    }),
  );

  const users = [
    withStamps({
      id: randomUUID(),
      name: 'Alex Admin',
      email: 'admin@gym.test',
      role: 'admin',
      passwordHash: hashPassword('admin123'),
    }),
    withStamps({
      id: randomUUID(),
      name: 'Robin Front Desk',
      email: 'staff@gym.test',
      role: 'staff',
      passwordHash: hashPassword('staff123'),
    }),
  ];

  return { users, plans, trainers, members, classes, bookings, checkins };
};

// `npm run seed` rewrites the datastore from scratch.
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  const store = createStore({ file: config.dataFile, seed: seedData });
  store.reset(seedData());
  const snapshot = store.snapshot();
  console.log(`[db] seeded ${config.dataFile}`);
  for (const [name, rows] of Object.entries(snapshot)) {
    console.log(`  ${name.padEnd(10)} ${rows.length}`);
  }
  console.log('\nSign in with admin@gym.test / admin123 (or staff@gym.test / staff123)');
}

export default seedData;
