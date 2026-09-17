import { unprocessable } from './errors.js';

const isBlank = (value) => value === undefined || value === null || value === '';

/**
 * @typedef {object} FieldRule
 * @property {'string'|'number'|'boolean'|'date'|'enum'|'array'} type
 * @property {boolean} [required]
 * @property {unknown} [default]
 * @property {number} [min] Minimum length for strings/arrays, minimum value for numbers.
 * @property {number} [max] Maximum length for strings/arrays, maximum value for numbers.
 * @property {string[]} [values] Allowed values for `enum`.
 * @property {RegExp} [pattern]
 */

const coerce = (field, rule, value, errors) => {
  switch (rule.type) {
    case 'string': {
      if (typeof value !== 'string') {
        errors[field] = 'must be a string';
        return undefined;
      }
      const trimmed = value.trim();
      if (rule.min !== undefined && trimmed.length < rule.min) {
        errors[field] = `must be at least ${rule.min} characters`;
        return undefined;
      }
      if (rule.max !== undefined && trimmed.length > rule.max) {
        errors[field] = `must be at most ${rule.max} characters`;
        return undefined;
      }
      if (rule.pattern && !rule.pattern.test(trimmed)) {
        errors[field] = 'has an invalid format';
        return undefined;
      }
      return trimmed;
    }
    case 'number': {
      const parsed = typeof value === 'number' ? value : Number(value);
      if (!Number.isFinite(parsed)) {
        errors[field] = 'must be a number';
        return undefined;
      }
      if (rule.min !== undefined && parsed < rule.min) {
        errors[field] = `must be ${rule.min} or more`;
        return undefined;
      }
      if (rule.max !== undefined && parsed > rule.max) {
        errors[field] = `must be ${rule.max} or less`;
        return undefined;
      }
      return parsed;
    }
    case 'boolean': {
      if (typeof value === 'boolean') return value;
      if (value === 'true') return true;
      if (value === 'false') return false;
      errors[field] = 'must be a boolean';
      return undefined;
    }
    case 'date': {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        errors[field] = 'must be a valid ISO date';
        return undefined;
      }
      return date.toISOString();
    }
    case 'enum': {
      if (!rule.values?.includes(value)) {
        errors[field] = `must be one of: ${rule.values?.join(', ')}`;
        return undefined;
      }
      return value;
    }
    case 'array': {
      if (!Array.isArray(value)) {
        errors[field] = 'must be an array';
        return undefined;
      }
      if (rule.max !== undefined && value.length > rule.max) {
        errors[field] = `must contain at most ${rule.max} items`;
        return undefined;
      }
      return value;
    }
    default:
      return value;
  }
};

/**
 * Validates `input` against `schema` and returns a cleaned object containing
 * only known fields. Throws a 422 HttpError listing every offending field.
 *
 * @param {Record<string, unknown>} input
 * @param {Record<string, FieldRule>} schema
 * @param {{ partial?: boolean }} [options] When partial, absent fields are skipped
 *   (used by PATCH endpoints) instead of failing the `required` check.
 */
export const validate = (input, schema, options = {}) => {
  const { partial = false } = options;
  const errors = {};
  const result = {};

  for (const [field, rule] of Object.entries(schema)) {
    const value = input?.[field];

    if (isBlank(value)) {
      if (partial && !(field in (input ?? {}))) continue;
      if (rule.required && !partial) {
        errors[field] = 'is required';
        continue;
      }
      if (rule.required && partial) {
        errors[field] = 'cannot be empty';
        continue;
      }
      if (rule.default !== undefined) result[field] = rule.default;
      continue;
    }

    const coerced = coerce(field, rule, value, errors);
    if (coerced !== undefined) result[field] = coerced;
  }

  if (Object.keys(errors).length > 0) {
    throw unprocessable('Some fields need your attention', errors);
  }

  return result;
};

export default validate;
