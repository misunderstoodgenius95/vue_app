<script setup lang="ts">
import { reactive, watch } from 'vue';
import BaseField from '@/components/base/BaseField.vue';
import BaseButton from '@/components/base/BaseButton.vue';
import { toDateTimeLocal } from '@/utils/format';
import type { GymClass, Trainer } from '@/types';
import type { ClassPayload } from '@/services/gym-service';

interface Props {
  gymClass?: GymClass | null;
  trainers: Trainer[];
  saving?: boolean;
  fieldErrors?: Record<string, string>;
  error?: string | null;
}

const props = withDefaults(defineProps<Props>(), {
  gymClass: null,
  saving: false,
  fieldErrors: () => ({}),
  error: null,
});

const emit = defineEmits<{ submit: [payload: ClassPayload]; cancel: [] }>();

const form = reactive({
  title: '',
  category: 'General',
  trainerId: '',
  startsAt: toDateTimeLocal(),
  durationMinutes: 60,
  capacity: 20,
  room: 'Studio A',
  description: '',
});

watch(
  () => props.gymClass,
  (session) => {
    Object.assign(form, {
      title: session?.title ?? '',
      category: session?.category ?? 'General',
      trainerId: session?.trainerId ?? props.trainers[0]?.id ?? '',
      startsAt: toDateTimeLocal(session?.startsAt),
      durationMinutes: session?.durationMinutes ?? 60,
      capacity: session?.capacity ?? 20,
      room: session?.room ?? 'Studio A',
      description: session?.description ?? '',
    });
  },
  { immediate: true },
);

const submit = () => {
  emit('submit', {
    ...form,
    // `datetime-local` has no timezone; the browser's offset is the gym's.
    startsAt: new Date(form.startsAt).toISOString(),
    durationMinutes: Number(form.durationMinutes),
    capacity: Number(form.capacity),
  });
};
</script>

<template>
  <form class="class-form" novalidate @submit.prevent="submit">
    <p v-if="error" class="class-form__error" role="alert">{{ error }}</p>

    <BaseField v-slot="{ id, invalid }" label="Title" required :error="fieldErrors.title">
      <input :id="id" v-model="form.title" :aria-invalid="invalid" required />
    </BaseField>

    <div class="class-form__row">
      <BaseField v-slot="{ id, invalid }" label="Trainer" required :error="fieldErrors.trainerId">
        <select :id="id" v-model="form.trainerId" :aria-invalid="invalid" required>
          <option value="" disabled>Pick a trainer</option>
          <option v-for="trainer in trainers" :key="trainer.id" :value="trainer.id">
            {{ trainer.fullName }}
          </option>
        </select>
      </BaseField>
      <BaseField v-slot="{ id }" label="Category" :error="fieldErrors.category">
        <input :id="id" v-model="form.category" />
      </BaseField>
    </div>

    <div class="class-form__row">
      <BaseField v-slot="{ id, invalid }" label="Starts at" required :error="fieldErrors.startsAt">
        <input :id="id" v-model="form.startsAt" type="datetime-local" :aria-invalid="invalid" required />
      </BaseField>
      <BaseField
        v-slot="{ id }"
        label="Duration (minutes)"
        required
        :error="fieldErrors.durationMinutes"
      >
        <input :id="id" v-model.number="form.durationMinutes" type="number" min="10" max="300" />
      </BaseField>
    </div>

    <div class="class-form__row">
      <BaseField v-slot="{ id }" label="Capacity" required :error="fieldErrors.capacity">
        <input :id="id" v-model.number="form.capacity" type="number" min="1" max="200" />
      </BaseField>
      <BaseField v-slot="{ id }" label="Room" :error="fieldErrors.room">
        <input :id="id" v-model="form.room" />
      </BaseField>
    </div>

    <BaseField v-slot="{ id }" label="Description" :error="fieldErrors.description">
      <textarea :id="id" v-model="form.description" rows="3" />
    </BaseField>

    <div class="class-form__actions">
      <BaseButton variant="secondary" @click="emit('cancel')">Cancel</BaseButton>
      <BaseButton type="submit" :loading="saving">
        {{ gymClass ? 'Save changes' : 'Schedule class' }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.class-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.class-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
}

.class-form__error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 0.85rem;
}

.class-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
