<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import BaseButton from '@/components/base/BaseButton.vue';
import DataState from '@/components/base/DataState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import { bookingsApi, checkinsApi, membersApi } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useNotificationsStore } from '@/store/notifications';
import { formatDate, formatDateTime, formatMoney, initials } from '@/utils/format';
import type { MemberDetail } from '@/types';

interface Props {
  id: string;
}

const props = defineProps<Props>();
const notifications = useNotificationsStore();

const { data: member, loading, error, run: load } = useAsync<MemberDetail | null, []>(
  () => membersApi.get(props.id),
  null,
);

const checkIn = async () => {
  try {
    await checkinsApi.create(props.id);
    notifications.success('Checked in');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Check-in failed');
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

onMounted(load);
</script>

<template>
  <section>
    <RouterLink class="back" to="/members">← All members</RouterLink>

    <DataState :loading="loading" :error="error" @retry="load">
      <div v-if="member">
        <header class="profile card">
          <span class="profile__avatar" aria-hidden="true">{{ initials(member.fullName) }}</span>
          <div class="profile__identity">
            <h1 class="profile__name">{{ member.fullName }}</h1>
            <p class="profile__contact">
              <a :href="`mailto:${member.email}`">{{ member.email }}</a>
              <span v-if="member.phone"> · {{ member.phone }}</span>
            </p>
            <StatusBadge :status="member.status" />
          </div>
          <BaseButton :disabled="member.status !== 'active'" @click="checkIn">Check in</BaseButton>
        </header>

        <div class="detail-grid">
          <article class="card panel">
            <h2 class="panel__title">Membership</h2>
            <dl class="facts">
              <div class="facts__row">
                <dt>Plan</dt>
                <dd>{{ member.plan?.name ?? 'No plan' }}</dd>
              </div>
              <div v-if="member.plan" class="facts__row">
                <dt>Price</dt>
                <dd>
                  {{ formatMoney(member.plan.priceCents) }} / {{ member.plan.durationDays }} days
                </dd>
              </div>
              <div class="facts__row">
                <dt>Joined</dt>
                <dd>{{ formatDate(member.joinedAt) }}</dd>
              </div>
              <div class="facts__row">
                <dt>Renews</dt>
                <dd>{{ formatDate(member.membershipEnd) }}</dd>
              </div>
              <div class="facts__row">
                <dt>Total visits</dt>
                <dd>{{ member.stats.totalVisits }}</dd>
              </div>
              <div class="facts__row">
                <dt>Upcoming bookings</dt>
                <dd>{{ member.stats.upcomingBookings }}</dd>
              </div>
            </dl>
            <p v-if="member.notes" class="notes">{{ member.notes }}</p>
          </article>

          <article class="card panel">
            <h2 class="panel__title">Class bookings</h2>
            <p v-if="member.bookings.length === 0" class="panel__empty">No bookings yet.</p>
            <ul v-else class="list">
              <li v-for="booking in member.bookings" :key="booking.id" class="list__row">
                <div>
                  <RouterLink v-if="booking.class" :to="`/classes/${booking.class.id}`">
                    {{ booking.class.title }}
                  </RouterLink>
                  <span v-else>Class removed</span>
                  <span class="list__meta">{{ formatDateTime(booking.class?.startsAt) }}</span>
                </div>
                <div class="list__end">
                  <StatusBadge :status="booking.status" />
                  <BaseButton
                    v-if="booking.status === 'booked'"
                    size="sm"
                    variant="ghost"
                    @click="cancelBooking(booking.id)"
                  >
                    Cancel
                  </BaseButton>
                </div>
              </li>
            </ul>
          </article>

          <article class="card panel">
            <h2 class="panel__title">Recent visits</h2>
            <p v-if="member.checkins.length === 0" class="panel__empty">No visits recorded.</p>
            <ul v-else class="list">
              <li v-for="checkin in member.checkins" :key="checkin.id" class="list__row">
                <span>{{ formatDateTime(checkin.checkedInAt) }}</span>
                <span class="list__meta">{{ checkin.source }}</span>
              </li>
            </ul>
          </article>
        </div>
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

.profile {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  margin-bottom: var(--space-4);
}

.profile__avatar {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 680;
}

.profile__identity {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  align-items: flex-start;
}

.profile__name {
  font-size: 1.3rem;
}

.profile__contact {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.86rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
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

.panel__empty {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 0.88rem;
}

.facts {
  margin: 0;
}

.facts__row {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.88rem;
}

.facts__row:last-child {
  border-bottom: 0;
}

.facts dt {
  color: var(--color-text-muted);
}

.facts dd {
  margin: 0;
  font-weight: 540;
}

.notes {
  margin: var(--space-4) 0 0;
  padding: var(--space-3);
  background: var(--color-surface-muted);
  border-radius: var(--radius-sm);
  font-size: 0.86rem;
}

.list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.list__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.88rem;
}

.list__row:last-child {
  border-bottom: 0;
}

.list__meta {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.list__end {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
</style>
