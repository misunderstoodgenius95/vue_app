<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import DataState from '@/components/base/DataState.vue';
import StatCard from '@/components/gym/StatCard.vue';
import AttendanceChart from '@/components/gym/AttendanceChart.vue';
import { statsApi } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { formatMoney, formatRelative, formatTime } from '@/utils/format';
import type { Overview } from '@/types';

const { data: overview, loading, error, run } = useAsync<Overview | null, []>(
  () => statsApi.overview(),
  null,
);

onMounted(run);
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Dashboard</h1>
        <p class="page-header__subtitle">How the gym is doing right now.</p>
      </div>
      <RouterLink to="/check-in">Open the check-in desk →</RouterLink>
    </header>

    <DataState :loading="loading" :error="error" @retry="run">
      <div v-if="overview" class="dashboard">
        <div class="dashboard__stats">
          <StatCard
            label="Active members"
            :value="overview.members.active"
            :hint="`${overview.members.total} total · ${overview.members.joinedThisMonth} joined this month`"
          />
          <StatCard
            label="Check-ins today"
            :value="overview.checkins.today"
            :hint="`${overview.checkins.last7Days} in the last 7 days`"
            accent="success"
          />
          <StatCard
            label="Classes this week"
            :value="overview.classes.upcoming"
            :hint="`${overview.classes.occupancyRate}% of spots booked`"
          />
          <StatCard
            label="Monthly recurring revenue"
            :value="formatMoney(overview.revenue.monthlyRecurringCents, false)"
            hint="Active memberships, normalised to 30 days"
            accent="warning"
          />
        </div>

        <div class="dashboard__grid">
          <article class="card dashboard__panel">
            <h2 class="dashboard__heading">Attendance, last 7 days</h2>
            <AttendanceChart :trend="overview.checkins.trend" />
          </article>

          <article class="card dashboard__panel">
            <h2 class="dashboard__heading">Next classes</h2>
            <p v-if="overview.classes.nextUp.length === 0" class="dashboard__empty">
              No classes scheduled in the next week.
            </p>
            <ul v-else class="dashboard__list">
              <li v-for="session in overview.classes.nextUp" :key="session.id" class="dashboard__row">
                <RouterLink :to="`/classes/${session.id}`" class="dashboard__row-title">
                  {{ session.title }}
                </RouterLink>
                <span class="dashboard__row-meta">
                  {{ formatRelative(session.startsAt) }} · {{ formatTime(session.startsAt) }} ·
                  {{ session.room }}
                </span>
                <span class="dashboard__row-count">
                  {{ session.bookedCount }}/{{ session.capacity }}
                </span>
              </li>
            </ul>
          </article>

          <article class="card dashboard__panel">
            <h2 class="dashboard__heading">Members per plan</h2>
            <ul class="dashboard__list">
              <li v-for="plan in overview.revenue.byPlan" :key="plan.planId" class="dashboard__row">
                <span class="dashboard__row-title">{{ plan.name }}</span>
                <span class="dashboard__row-count">{{ plan.memberCount }}</span>
              </li>
            </ul>
          </article>

          <article class="card dashboard__panel">
            <h2 class="dashboard__heading">Membership health</h2>
            <ul class="dashboard__list">
              <li class="dashboard__row">
                <span class="dashboard__row-title">Active</span>
                <span class="dashboard__row-count">{{ overview.members.active }}</span>
              </li>
              <li class="dashboard__row">
                <span class="dashboard__row-title">Paused</span>
                <span class="dashboard__row-count">{{ overview.members.paused }}</span>
              </li>
              <li class="dashboard__row">
                <span class="dashboard__row-title">Expired</span>
                <span class="dashboard__row-count">{{ overview.members.expired }}</span>
              </li>
            </ul>
            <RouterLink class="dashboard__link" to="/members">Manage members →</RouterLink>
          </article>
        </div>
      </div>
    </DataState>
  </section>
</template>

<style scoped>
.dashboard__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.dashboard__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: var(--space-4);
}

.dashboard__panel {
  padding: var(--space-4) var(--space-5) var(--space-5);
}

.dashboard__heading {
  font-size: 0.95rem;
  margin-bottom: var(--space-4);
}

.dashboard__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.dashboard__row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--space-1) var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--color-border);
  align-items: center;
}

.dashboard__row:last-child {
  border-bottom: 0;
}

.dashboard__row-title {
  font-weight: 560;
}

.dashboard__row-meta {
  grid-column: 1 / -1;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.dashboard__row-count {
  grid-row: 1;
  grid-column: 2;
  font-variant-numeric: tabular-nums;
  color: var(--color-text-muted);
}

.dashboard__empty {
  color: var(--color-text-muted);
  font-size: 0.88rem;
  margin: 0;
}

.dashboard__link {
  display: inline-block;
  margin-top: var(--space-4);
  font-size: 0.85rem;
}
</style>
