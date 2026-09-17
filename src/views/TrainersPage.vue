<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseField from '@/components/base/BaseField.vue';
import BaseModal from '@/components/base/BaseModal.vue';
import DataState from '@/components/base/DataState.vue';
import { trainersApi, type TrainerPayload } from '@/services/gym-service';
import { useAsync } from '@/composables/useAsync';
import { useAuthStore } from '@/store/auth';
import { useNotificationsStore } from '@/store/notifications';
import { ApiError } from '@/services/api-client';
import { initials } from '@/utils/format';
import type { Trainer } from '@/types';

const auth = useAuthStore();
const notifications = useNotificationsStore();

const { data: trainers, loading, error, run: load } = useAsync<Trainer[], []>(
  () => trainersApi.list(),
  [],
);

const modalOpen = ref(false);
const editing = ref<Trainer | null>(null);
const saving = ref(false);
const formError = ref<string | null>(null);
const fieldErrors = ref<Record<string, string>>({});

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  specialties: '',
  bio: '',
  active: true,
});

const openCreate = () => {
  editing.value = null;
  Object.assign(form, {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialties: '',
    bio: '',
    active: true,
  });
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const openEdit = (trainer: Trainer) => {
  editing.value = trainer;
  Object.assign(form, {
    firstName: trainer.firstName,
    lastName: trainer.lastName,
    email: trainer.email,
    phone: trainer.phone ?? '',
    specialties: trainer.specialties.join(', '),
    bio: trainer.bio ?? '',
    active: trainer.active,
  });
  formError.value = null;
  fieldErrors.value = {};
  modalOpen.value = true;
};

const save = async () => {
  saving.value = true;
  formError.value = null;
  fieldErrors.value = {};

  const payload: TrainerPayload = {
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    phone: form.phone,
    bio: form.bio,
    active: form.active,
    specialties: form.specialties
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  };

  try {
    if (editing.value) {
      await trainersApi.update(editing.value.id, payload);
      notifications.success('Trainer updated');
    } else {
      await trainersApi.create(payload);
      notifications.success('Trainer added');
    }
    modalOpen.value = false;
    await load();
  } catch (caught) {
    if (caught instanceof ApiError) {
      formError.value = caught.message;
      fieldErrors.value = caught.details;
    } else {
      formError.value = 'Could not save the trainer';
    }
  } finally {
    saving.value = false;
  }
};

const remove = async (trainer: Trainer) => {
  if (!window.confirm(`Remove ${trainer.fullName}?`)) return;
  try {
    await trainersApi.remove(trainer.id);
    notifications.success('Trainer removed');
    await load();
  } catch (caught) {
    notifications.error(caught instanceof Error ? caught.message : 'Could not remove the trainer');
  }
};

onMounted(load);
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="page-header__title">Trainers</h1>
        <p class="page-header__subtitle">Who runs the classes.</p>
      </div>
      <BaseButton v-if="auth.isAdmin" @click="openCreate">Add trainer</BaseButton>
    </header>

    <DataState
      :loading="loading"
      :error="error"
      :empty="trainers.length === 0"
      empty-text="No trainers yet."
      @retry="load"
    >
      <div class="trainers">
        <article v-for="trainer in trainers" :key="trainer.id" class="card trainer">
          <span class="trainer__avatar" aria-hidden="true">{{ initials(trainer.fullName) }}</span>
          <div class="trainer__body">
            <h2 class="trainer__name">{{ trainer.fullName }}</h2>
            <p class="trainer__contact">{{ trainer.email }}</p>
            <ul class="trainer__tags">
              <li v-for="specialty in trainer.specialties" :key="specialty">{{ specialty }}</li>
            </ul>
            <p v-if="trainer.bio" class="trainer__bio">{{ trainer.bio }}</p>
            <p class="trainer__count">
              {{ trainer.classCount ?? 0 }} class{{ trainer.classCount === 1 ? '' : 'es' }} scheduled
            </p>
          </div>
          <div v-if="auth.isAdmin" class="trainer__actions">
            <BaseButton size="sm" variant="secondary" @click="openEdit(trainer)">Edit</BaseButton>
            <BaseButton size="sm" variant="ghost" @click="remove(trainer)">Remove</BaseButton>
          </div>
        </article>
      </div>
    </DataState>

    <BaseModal
      :open="modalOpen"
      :title="editing ? 'Edit trainer' : 'Add trainer'"
      width="580px"
      @close="modalOpen = false"
    >
      <form class="trainer-form" novalidate @submit.prevent="save">
        <p v-if="formError" class="trainer-form__error" role="alert">{{ formError }}</p>

        <div class="trainer-form__row">
          <BaseField v-slot="{ id, invalid }" label="First name" required :error="fieldErrors.firstName">
            <input :id="id" v-model="form.firstName" :aria-invalid="invalid" required />
          </BaseField>
          <BaseField v-slot="{ id, invalid }" label="Last name" required :error="fieldErrors.lastName">
            <input :id="id" v-model="form.lastName" :aria-invalid="invalid" required />
          </BaseField>
        </div>

        <div class="trainer-form__row">
          <BaseField v-slot="{ id, invalid }" label="Email" required :error="fieldErrors.email">
            <input :id="id" v-model="form.email" type="email" :aria-invalid="invalid" required />
          </BaseField>
          <BaseField v-slot="{ id }" label="Phone" :error="fieldErrors.phone">
            <input :id="id" v-model="form.phone" type="tel" />
          </BaseField>
        </div>

        <BaseField
          v-slot="{ id }"
          label="Specialties"
          hint="Comma separated, e.g. Strength, Mobility"
          :error="fieldErrors.specialties"
        >
          <input :id="id" v-model="form.specialties" />
        </BaseField>

        <BaseField v-slot="{ id }" label="Bio" :error="fieldErrors.bio">
          <textarea :id="id" v-model="form.bio" rows="3" />
        </BaseField>

        <label class="trainer-form__toggle">
          <input v-model="form.active" type="checkbox" />
          Currently teaching
        </label>

        <div class="trainer-form__actions">
          <BaseButton variant="secondary" @click="modalOpen = false">Cancel</BaseButton>
          <BaseButton type="submit" :loading="saving">
            {{ editing ? 'Save changes' : 'Add trainer' }}
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </section>
</template>

<style scoped>
.trainers {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-4);
}

.trainer {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-5);
}

.trainer__avatar {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 650;
}

.trainer__body {
  flex: 1;
  min-width: 0;
}

.trainer__name {
  font-size: 1rem;
}

.trainer__contact {
  margin: var(--space-1) 0 0;
  font-size: 0.82rem;
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
}

.trainer__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin: var(--space-3) 0 0;
  padding: 0;
  list-style: none;
}

.trainer__tags li {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-surface-muted);
  font-size: 0.74rem;
  color: var(--color-text-muted);
}

.trainer__bio {
  margin: var(--space-3) 0 0;
  font-size: 0.85rem;
}

.trainer__count {
  margin: var(--space-3) 0 0;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.trainer__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.trainer-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.trainer-form__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: var(--space-4);
}

.trainer-form__toggle {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.88rem;
}

.trainer-form__error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 0.85rem;
}

.trainer-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
