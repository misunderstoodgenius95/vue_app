import { ref, shallowRef, type Ref } from 'vue';
import { ApiError } from '@/services/api-client';

export interface UseAsync<T, Args extends unknown[]> {
  data: Ref<T>;
  loading: Ref<boolean>;
  error: Ref<string | null>;
  fieldErrors: Ref<Record<string, string>>;
  run: (...args: Args) => Promise<T | undefined>;
  reset: () => void;
}

/**
 * Wraps an async call with the loading/error bookkeeping every view needs,
 * and unpacks field level validation errors returned by the API.
 *
 * @param task The async function to run.
 * @param initial Value exposed before the first successful run.
 */
export const useAsync = <T, Args extends unknown[]>(
  task: (...args: Args) => Promise<T>,
  initial: T,
): UseAsync<T, Args> => {
  const data = shallowRef(initial) as Ref<T>;
  const loading = ref(false);
  const error = ref<string | null>(null);
  const fieldErrors = ref<Record<string, string>>({});

  const run = async (...args: Args): Promise<T | undefined> => {
    loading.value = true;
    error.value = null;
    fieldErrors.value = {};
    try {
      const result = await task(...args);
      data.value = result;
      return result;
    } catch (caught) {
      if (caught instanceof ApiError) {
        error.value = caught.message;
        fieldErrors.value = caught.details;
      } else {
        error.value = caught instanceof Error ? caught.message : 'Something went wrong';
      }
      return undefined;
    } finally {
      loading.value = false;
    }
  };

  const reset = () => {
    data.value = initial;
    error.value = null;
    fieldErrors.value = {};
    loading.value = false;
  };

  return { data, loading, error, fieldErrors, run, reset };
};

export default useAsync;
