import { unauthorized } from '../lib/errors.js';
import { signToken, verifyPassword, verifyToken } from '../lib/auth.js';

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/**
 * @param {ReturnType<import('../db/store.js').createStore>} store
 * @param {{ jwtSecret: string, jwtTtl: number }} options
 */
export const createAuthService = (store, { jwtSecret, jwtTtl }) => {
  const users = store.collection('users');

  return {
    login({ email, password }) {
      const user = users.find(
        (candidate) => candidate.email.toLowerCase() === String(email ?? '').trim().toLowerCase(),
      );
      // Same message either way so the endpoint cannot be used to probe emails.
      if (!user || !verifyPassword(String(password ?? ''), user.passwordHash)) {
        throw unauthorized('Email or password is incorrect');
      }

      return {
        token: signToken({ sub: user.id, role: user.role }, jwtSecret, jwtTtl),
        expiresIn: jwtTtl,
        user: publicUser(user),
      };
    },

    /** @param {string} token */
    userFromToken(token) {
      const payload = verifyToken(token, jwtSecret);
      const user = users.byId(payload.sub);
      if (!user) throw unauthorized('Your account no longer exists');
      return publicUser(user);
    },
  };
};

export default createAuthService;
