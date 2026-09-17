<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseField from '@/components/base/BaseField.vue';
import BaseModal from '@/components/base/BaseModal.vue';
import DataState from '@/components/base/DataState.vue';
import { plansApi, type PlanPayload } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useAuthStore } from '@/store/auth';
import { useNotificationsStore } from '@/store/notifications';
import { ApiError } from '@/services/api-client';
import { formatMoney } from '@/utils/format';
import type { Plan } from '@/types';

const auth = useAuthStore();
const notifications = useNotificationsStore();

const { data: plans, loading, error, run: load } = useAsync<Plan[], []>(() => plansApi.list(), []);

const modalOpen = ref(false);
const editing = ref<Plan | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);
const fieldErrors = ref<Record<string, string>>({});

const form = reactive({
  name: '',
  description: '',
  price: 49,
  durationDays: 30,
  classCredits: 8,
  active: true,
});

const openCreate = () => {
  editing.value = null;
  Object.assign(form, {
    name: '',
    description: '',
    price: 49,
    durationDays: 30,
    classCredits: 8,
    active: true,
  });
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const openEdit = (plan: Plan) => {
  editing.value = plan;
  Object.assign(form, {
    name: plan.name,
    description: plan.description ?? '',
    price: plan.priceCents / 100,
    durationDays: plan.durationDays,
    classCredits: plan.classCredits,
    active: plan.active,
  });
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const save = async () => {
  saving.value = true;
  formError.value = null;
  fieldErrors.value = {};

  const payload: PlanPayload = {
    name: form.name,
    description: form.description,
    priceCents: Math.round(Number(form.price) * 100),
    durationDays: Number(form.durationDays),
    classCredits: Number(form.classCredits),
    active: form.active,
  };

  try {
    if (editing.value) {
      await plansApi.update(editing.value.id, payload);
      notifications.success('Plan updated');
    } else {
      await plansApi.create(payload);
      notifications.success('Plan created');
    }
    modalOpen.value = false;
    await load();
  } catch (caught) {
    if (caught instanceof ApiError) {
      formError.value = caught.message;
      fieldErrors.value = caught.details;
    } else {
      formError.value = 'Could not save the plan';
    }
  } finally {
    saving.value = false;
  }
};

const remove = async (plan: Plan) => {
  if (!window.confirm(`Delete the ${plan.name} plan?`)) return;
  try {
    await plansApi.remove(plan.id);
    notifications.success('Plan deleted');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not delete the plan');
  }
};

onMounted(load);
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Membership plans</h1>
        <p class="page-header__subtitle">What members can buy and how much it costs.</p>
      </div>
      <BaseButton v-if="auth.isAdmin" @click="openCreate">New plan</BaseButton>
    </header>

    <DataState
      :loading="loading"
      :error="error"
      :empty="plans.length === 0"
      empty-text="No plans yet."
      @retry="load"
    >
      <div class="plans">
        <article v-for="plan in plans" :key="plan.id" class="card plan" :class="{ 'plan--inactive': !plan.active }">
          <header class="plan__header">
            <h2 class="plan__name">{{ plan.name }}</h2>
            <span v-if="!plan.active" class="plan__flag">Retired</span>
          </header>

          <p class="plan__price">
            {{ formatMoney(plan.priceCents) }}
            <span>/ {{ plan.durationDays }} days</span>
          </p>

          <p v-if="plan.description" class="plan__description">{{ plan.description }}</p>

          <ul class="plan__facts">
            <li>{{ plan.classCredits >= 999 ? 'Unlimited' : plan.classCredits }} class credits</li>
            <li>{{ plan.memberCount ?? 0 }} member{{ plan.memberCount === 1 ? '' : 's' }}</li>
          </ul>

          <footer v-if="auth.isAdmin" class="plan__actions">
            <BaseButton size="sm" variant="secondary" @click="openEdit(plan)">Edit</BaseButton>
            <BaseButton size="sm" variant="ghost" @click="remove(plan)">Delete</BaseButton>
          </footer>
        </article>
      </div>
    </DataState>

    <BaseModal
      :open="modalOpen"
      :title="editing ? 'Edit plan' : 'New plan'"
      @close="modalOpen = false"
    >
      <form class="plan-form" novalidate @submit.prevent="save">
        <p v-if="formError" class="plan-form__error" role="alert">{{ formError }}</p>

        <BaseField v-slot="{ id, invalid }" label="Name" required :error="fieldErrors.name">
          <input :id="id" v-model="form.name" :aria-invalid="invalid" required />
        </BaseField>

        <BaseField v-slot="{ id }" label="Description" :error="fieldErrors.description">
          <textarea :id="id" v-model="form.description" rows="2" />
        </BaseField>

        <div class="plan-form__row">
          <BaseField v-slot="{ id }" label="Price" required :error="fieldErrors.priceCents">
            <input :id="id" v-model.number="form.price" type="number" min="0" step="0.01" />
          </BaseField>
          <BaseField v-slot="{ id }" label="Duration (days)" required :error="fieldErrors.durationDays">
            <input :id="id" v-model.number="form.durationDays" type="number" min="1" />
          </BaseField>
          <BaseField v-slot="{ id }" label="Class credits" :error="fieldErrors.classCredits">
            <input :id="id" v-model.number="form.classCredits" type="number" min="0" max="999" />
          </BaseField>
        </div>

        <label class="plan-form__toggle">
          <input v-model="form.active" type="checkbox" />
          Available to new members
        </label>

        <div class="plan-form__actions">
          <BaseButton variant="secondary" @click="modalOpen = false">Cancel</BaseButton>
          <BaseButton type="submit" :loading="saving">
            {{ editing ? 'Save changes' : 'Create plan' }}
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </section>
</template>

<style scoped>
.plans {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-4);
}

.plan {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5);
}

.plan--inactive {
  opacity: 0.7;
}

.plan__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.plan__name {
  font-size: 1.05rem;
}

.plan__flag {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
}

.plan__price {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 680;
  line-height: 1.1;
}

.plan__price span {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.plan__description {
  margin: 0;
  font-size: 0.86rem;
  color: var(--color-text-muted);
}

.plan__facts {
  margin: var(--space-2) 0 0;
  padding-left: 1.1rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.plan__actions {
  display: flex;
  gap: var(--space-2);
  margin-top: auto;
  padding-top: var(--space-4);
}

.plan-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.plan-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: var(--space-3);
}

.plan-form__toggle {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.88rem;
}

.plan-form__error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 0.85rem;
}

.plan-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
