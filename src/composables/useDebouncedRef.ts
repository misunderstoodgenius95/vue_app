import { customRef, type Ref } from 'vue';

/**
 * A ref whose reads lag behind writes, so search inputs do not fire a request
 * on every keystroke.
 *
 * @param value Initial value.
 * @param delay Milliseconds to wait after the last write.
 */
export const useDebouncedRef = <T>(value: T, delay = 300): Ref<T> => {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return customRef<T>((track, trigger) => ({
    get() {
      track();
      return value;
    },
    set(next) {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        value = next;
        trigger();
      }, delay);
    },
  }));
};

export default useDebouncedRef;
