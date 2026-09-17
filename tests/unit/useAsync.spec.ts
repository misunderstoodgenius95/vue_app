import { describe, expect, it } from 'vitest';
import { useAsync } from '@/composables/useAsync';
import { ApiError } from '@/services/api-client';

describe('useAsync', () => {
  it('stores the resolved value and clears loading', async () => {
    const { data, loading, error, run } = useAsync(async (n: number) => n * 2, 0);

    const promise = run(21);
    expect(loading.value).toBe(true);
    await promise;

    expect(data.value).toBe(42);
    expect(loading.value).toBe(false);
    expect(error.value).toBeNull();
  });

  it('unpacks field errors from an ApiError', async () => {
    const { error, fieldErrors, run } = useAsync(async () => {
      throw new ApiError(422, 'Some fields need your attention', 'validation_failed', {
        email: 'has an invalid format',
      });
    }, null);

    await run();

    expect(error.value).toBe('Some fields need your attention');
    expect(fieldErrors.value.email).toBe('has an invalid format');
  });

  it('keeps the previous value when a run fails', async () => {
    const { data, run } = useAsync(async (shouldFail: boolean) => {
      if (shouldFail) throw new Error('boom');
      return 'loaded';
    }, 'initial');

    await run(false);
    await run(true);

    expect(data.value).toBe('loaded');
  });

  it('resets back to the initial value', async () => {
    const { data, error, reset, run } = useAsync(async () => 'loaded', 'initial');
    await run();
    reset();
    expect(data.value).toBe('initial');
    expect(error.value).toBeNull();
  });
});
