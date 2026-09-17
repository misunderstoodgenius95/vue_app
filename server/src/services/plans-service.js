import { conflict, notFound } from '../lib/errors.js';
import { validate } from '../lib/validate.js';

const schema = {
  name: { type: 'string', required: true, min: 2, max: 80 },
  description: { type: 'string', max: 500 },
  priceCents: { type: 'number', required: true, min: 0, max: 10_000_00 },
  durationDays: { type: 'number', required: true, min: 1, max: 3650 },
  classCredits: { type: 'number', min: 0, max: 999, default: 0 },
  active: { type: 'boolean', default: true },
};

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createPlansService = (store) => {
  const plans = store.collection('plans');
  const members = store.collection('members');

  const getRaw = (id) => {
    const plan = plans.byId(id);
    if (!plan) throw notFound('Membership plan not found');
    return plan;
  };

  const decorate = (plan) => ({
    ...plan,
    memberCount: members.count((member) => member.planId === plan.id),
  });

  return {
    list({ activeOnly = false } = {}) {
      return plans
        .where((plan) => (activeOnly ? plan.active : true))
        .sort((a, b) => a.priceCents - b.priceCents)
        .map(decorate);
    },

    get(id) {
      return decorate(getRaw(id));
    },

    create(payload) {
      const data = validate(payload, schema);
      const duplicate = plans.find(
        (plan) => plan.name.toLowerCase() === data.name.toLowerCase(),
      );
      if (duplicate) throw conflict('A plan with that name already exists');
      return decorate(plans.insert(data));
    },

    update(id, payload) {
      getRaw(id);
      const data = validate(payload, schema, { partial: true });
      if (data.name) {
        const duplicate = plans.find(
          (plan) => plan.name.toLowerCase() === data.name.toLowerCase() && plan.id !== id,
        );
        if (duplicate) throw conflict('A plan with that name already exists');
      }
      return decorate(plans.update(id, data));
    },

    remove(id) {
      getRaw(id);
      const inUse = members.count((member) => member.planId === id);
      if (inUse > 0) {
        throw conflict(
          `${inUse} member${inUse === 1 ? '' : 's'} still use this plan. Move them to another plan first.`,
        );
      }
      plans.remove(id);
    },
  };
};

export default createPlansService;
