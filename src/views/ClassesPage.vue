<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseModal from '@/components/base/BaseModal.vue';
import DataState from '@/components/base/DataState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import ClassForm from '@/components/gym/ClassForm.vue';
import { classesApi, type ClassPayload } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useGymStore } from '@/store/gym';
import { useNotificationsStore } from '@/store/notifications';
import { ApiError } from '@/services/api-client';
import { formatDate, formatTime } from '@/utils/format';
import type { GymClass } from '@/types';

const gym = useGymStore();
const notifications = useNotificationsStore();

const upcomingOnly = ref(true);
const trainerId = ref('');

const { data: classes, loading, error, run: load } = useAsync<GymClass[], []>(
  () => classesApi.list({ upcoming: upcomingOnly.value, trainerId: trainerId.value }),
  [],
);

/** Classes grouped by calendar day, so the schedule reads like a timetable. */
const days = computed(() => {
  const groups = new Map<string, GymClass[]>();
  for (const session of classes.value) {
    const key = session.startsAt.slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), session]);
  }
  return [...groups.entries()].map(([date, sessions]) => ({ date, sessions }));
});

const modalOpen = ref(false);
const editing = ref<GymClass | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);
const fieldErrors = ref<Record<string, string>>({});

const openCreate = () => {
  editing.value = null;
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const openEdit = (session: GymClass) => {
  editing.value = session;
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const save = async (payload: ClassPayload) => {
  saving.value = true;
  formError.value = null;
  fieldErrors.value = {};
  try {
    if (editing.value) {
      await classesApi.update(editing.value.id, payload);
      notifications.success('Class updated');
    } else {
      await classesApi.create(payload);
      notifications.success('Class scheduled');
    }
    modalOpen.value = false;
    await load();
  } catch (caught) {
    if (caught instanceof ApiError) {
      formError.value = caught.message;
      fieldErrors.value = caught.details;
    } else {
      formError.value = 'Could not save the class';
    }
  } finally {
    saving.value = false;
  }
};

const cancelClass = async (session: GymClass) => {
  if (!window.confirm(`Cancel ${session.title}? Everyone booked will be released.`)) return;
  try {
    await classesApi.update(session.id, { status: 'cancelled' });
    notifications.success('Class cancelled');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not cancel the class');
  }
};

watch([upcomingOnly, trainerId], load);

onMounted(() => {
  gym.load();
  load();
});
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Classes</h1>
        <p class="page-header__subtitle">Group sessions, capacity and bookings.</p>
      </div>
      <BaseButton @click="openCreate">Schedule class</BaseButton>
    </header>

    <div class="toolbar">
      <label class="toolbar__toggle">
        <input v-model="upcomingOnly" type="checkbox" />
        Upcoming only
      </label>
      <select v-model="trainerId" aria-label="Filter by trainer">
        <option value="">All trainers</option>
        <option v-for="trainer in gym.trainers" :key="trainer.id" :value="trainer.id">
          {{ trainer.fullName }}
        </option>
      </select>
    </div>

    <DataState
      :loading="loading"
      :error="error"
      :empty="classes.length === 0"
      empty-text="No classes on the schedule."
      @retry="load"
    >
      <div v-for="day in days" :key="day.date" class="day">
        <h2 class="day__heading">{{ formatDate(day.date) }}</h2>
        <div class="day__grid">
          <article v-for="session in day.sessions" :key="session.id" class="card session">
            <header class="session__header">
              <RouterLink :to="`/classes/${session.id}`" class="session__title">
                {{ session.title }}
              </RouterLink>
              <StatusBadge :status="session.status" />
            </header>

            <p class="session__meta">
              {{ formatTime(session.startsAt) }}–{{ formatTime(session.endsAt) }} ·
              {{ session.room }}
            </p>
            <p class="session__meta">
              {{ session.trainer?.fullName ?? 'Unassigned' }} · {{ session.category }}
            </p>

            <div class="session__capacity">
              <div class="meter" role="img" :aria-label="`${session.bookedCount} of ${session.capacity} spots booked`">
                <span
                  class="meter__fill"
                  :class="{ 'meter__fill--full': session.isFull }"
                  :style="{ width: `${Math.min(100, (session.bookedCount / session.capacity) * 100)}%` }"
                />
              </div>
              <span class="session__count">
                {{ session.bookedCount }}/{{ session.capacity }}
                <template v-if="session.isFull"> · full</template>
              </span>
            </div>

            <footer class="session__actions">
              <RouterLink :to="`/classes/${session.id}`" class="session__link">Roster →</RouterLink>
              <BaseButton size="sm" variant="ghost" @click="openEdit(session)">Edit</BaseButton>
              <BaseButton
                v-if="session.status === 'scheduled'"
                size="sm"
                variant="ghost"
                @click="cancelClass(session)"
              >
                Cancel
              </BaseButton>
            </footer>
          </article>
        </div>
      </div>
    </DataState>

    <BaseModal
      :open="modalOpen"
      :title="editing ? 'Edit class' : 'Schedule class'"
      width="640px"
      @close="modalOpen = false"
    >
      <ClassForm
        :gym-class="editing"
        :trainers="gym.activeTrainers"
        :saving="saving"
        :error="formError"
        :field-errors="fieldErrors"
        @submit="save"
        @cancel="modalOpen = false"
      />
    </BaseModal>
  </section>
</template>

<style scoped>
.toolbar__toggle {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.88rem;
}

.toolbar select {
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.day {
  margin-bottom: var(--space-5);
}

.day__heading {
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
  margin-bottom: var(--space-3);
}

.day__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-4);
}

.session {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
}

.session__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.session__title {
  font-weight: 600;
}

.session__meta {
  margin: 0;
  font-size: 0.82rem;
  color: var(--color-text-muted);
}

.session__capacity {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.meter {
  flex: 1;
  height: 6px;
  background: var(--color-surface-muted);
  border-radius: 999px;
  overflow: hidden;
}

.meter__fill {
  display: block;
  height: 100%;
  background: var(--color-primary);
}

.meter__fill--full {
  background: var(--color-warning);
}

.session__count {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.session__actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.session__link {
  font-size: 0.82rem;
  margin-right: auto;
}
</style>
