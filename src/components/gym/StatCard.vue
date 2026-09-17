<script setup lang="ts">
interface Props {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'primary' | 'success' | 'warning';
}

withDefaults(defineProps<Props>(), { accent: 'primary' });
</script>

<template>
  <article class="stat card" :class="`stat--${accent}`">
    <p class="stat__label">{{ label }}</p>
    <p class="stat__value">{{ value }}</p>
    <p v-if="hint" class="stat__hint">{{ hint }}</p>
  </article>
</template>

<style scoped>
.stat {
  padding: var(--space-4);
  border-left: 3px solid var(--color-primary);
}

.stat--success {
  border-left-color: var(--color-success);
}

.stat--warning {
  border-left-color: var(--color-warning);
}

.stat__label {
  margin: 0;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
}

.stat__value {
  margin: var(--space-2) 0 0;
  font-size: 1.75rem;
  font-weight: 680;
  line-height: 1.1;
}

.stat__hint {
  margin: var(--space-1) 0 0;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}
</style>
