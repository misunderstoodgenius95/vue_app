<script setup lang="ts">
import { computed } from 'vue';
import { formatWeekday } from '@/utils/format';

interface Props {
  trend: Array<{ date: string; count: number }>;
}

const props = defineProps<Props>();

const peak = computed(() => Math.max(1, ...props.trend.map((day) => day.count)));

const heightFor = (count: number) => `${Math.max(4, Math.round((count / peak.value) * 100))}%`;
</script>

<template>
  <div class="chart">
    <ol class="chart__bars">
      <li v-for="day in trend" :key="day.date" class="chart__item">
        <span class="chart__count">{{ day.count }}</span>
        <span
          class="chart__bar"
          :style="{ height: heightFor(day.count) }"
          :title="`${day.count} check-ins on ${day.date}`"
        />
        <span class="chart__label">{{ formatWeekday(day.date) }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.chart__bars {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: var(--space-2);
  align-items: end;
  height: 160px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chart__item {
  display: grid;
  grid-template-rows: auto 1fr auto;
  align-items: end;
  justify-items: center;
  height: 100%;
  gap: var(--space-1);
}

.chart__bar {
  width: 70%;
  max-width: 34px;
  background: var(--color-primary);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  align-self: end;
}

.chart__count {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.chart__label {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}
</style>
