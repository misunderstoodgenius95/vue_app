<script setup lang="ts">
// 1. Define Props interface
interface Props {
  count: number;
  buttonText?: string;
  disabled?: boolean;
}

// 2. Define props with defaults
const props = withDefaults(defineProps<Props>(), {
  buttonText: 'Click Me',
  disabled: false
});

// 3. Define Emits
const emit = defineEmits<{
  increment: [newCount: number];
  decrement: [newCount: number];
  reset: [];
}>();

// 4. Methods that emit events
const handleIncrement = () => {
  emit('increment', props.count + 1);
};

const handleDecrement = () => {
  emit('decrement', props.count - 1);
};

const handleReset = () => {
  emit('reset');
};
</script>

<template>
  <div class="counter-button">
    <h3>Counter Button Component (Child)</h3>
    <p class="count-display">Current Count: <strong>{{ count }}</strong></p>

    <div class="button-group">
      <button
        @click="handleIncrement"
        :disabled="disabled"
        class="btn btn-increment"
      >
        + Increment
      </button>

      <button
        @click="handleDecrement"
        :disabled="disabled"
        class="btn btn-decrement"
      >
        - Decrement
      </button>

      <button
        @click="handleReset"
        :disabled="disabled"
        class="btn btn-reset"
      >
        Reset
      </button>
    </div>

    <p class="info-text">{{ buttonText }}</p>
  </div>
</template>

<style scoped>
.counter-button {
  padding: 20px;
  border: 2px solid #42b983;
  border-radius: 8px;
  background-color: #f9f9f9;
  margin: 20px 0;
}

.counter-button h3 {
  margin-top: 0;
  color: #42b983;
}

.count-display {
  font-size: 1.5rem;
  margin: 15px 0;
}

.count-display strong {
  color: #42b983;
  font-size: 2rem;
}

.button-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin: 15px 0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-increment {
  background-color: #42b983;
  color: white;
}

.btn-increment:hover:not(:disabled) {
  background-color: #35a372;
}

.btn-decrement {
  background-color: #ff6b6b;
  color: white;
}

.btn-decrement:hover:not(:disabled) {
  background-color: #ee5a52;
}

.btn-reset {
  background-color: #4a5568;
  color: white;
}

.btn-reset:hover:not(:disabled) {
  background-color: #2d3748;
}

.info-text {
  margin-top: 10px;
  font-style: italic;
  color: #666;
}
</style>
