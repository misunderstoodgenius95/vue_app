<script setup lang="ts">
interface Props {
  loading?: boolean;
  error?: string | null;
  empty?: boolean;
  emptyText?: string;
  loadingText?: string;
}

withDefaults(defineProps<Props>(), {
  loading: false,
  error: null,
  empty: false,
  emptyText: 'Nothing here yet.',
  loadingText: 'Loading…',
});

defineEmits<{ retry: [] }>();
</script>

<template>
  <div v-if="loading" class="state" role="status">
    <span class="state__spinner" aria-hidden="true" />
    <p class="state__text">{{ loadingText }}</p>
  </div>

  <div v-else-if="error" class="state state--error" role="alert">
    <p class="state__text">{{ error }}</p>
    <button class="state__retry" type="button" @click="$emit('retry')">Try again</button>
  </div>

  <div v-else-if="empty" class="state">
    <p class="state__text">{{ emptyText }}</p>
    <slot name="empty-action" />
  </div>

  <slot v-else />
</template>

<style scoped>
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-6) var(--space-4);
  color: var(--color-text-muted);
  text-align: center;
}

.state--error {
  color: var(--color-danger);
}

.state__text {
  margin: 0;
  font-size: 0.9rem;
}

.state__retry {
  border: 1px solid currentColor;
  background: transparent;
  border-radius: var(--radius-sm);
  padding: 5px 12px;
  cursor: pointer;
  font-size: 0.82rem;
}

.state__spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: state-spin 700ms linear infinite;
}

@keyframes state-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
