<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseModal from '@/components/base/BaseModal.vue';
import DataState from '@/components/base/DataState.vue';
import StatusBadge from '@/components/base/StatusBadge.vue';
import MemberForm from '@/components/gym/MemberForm.vue';
import { membersApi, checkinsApi, type MemberPayload } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useDebouncedRef } from '@/composables/useDebouncedRef';
import { useGymStore } from '@/store/gym';
import { useNotificationsStore } from '@/store/notifications';
import { ApiError } from '@/services/api-client';
import { formatDate } from '@/utils/format';
import type { Member, MemberStatus, Paginated } from '@/types';

const gym = useGymStore();
const notifications = useNotificationsStore();

const search = useDebouncedRef('', 300);
const status = ref<MemberStatus | ''>('');
const planId = ref('');
const page = ref(1);

const emptyPage: Paginated<Member> = { items: [], total: 0, page: 1, pageSize: 25 };
const { data: result, loading, error, run: load } = useAsync<Paginated<Member>, []>(
  () =>
    membersApi.list({
      q: search.value,
      status: status.value,
      planId: planId.value,
      page: page.value,
    }),
  emptyPage,
);

const pageCount = computed(() => Math.max(1, Math.ceil(result.value.total / result.value.pageSize)));

const modalOpen = ref(false);
const editing = ref<Member | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);
const fieldErrors = ref<Record<string, string>>({});

const openCreate = () => {
  editing.value = null;
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const openEdit = (member: Member) => {
  editing.value = member;
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const save = async (payload: MemberPayload) => {
  saving.value = true;
  formError.value = null;
  fieldErrors.value = {};
  try {
    if (editing.value) {
      await membersApi.update(editing.value.id, payload);
      notifications.success('Member updated');
    } else {
      await membersApi.create(payload);
      notifications.success('Member added');
    }
    modalOpen.value = false;
    await load();
  } catch (caught) {
    if (caught instanceof ApiError) {
      formError.value = caught.message;
      fieldErrors.value = caught.details;
    } else {
      formError.value = 'Could not save the member';
    }
  } finally {
    saving.value = false;
  }
};

const checkIn = async (member: Member) => {
  try {
    await checkinsApi.create(member.id);
    notifications.success(`${member.fullName} checked in`);
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Check-in failed');
  }
};

const remove = async (member: Member) => {
  if (!window.confirm(`Delete ${member.fullName}? Their bookings and visits go too.`)) return;
  try {
    await membersApi.remove(member.id);
    notifications.success('Member deleted');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not delete the member');
  }
};

// Any filter change resets pagination before reloading.
watch([search, status, planId], () => {
  page.value = 1;
  load();
});
watch(page, load);

onMounted(() => {
  gym.load();
  load();
});
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Members</h1>
        <p class="page-header__subtitle">{{ result.total }} members on the books.</p>
      </div>
      <BaseButton @click="openCreate">Add member</BaseButton>
    </header>

    <div class="toolbar">
      <input
        class="toolbar__search"
        type="search"
        placeholder="Search name, email or phone"
        aria-label="Search members"
        @input="search = ($event.target as HTMLInputElement).value"
      />
      <select v-model="status" aria-label="Filter by status">
        <option value="">Any status</option>
        <option value="active">Active</option>
        <option value="paused">Paused</option>
        <option value="expired">Expired</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <select v-model="planId" aria-label="Filter by plan">
        <option value="">Any plan</option>
        <option v-for="plan in gym.plans" :key="plan.id" :value="plan.id">{{ plan.name }}</option>
      </select>
    </div>

    <DataState
      :loading="loading"
      :error="error"
      :empty="result.items.length === 0"
      empty-text="No members match those filters."
      @retry="load"
    >
      <div class="card table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th scope="col">Member</th>
              <th scope="col">Plan</th>
              <th scope="col">Status</th>
              <th scope="col">Joined</th>
              <th scope="col">Renews</th>
              <th scope="col"><span class="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="member in result.items" :key="member.id">
              <td>
                <RouterLink :to="`/members/${member.id}`" class="table__name">
                  {{ member.fullName }}
                </RouterLink>
                <span class="table__sub">{{ member.email }}</span>
              </td>
              <td>{{ member.plan?.name ?? '—' }}</td>
              <td><StatusBadge :status="member.status" /></td>
              <td>{{ formatDate(member.joinedAt) }}</td>
              <td>{{ formatDate(member.membershipEnd) }}</td>
              <td class="table__actions">
                <BaseButton
                  size="sm"
                  variant="secondary"
                  :disabled="member.status !== 'active'"
                  @click="checkIn(member)"
                >
                  Check in
                </BaseButton>
                <BaseButton size="sm" variant="ghost" @click="openEdit(member)">Edit</BaseButton>
                <BaseButton size="sm" variant="ghost" @click="remove(member)">Delete</BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <nav v-if="pageCount > 1" class="pagination" aria-label="Pagination">
        <BaseButton size="sm" variant="secondary" :disabled="page === 1" @click="page -= 1">
          Previous
        </BaseButton>
        <span class="pagination__status">Page {{ page }} of {{ pageCount }}</span>
        <BaseButton
          size="sm"
          variant="secondary"
          :disabled="page >= pageCount"
          @click="page += 1"
        >
          Next
        </BaseButton>
      </nav>
    </DataState>

    <BaseModal
      :open="modalOpen"
      :title="editing ? 'Edit member' : 'Add member'"
      width="640px"
      @close="modalOpen = false"
    >
      <MemberForm
        :member="editing"
        :plans="gym.plans"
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
.toolbar__search {
  flex: 1 1 260px;
  min-width: 200px;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.toolbar select {
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.table-wrap {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.table th {
  text-align: left;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
}

.table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.table tbody tr:last-child td {
  border-bottom: 0;
}

.table__name {
  display: block;
  font-weight: 560;
}

.table__sub {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.table__actions {
  display: flex;
  gap: var(--space-1);
  justify-content: flex-end;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
  margin-top: var(--space-4);
}

.pagination__status {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}
</style>
