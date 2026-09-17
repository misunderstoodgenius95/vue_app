<script setup lang="ts">
import { reactive, watch } from 'vue';
import BaseField from '@/components/base/BaseField.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import type { Member, MemberStatus, Plan } from '@/types';
import type { MemberPayload } from '@/services/gym-service';

interface Props {
  member?: Member | null;
  plans: Plan[];
  saving?: boolean;
  fieldErrors?: Record<string, string>;
  error?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
  member: null,
  saving: false,
  fieldErrors: () => ({}),
  error: null,
});

const emit = defineEmits<{ submit: [payload: MemberPayload]; cancel: [] }>();

const statuses: MemberStatus[] = ['active', 'paused', 'expired', 'cancelled'];

const form = reactive<MemberPayload>({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  status: 'active',
  planId: '',
  notes: '',
});

// Re-seed the form whenever a different member is opened for editing.
watch(
  () => props.member,
  (member) => {
    Object.assign(form, {
      firstName: member?.firstName ?? '',
      lastName: member?.lastName ?? '',
      email: member?.email ?? '',
      phone: member?.phone ?? '',
      status: member?.status ?? 'active',
      planId: member?.planId ?? '',
      notes: member?.notes ?? '',
    });
  },
  { immediate: true },
);

const submit = () => {
  emit('submit', { ...form, planId: form.planId || undefined });
};
</script>

<template>
  <form class="member-form" novalidate @submit.prevent="submit">
    <p v-if="error" class="member-form__error" role="alert">{{ error }}</p>

    <div class="member-form__row">
      <BaseField v-slot="{ id, invalid }" label="First name" required :error="fieldErrors.firstName">
        <input :id="id" v-model="form.firstName" :aria-invalid="invalid" required />
      </BaseField>
      <BaseField v-slot="{ id, invalid }" label="Last name" required :error="fieldErrors.lastName">
        <input :id="id" v-model="form.lastName" :aria-invalid="invalid" required />
      </BaseField>
    </div>

    <div class="member-form__row">
      <BaseField v-slot="{ id, invalid }" label="Email" required :error="fieldErrors.email">
        <input :id="id" v-model="form.email" type="email" :aria-invalid="invalid" required />
      </BaseField>
      <BaseField v-slot="{ id }" label="Phone" :error="fieldErrors.phone">
        <input :id="id" v-model="form.phone" type="tel" />
      </BaseField>
    </div>

    <div class="member-form__row">
      <BaseField v-slot="{ id }" label="Membership plan" :error="fieldErrors.planId">
        <select :id="id" v-model="form.planId">
          <option value="">No plan</option>
          <option v-for="plan in plans" :key="plan.id" :value="plan.id">{{ plan.name }}</option>
        </select>
      </BaseField>
      <BaseField v-slot="{ id }" label="Status" :error="fieldErrors.status">
        <select :id="id" v-model="form.status">
          <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
        </select>
      </BaseField>
    </div>

    <BaseField v-slot="{ id }" label="Notes" :error="fieldErrors.notes">
      <textarea :id="id" v-model="form.notes" rows="3" />
    </BaseField>

    <div class="member-form__actions">
      <BaseButton variant="secondary" @click="emit('cancel')">Cancel</BaseButton>
      <BaseButton type="submit" :loading="saving">
        {{ member ? 'Save changes' : 'Add member' }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.member-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.member-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
}

.member-form__error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 0.85rem;
}

.member-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
