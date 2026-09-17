<script setup lang="ts">
import { useId } from 'vue';

interface Props {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

defineProps<Props>();

// Ties label, hint and error to the control rendered in the default slot.
const fieldId = useId();
</script>

<template>
  <div class="field">
    <label class="field__label" :for="fieldId">
      {{ label }}
      <span v-if="required" class="field__required" aria-hidden="true">*</span>
    </label>
    <slot :id="fieldId" :describedBy="error ? `${fieldId}-error` : undefined" :invalid="Boolean(error)" />
    <p v-if="hint && !error" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="`${fieldId}-error`" class="field__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.field__label {
  font-size: 0.82rem;
  font-weight: 560;
  color: var(--color-text-muted);
}

.field__required {
  color: var(--color-danger);
}

.field__hint,
.field__error {
  margin: 0;
  font-size: 0.78rem;
}

.field__hint {
  color: var(--color-text-muted);
}

.field__error {
  color: var(--color-danger);
}

.field :slotted(input),
.field :slotted(select),
.field :slotted(textarea) {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.field :slotted(input[aria-invalid='true']),
.field :slotted(select[aria-invalid='true']),
.field :slotted(textarea[aria-invalid='true']) {
  border-color: var(--color-danger);
}
</style>
