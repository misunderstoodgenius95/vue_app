<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="not-found">
    <h1 class="not-found__code">404</h1>
    <p class="not-found__text">That page is not part of the gym.</p>
    <RouterLink to="/">Back to the dashboard</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  display: grid;
  place-items: center;
  gap: var(--space-2);
  padding: var(--space-6);
  text-align: center;
}

.not-found__code {
  font-size: 3rem;
  color: var(--color-text-muted);
}

.not-found__text {
  margin: 0;
  color: var(--color-text-muted);
}
</style>
