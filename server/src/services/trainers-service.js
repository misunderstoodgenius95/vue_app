import { conflict, notFound } from '../lib/errors.js';
import { validate } from '../lib/validate.js';

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const schema = {
  firstName: { type: 'string', required: true, min: 1, max: 60 },
  lastName: { type: 'string', required: true, min: 1, max: 60 },
  email: { type: 'string', required: true, max: 120, pattern: EMAIL_PATTERN },
  phone: { type: 'string', max: 30 },
  specialties: { type: 'array', max: 10, default: [] },
  bio: { type: 'string', max: 1000 },
  active: { type: 'boolean', default: true },
};

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 */
export const createTrainersService = (store) => {
  const trainers = store.collection('trainers');
  const classes = store.collection('classes');

  const getRaw = (id) => {
    const trainer = trainers.byId(id);
    if (!trainer) throw notFound('Trainer not found');
    return trainer;
  };

  const decorate = (trainer) => ({
    ...trainer,
    fullName: `${trainer.firstName} ${trainer.lastName}`,
    classCount: classes.count((session) => session.trainerId === trainer.id),
  });

  return {
    list({ activeOnly = false } = {}) {
      return trainers
        .where((trainer) => (activeOnly ? trainer.active : true))
        .sort((a, b) => a.lastName.localeCompare(b.lastName))
        .map(decorate);
    },

    get(id) {
      return decorate(getRaw(id));
    },

    create(payload) {
      const data = validate(payload, schema);
      data.specialties = (data.specialties ?? []).map(String);
      return decorate(trainers.insert(data));
    },

    update(id, payload) {
      getRaw(id);
      const data = validate(payload, schema, { partial: true });
      if (data.specialties) data.specialties = data.specialties.map(String);
      return decorate(trainers.update(id, data));
    },

    remove(id) {
      getRaw(id);
      const scheduled = classes.count((session) => session.trainerId === id);
      if (scheduled > 0) {
        throw conflict(
          `This trainer still leads ${scheduled} class${scheduled === 1 ? '' : 'es'}. Reassign them first.`,
        );
      }
      trainers.remove(id);
    },
  };
};

export default createTrainersService;
