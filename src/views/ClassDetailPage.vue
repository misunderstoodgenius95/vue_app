<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import BaseButton from '@/components/base/BaseButton.vue';
import DataState from '@/components/base/DataState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import { bookingsApi, classesApi, membersApi } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useNotificationsStore } from '@/store/notifications';
import { formatDate, formatTime } from '@/utils/format';
import type { GymClassDetail, Member, Paginated } from '@/types';

interface Props {
  id: string;
}

const props = defineProps<Props>();
const notifications = useNotificationsStore();

const { data: session, loading, error, run: load } = useAsync<GymClassDetail | null, []>(
  () => classesApi.get(props.id),
  null,
);

const emptyPage: Paginated<Member> = { items: [], total: 0, page: 1, pageSize: 100 };
const { data: members, run: loadMembers } = useAsync<Paginated<Member>, []>(
  () => membersApi.list({ status: 'active', pageSize: 100 }),
  emptyPage,
);

const selectedMemberId = ref('');
const booking = ref(false);

/** Active members who are not already on the roster. */
const bookableMembers = computed(() => {
  const taken = new Set(
    (session.value?.roster ?? [])
      .filter((entry) => entry.status !== 'cancelled')
      .map((entry) => entry.memberId),
  );
  return members.value.items.filter((member) => !taken.has(member.id));
});

const bookMember = async () => {
  if (!selectedMemberId.value) return;
  booking.value = true;
  try {
    await bookingsApi.create(props.id, selectedMemberId.value);
    notifications.success('Member booked');
    selectedMemberId.value = '';
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not book that member');
  } finally {
    booking.value = false;
  }
};

const markAttended = async (bookingId: string) => {
  try {
    await bookingsApi.setStatus(bookingId, 'attended');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not mark attendance');
  }
};

const markNoShow = async (bookingId: string) => {
  try {
    await bookingsApi.setStatus(bookingId, 'no-show');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not update the booking');
  }
};

const cancelBooking = async (bookingId: string) => {
  try {
    await bookingsApi.cancel(bookingId);
    notifications.success('Booking cancelled');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not cancel the booking');
  }
};

onMounted(() => {
  load();
  loadMembers();
});
</script>

<template>
  <section>
    <RouterLink class="back" to="/classes">← All classes</RouterLink>

    <DataState :loading="loading" :error="error" @retry="load">
      <div v-if="session">
        <header class="class-header card">
          <div>
            <h1 class="class-header__title">{{ session.title }}</h1>
            <p class="class-header__meta">
              {{ formatDate(session.startsAt) }} · {{ formatTime(session.startsAt) }}–{{
                formatTime(session.endsAt)
              }}
              · {{ session.room }}
            </p>
            <p class="class-header__meta">
              {{ session.trainer?.fullName ?? 'Unassigned' }} · {{ session.category }}
            </p>
            <p v-if="session.description" class="class-header__description">
              {{ session.description }}
            </p>
          </div>
          <div class="class-header__side">
            <StatusBadge :status="session.status" />
            <p class="class-header__count">
              {{ session.bookedCount }}<span>/{{ session.capacity }}</span>
            </p>
            <p class="class-header__spots">
              {{ session.spotsLeft }} spot{{ session.spotsLeft === 1 ? '' : 's' }} left
            </p>
          </div>
        </header>

        <article class="card panel">
          <h2 class="panel__title">Add a member</h2>
          <form class="booking-form" @submit.prevent="bookMember">
            <label class="visually-hidden" for="member-picker">Member to book</label>
            <select id="member-picker" v-model="selectedMemberId" :disabled="session.isFull">
              <option value="">Choose an active member…</option>
              <option v-for="member in bookableMembers" :key="member.id" :value="member.id">
                {{ member.fullName }} — {{ member.email }}
              </option>
            </select>
            <BaseButton
              type="submit"
              :loading="booking"
              :disabled="!selectedMemberId || session.isFull || session.status !== 'scheduled'"
            >
              Book
            </BaseButton>
          </form>
          <p v-if="session.isFull" class="panel__note">This class is full.</p>
          <p v-else-if="session.status !== 'scheduled'" class="panel__note">
            This class is {{ session.status }}, so bookings are closed.
          </p>
        </article>

        <article class="card panel">
          <h2 class="panel__title">Roster ({{ session.roster.length }})</h2>
          <p v-if="session.roster.length === 0" class="panel__note">Nobody booked yet.</p>
          <ul v-else class="roster">
            <li v-for="entry in session.roster" :key="entry.id" class="roster__row">
              <div class="roster__who">
                <RouterLink v-if="entry.member" :to="`/members/${entry.member.id}`">
                  {{ entry.member.fullName }}
                </RouterLink>
                <span v-else>Deleted member</span>
                <span class="roster__email">{{ entry.member?.email }}</span>
              </div>
              <StatusBadge :status="entry.status" />
              <div class="roster__actions">
                <template v-if="entry.status === 'booked'">
                  <BaseButton size="sm" variant="secondary" @click="markAttended(entry.id)">
                    Attended
                  </BaseButton>
                  <BaseButton size="sm" variant="ghost" @click="markNoShow(entry.id)">
                    No-show
                  </BaseButton>
                  <BaseButton size="sm" variant="ghost" @click="cancelBooking(entry.id)">
                    Cancel
                  </BaseButton>
                </template>
              </div>
            </li>
          </ul>
        </article>
      </div>
    </DataState>
  </section>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: var(--space-4);
  font-size: 0.85rem;
}

.class-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-5);
  margin-bottom: var(--space-4);
}

.class-header__title {
  font-size: 1.3rem;
}

.class-header__meta {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: 0.86rem;
}

.class-header__description {
  margin: var(--space-3) 0 0;
  font-size: 0.9rem;
  max-width: 52ch;
}

.class-header__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
}

.class-header__count {
  margin: var(--space-2) 0 0;
  font-size: 1.8rem;
  font-weight: 680;
  line-height: 1;
}

.class-header__count span {
  font-size: 1rem;
  color: var(--color-text-muted);
  font-weight: 500;
}

.class-header__spots {
  margin: 0;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.panel {
  padding: var(--space-4) var(--space-5) var(--space-5);
  margin-bottom: var(--space-4);
}

.panel__title {
  font-size: 0.95rem;
  margin-bottom: var(--space-3);
}

.panel__note {
  margin: var(--space-3) 0 0;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.booking-form {
  display: flex;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.booking-form select {
  flex: 1 1 280px;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.roster {
  margin: 0;
  padding: 0;
  list-style: none;
}

.roster__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
  flex-wrap: wrap;
}

.roster__row:last-child {
  border-bottom: 0;
}

.roster__who {
  flex: 1 1 220px;
  font-size: 0.9rem;
}

.roster__email {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.roster__actions {
  display: flex;
  gap: var(--space-1);
  margin-left: auto;
}
</style>
