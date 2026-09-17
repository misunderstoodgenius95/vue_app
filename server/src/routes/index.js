import { created, noContent } from '../lib/http.js';
import { unauthorized } from '../lib/errors.js';
import { Router } from '../lib/router.js';

const bool = (value) => value === 'true' || value === '1';
const int = (value, fallback) => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/**
 * Middleware: rejects the request unless a valid bearer token is present.
 * @param {ReturnType<import('../services/index.js').createServices>} services
 */
const requireAuth = (services) => (ctx) => {
  const header = ctx.req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized('Missing bearer token');
  ctx.user = services.auth.userFromToken(token);
};

/** Middleware factory: restricts a route to the given roles. */
const requireRole =
  (...roles) =>
  (ctx) => {
    if (!ctx.user || !roles.includes(ctx.user.role)) {
      throw unauthorized('Your role cannot perform this action');
    }
  };

/**
 * @param {ReturnType<import('../services/index.js').createServices>} services
 */
export const createRouter = (services) => {
  const router = new Router();
  const auth = requireAuth(services);
  const adminOnly = requireRole('admin');

  router.get('/api/health', () => ({ status: 'ok', time: new Date().toISOString() }));

  // --- auth -----------------------------------------------------------------
  router.post('/api/auth/login', (ctx) => services.auth.login(ctx.body));
  router.get('/api/auth/me', auth, (ctx) => ctx.user);

  // --- members --------------------------------------------------------------
  router.get('/api/members', auth, (ctx) =>
    services.members.list({
      q: ctx.query.q ?? '',
      status: ctx.query.status ?? '',
      planId: ctx.query.planId ?? '',
      page: int(ctx.query.page, 1),
      pageSize: Math.min(int(ctx.query.pageSize, 25), 100),
    }),
  );
  router.get('/api/members/:id', auth, (ctx) => services.members.get(ctx.params.id));
  router.post('/api/members', auth, (ctx) => created(services.members.create(ctx.body)));
  router.patch('/api/members/:id', auth, (ctx) =>
    services.members.update(ctx.params.id, ctx.body),
  );
  router.delete('/api/members/:id', auth, adminOnly, (ctx) => {
    services.members.remove(ctx.params.id);
    return noContent();
  });

  // --- membership plans -----------------------------------------------------
  router.get('/api/plans', auth, (ctx) =>
    services.plans.list({ activeOnly: bool(ctx.query.activeOnly) }),
  );
  router.get('/api/plans/:id', auth, (ctx) => services.plans.get(ctx.params.id));
  router.post('/api/plans', auth, adminOnly, (ctx) => created(services.plans.create(ctx.body)));
  router.patch('/api/plans/:id', auth, adminOnly, (ctx) =>
    services.plans.update(ctx.params.id, ctx.body),
  );
  router.delete('/api/plans/:id', auth, adminOnly, (ctx) => {
    services.plans.remove(ctx.params.id);
    return noContent();
  });

  // --- trainers -------------------------------------------------------------
  router.get('/api/trainers', auth, (ctx) =>
    services.trainers.list({ activeOnly: bool(ctx.query.activeOnly) }),
  );
  router.get('/api/trainers/:id', auth, (ctx) => services.trainers.get(ctx.params.id));
  router.post('/api/trainers', auth, adminOnly, (ctx) =>
    created(services.trainers.create(ctx.body)),
  );
  router.patch('/api/trainers/:id', auth, adminOnly, (ctx) =>
    services.trainers.update(ctx.params.id, ctx.body),
  );
  router.delete('/api/trainers/:id', auth, adminOnly, (ctx) => {
    services.trainers.remove(ctx.params.id);
    return noContent();
  });

  // --- classes --------------------------------------------------------------
  router.get('/api/classes', auth, (ctx) =>
    services.classes.list({
      from: ctx.query.from ?? '',
      to: ctx.query.to ?? '',
      trainerId: ctx.query.trainerId ?? '',
      category: ctx.query.category ?? '',
      status: ctx.query.status ?? '',
      upcoming: bool(ctx.query.upcoming),
    }),
  );
  router.get('/api/classes/:id', auth, (ctx) => services.classes.get(ctx.params.id));
  router.post('/api/classes', auth, (ctx) => created(services.classes.create(ctx.body)));
  router.patch('/api/classes/:id', auth, (ctx) =>
    services.classes.update(ctx.params.id, ctx.body),
  );
  router.delete('/api/classes/:id', auth, adminOnly, (ctx) => {
    services.classes.remove(ctx.params.id);
    return noContent();
  });

  // --- bookings -------------------------------------------------------------
  router.get('/api/bookings', auth, (ctx) =>
    services.bookings.list({
      classId: ctx.query.classId ?? '',
      memberId: ctx.query.memberId ?? '',
      status: ctx.query.status ?? '',
      upcoming: bool(ctx.query.upcoming),
    }),
  );
  router.post('/api/bookings', auth, (ctx) => created(services.bookings.create(ctx.body)));
  router.post('/api/classes/:id/bookings', auth, (ctx) =>
    created(services.bookings.create({ classId: ctx.params.id, memberId: ctx.body.memberId })),
  );
  router.patch('/api/bookings/:id', auth, (ctx) =>
    services.bookings.setStatus(ctx.params.id, ctx.body.status),
  );
  router.delete('/api/bookings/:id', auth, (ctx) => services.bookings.cancel(ctx.params.id));

  // --- check-ins ------------------------------------------------------------
  router.get('/api/checkins', auth, (ctx) =>
    services.checkins.list({
      memberId: ctx.query.memberId ?? '',
      from: ctx.query.from ?? '',
      to: ctx.query.to ?? '',
      today: bool(ctx.query.today),
      limit: Math.min(int(ctx.query.limit, 100), 500),
    }),
  );
  router.post('/api/checkins', auth, (ctx) => created(services.checkins.create(ctx.body)));
  router.delete('/api/checkins/:id', auth, adminOnly, (ctx) => {
    services.checkins.remove(ctx.params.id);
    return noContent();
  });

  // --- dashboard ------------------------------------------------------------
  router.get('/api/stats/overview', auth, () => services.stats.overview());

  return router;
};

export default createRouter;
