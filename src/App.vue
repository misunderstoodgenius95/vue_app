<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterView, useRoute, useRouter } from 'vue-router';
import AppSidebar from '@/components/gym/AppSidebar.vue';
import ToastHost from '@/components/base/ToastHost.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { useAuthStore } from '@/store/auth';
import { initials } from '@/utils/format';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const sidebarOpen = ref(false);
const showChrome = computed(() => auth.isAuthenticated && route.name !== 'login');

const signOut = () => {
  auth.logout();
  router.push({ name: 'login' });
};
</script>

<template>
  <div class="layout" :class="{ 'layout--bare': !showChrome }">
    <template v-if="showChrome">
      <aside class="layout__sidebar" :class="{ 'layout__sidebar--open': sidebarOpen }">
        <AppSidebar @navigate="sidebarOpen = false" />
      </aside>

      <div
        v-if="sidebarOpen"
        class="layout__scrim"
        aria-hidden="true"
        @click="sidebarOpen = false"
      />

      <header class="layout__header">
        <button
          class="layout__menu"
          type="button"
          aria-label="Toggle navigation"
          @click="sidebarOpen = !sidebarOpen"
        >
          ☰
        </button>
        <span class="layout__title">{{ route.meta.title ?? 'Ironwood Gym' }}</span>
        <div class="layout__user">
          <span class="layout__avatar" aria-hidden="true">{{ initials(auth.user?.name ?? '') }}</span>
          <span class="layout__user-meta">
            <strong>{{ auth.user?.name }}</strong>
            <small>{{ auth.user?.role }}</small>
          </span>
          <BaseButton variant="ghost" size="sm" @click="signOut">Sign out</BaseButton>
        </div>
      </header>
    </template>

    <main class="layout__main">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <ToastHost />
  </div>
</template>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: 60px 1fr;
  grid-template-areas:
    'sidebar header'
    'sidebar main';
  min-height: 100vh;
}

.layout--bare {
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
  grid-template-areas: 'main';
}

.layout__sidebar {
  grid-area: sidebar;
  position: sticky;
  top: 0;
  height: 100vh;
}

.layout__header {
  grid-area: header;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--space-5);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 20;
}

.layout__title {
  font-weight: 600;
}

.layout__menu {
  display: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  padding: 4px 10px;
  cursor: pointer;
}

.layout__user {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-left: auto;
}

.layout__avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.78rem;
  font-weight: 650;
}

.layout__user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.layout__user-meta small {
  color: var(--color-text-muted);
  font-size: 0.74rem;
  text-transform: capitalize;
}

.layout__main {
  grid-area: main;
  padding: var(--space-5);
}

.layout--bare .layout__main {
  padding: 0;
}

.layout__scrim {
  display: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 120ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .layout {
    grid-template-columns: 1fr;
    grid-template-areas:
      'header'
      'main';
  }

  .layout__sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    width: 240px;
    transform: translateX(-100%);
    transition: transform 160ms ease;
    z-index: 40;
  }

  .layout__sidebar--open {
    transform: translateX(0);
  }

  .layout__scrim {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(16, 24, 40, 0.4);
    z-index: 30;
  }

  .layout__menu {
    display: block;
  }

  .layout__user-meta {
    display: none;
  }

  .layout__main {
    padding: var(--space-4);
  }
}
</style>
