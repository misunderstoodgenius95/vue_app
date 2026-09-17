<script setup lang="ts">
import { RouterLink } from 'vue-router';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  /** Highlight only on an exact match; '/' is a prefix of every other route. */
  exact?: boolean;
}

const items: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: '▤', exact: true },
  { to: '/members', label: 'Members', icon: '☺' },
  { to: '/classes', label: 'Classes', icon: '◷' },
  { to: '/check-in', label: 'Check-in desk', icon: '✓' },
  { to: '/plans', label: 'Plans', icon: '◆' },
  { to: '/trainers', label: 'Trainers', icon: '★' },
];

defineEmits<{ navigate: [] }>();
</script>

<template>
  <nav class="sidebar" aria-label="Main navigation">
    <RouterLink class="sidebar__brand" to="/">
      <span class="sidebar__logo" aria-hidden="true">IG</span>
      <span>Ironwood Gym</span>
    </RouterLink>

    <ul class="sidebar__list">
      <li v-for="item in items" :key="item.to">
        <RouterLink
          class="sidebar__link"
          :to="item.to"
          :active-class="item.exact ? '' : 'sidebar__link--active'"
          :exact-active-class="item.exact ? 'sidebar__link--active' : ''"
          @click="$emit('navigate')"
        >
          <span class="sidebar__icon" aria-hidden="true">{{ item.icon }}</span>
          {{ item.label }}
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  height: 100%;
  padding: var(--space-5) var(--space-4);
  background: #10162a;
  color: #cfd6e6;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: #fff;
  font-weight: 650;
  text-decoration: none;
}

.sidebar__logo {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  font-size: 0.85rem;
  letter-spacing: 0.02em;
}

.sidebar__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  color: inherit;
  text-decoration: none;
  font-size: 0.9rem;
}

.sidebar__link:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #fff;
  text-decoration: none;
}

.sidebar__link--active {
  background: var(--color-primary);
  color: #fff;
}

.sidebar__icon {
  width: 18px;
  text-align: center;
  opacity: 0.85;
}
</style>
