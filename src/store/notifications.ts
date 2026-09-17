import { ref } from 'vue';
import { defineStore } from 'pinia';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

const DISMISS_AFTER_MS = 4000;

export const useNotificationsStore = defineStore('notifications', () => {
  const toasts = ref<Toast[]>([]);
  let nextId = 1;

  const dismiss = (id: number) => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  };

  const push = (message: string, kind: ToastKind = 'info') => {
    const id = nextId++;
    toasts.value = [...toasts.value, { id, kind, message }];
    setTimeout(() => dismiss(id), DISMISS_AFTER_MS);
    return id;
  };

  return {
    toasts,
    push,
    dismiss,
    success: (message: string) => push(message, 'success'),
    error: (message: string) => push(message, 'error'),
    info: (message: string) => push(message, 'info'),
  };
});

export default useNotificationsStore;
