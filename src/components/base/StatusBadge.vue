<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  status: string;
}

const props = defineProps<Props>();

const tone = computed(() => {
  switch (props.status) {
    case 'active':
    case 'booked':
    case 'attended':
    case 'scheduled':
      return 'positive';
    case 'paused':
    case 'no-show':
      return 'warning';
    case 'expired':
    case 'cancelled':
      return 'negative';
    default:
      return 'neutral';
  }
});
</script>

<template>
  <span class="badge" :class="`badge--${tone}`">{{ status }}</span>
</template>

<style scoped>
.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: capitalize;
  letter-spacing: 0.01em;
}

.badge--positive {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.badge--warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.badge--negative {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.badge--neutral {
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}
</style>
