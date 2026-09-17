import { createAuthService } from './auth-service.js';
import { createMembersService } from './members-service.js';
import { createPlansService } from './plans-service.js';
import { createTrainersService } from './trainers-service.js';
import { createClassesService } from './classes-service.js';
import { createBookingsService } from './bookings-service.js';
import { createCheckinsService } from './checkins-service.js';
import { createStatsService } from './stats-service.js';

/**
 * Wires every service to a single datastore instance.
 * @param {ReturnType<import('../db/store.js').createStore>} store
 * @param {{ jwtSecret: string, jwtTtl: number }} options
 */
export const createServices = (store, options) => ({
  auth: createAuthService(store, options),
  members: createMembersService(store),
  plans: createPlansService(store),
  trainers: createTrainersService(store),
  classes: createClassesService(store),
  bookings: createBookingsService(store),
  checkins: createCheckinsService(store),
  stats: createStatsService(store),
});

export default createServices;
