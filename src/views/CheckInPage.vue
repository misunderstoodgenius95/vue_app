<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import BaseButton from '@/components/base/BaseButton.vue';
import DataState from '@/components/base/DataState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import { checkinsApi, membersApi } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useDebouncedRef } from '@/composables/useDebouncedRef';
import { useNotificationsStore } from '@/store/notifications';
import { formatTime, initials } from '@/utils/format';
import type { CheckIn, Member, Paginated } from '@/types';

const notifications = useNotificationsStore();
const search = useDebouncedRef('', 250);
const pendingId = ref<string | null>(null);

const emptyPage: Paginated<Member> = { items: [], total: 0, page: 1, pageSize: 8 };
const { data: matches, loading: searching, run: findMembers } = useAsync<Paginated<Member>, []>(
  () => membersApi.list({ q: search.value, pageSize: 8 }),
  emptyPage,
);

const {
  data: todaysCheckins,
  loading: loadingToday,
  error: todayError,
  run: loadToday,
} = useAsync<CheckIn[], []>(() => checkinsApi.list({ today: true }), []);

const hasQuery = computed(() => search.value.trim().length > 0);

const checkIn = async (member: Member) => {
  pendingId.value = member.id;
  try {
    await checkinsApi.create(member.id);
    notifications.success(`${member.fullName} is in. Have a good session!`);
    await loadToday();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Check-in failed');
  } finally {
    pendingId.value = null;
  }
};

watch(search, () => {
  if (hasQuery.value) findMembers();
});

onMounted(loadToday);
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Check-in desk</h1>
        <p class="page-header__subtitle">Search a member and record their visit.</p>
      </div>
    </header>

    <div class="desk">
      <article class="card panel">
        <label class="search">
          <span class="visually-hidden">Search members</span>
          <input
            type="search"
            placeholder="Type a name, email or phone number"
            autofocus
            @input="search = ($event.target as HTMLInputElement).value"
          />
        </label>

        <p v-if="!hasQuery" class="panel__note">Start typing to find a member.</p>
        <p v-else-if="searching" class="panel__note">Searching…</p>
        <p v-else-if="matches.items.length === 0" class="panel__note">No members match that search.</p>

        <ul v-else class="results">
          <li v-for="member in matches.items" :key="member.id" class="results__row">
            <span class="results__avatar" aria-hidden="true">{{ initials(member.fullName) }}</span>
            <div class="results__who">
              <strong>{{ member.fullName }}</strong>
              <span class="results__meta">
                {{ member.email }} · {{ member.plan?.name ?? 'No plan' }}
              </span>
            </div>
            <StatusBadge :status="member.status" />
            <BaseButton
              size="sm"
              :loading="pendingId === member.id"
              :disabled="member.status !== 'active'"
              @click="checkIn(member)"
            >
              Check in
            </BaseButton>
          </li>
        </ul>
      </article>

      <article class="card panel">
        <h2 class="panel__title">Checked in today ({{ todaysCheckins.length }})</h2>
        <DataState
          :loading="loadingToday"
          :error="todayError"
          :empty="todaysCheckins.length === 0"
          empty-text="Nobody has checked in yet today."
          @retry="loadToday"
        >
          <ul class="results">
            <li v-for="checkin in todaysCheckins" :key="checkin.id" class="results__row">
              <span class="results__avatar" aria-hidden="true">
                {{ initials(checkin.member?.fullName ?? '?') }}
              </span>
              <div class="results__who">
                <strong>{{ checkin.member?.fullName ?? 'Deleted member' }}</strong>
                <span class="results__meta">{{ checkin.source }}</span>
              </div>
              <span class="results__time">{{ formatTime(checkin.checkedInAt) }}</span>
            </li>
          </ul>
        </DataState>
      </article>
    </div>
  </section>
</template>

<style scoped>
.desk {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--space-4);
  align-items: start;
}

.panel {
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.panel__title {
  font-size: 0.95rem;
  margin-bottom: var(--space-3);
}

.panel__note {
  margin: var(--space-3) 0 0;
  font-size: 0.86rem;
  color: var(--color-text-muted);
}

.search input {
  width: 100%;
  padding: 11px 13px;
  font-size: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.results {
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.results__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
}

.results__row:last-child {
  border-bottom: 0;
}

.results__avatar {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.74rem;
  font-weight: 650;
  flex-shrink: 0;
}

.results__who {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-size: 0.9rem;
}

.results__meta {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.results__time {
  font-size: 0.82rem;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
