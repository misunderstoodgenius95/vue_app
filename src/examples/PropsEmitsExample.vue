<script setup lang="ts">
import { ref, computed } from 'vue';
import CounterButton from '../components/CounterButton.vue';

// Parent component state
const counter = ref(0);
const isDisabled = ref(false);
const eventLog = ref<string[]>([]);

// Computed property for button text
const customButtonText = computed(() => {
  if (counter.value === 0) return 'Counter is at zero';
  if (counter.value > 0) return `Counter is positive: ${counter.value}`;
  return `Counter is negative: ${counter.value}`;
});

// Event handlers - these receive the emitted data from child
const handleIncrement = (newCount: number) => {
  counter.value = newCount;
  logEvent(`Increment event received! New count: ${newCount}`);
};

const handleDecrement = (newCount: number) => {
  counter.value = newCount;
  logEvent(`Decrement event received! New count: ${newCount}`);
};

const handleReset = () => {
  counter.value = 0;
  logEvent('Reset event received! Count reset to 0');
};

const toggleDisabled = () => {
  isDisabled.value = !isDisabled.value;
  logEvent(`Buttons ${isDisabled.value ? 'disabled' : 'enabled'}`);
};

const clearLog = () => {
  eventLog.value = [];
};

const logEvent = (message: string) => {
  const timestamp = new Date().toLocaleTimeString();
  eventLog.value.unshift(`[${timestamp}] ${message}`);
  // Keep only last 10 events
  if (eventLog.value.length > 10) {
    eventLog.value = eventLog.value.slice(0, 10);
  }
};
</script>

<template>
  <div class="props-emits-example">
    <header>
      <h1>Vue 3 Props & Emits Example</h1>
      <p class="subtitle">
        Demonstrating parent-child communication using TypeScript
      </p>
    </header>

    <div class="content">
      <!-- Parent Component Info -->
      <section class="parent-section">
        <h2>Parent Component</h2>
        <div class="parent-info">
          <p>
            <strong>Parent State:</strong> counter = <span class="value">{{ counter }}</span>
          </p>
          <p>
            <strong>Props Being Passed:</strong>
          </p>
          <ul class="props-list">
            <li><code>:count="{{ counter }}"</code> - Current counter value</li>
            <li><code>:buttonText="{{ customButtonText }}"</code> - Dynamic text</li>
            <li><code>:disabled="{{ isDisabled }}"</code> - Disabled state</li>
          </ul>
        </div>

        <div class="parent-controls">
          <button @click="toggleDisabled" class="btn btn-toggle">
            {{ isDisabled ? 'Enable' : 'Disable' }} Child Buttons
          </button>
        </div>
      </section>

      <!-- Child Component -->
      <section class="child-section">
        <CounterButton
          :count="counter"
          :button-text="customButtonText"
          :disabled="isDisabled"
          @increment="handleIncrement"
          @decrement="handleDecrement"
          @reset="handleReset"
        />
      </section>

      <!-- Event Log -->
      <section class="event-log-section">
        <div class="log-header">
          <h2>Event Log</h2>
          <button @click="clearLog" class="btn btn-clear">Clear Log</button>
        </div>
        <div class="event-log">
          <p v-if="eventLog.length === 0" class="empty-log">
            No events yet. Click the buttons above to see events!
          </p>
          <div v-else class="log-entries">
            <div
              v-for="(event, index) in eventLog"
              :key="index"
              class="log-entry"
            >
              {{ event }}
            </div>
          </div>
        </div>
      </section>

      <!-- Explanation -->
      <section class="explanation-section">
        <h2>How It Works</h2>
        <div class="explanation-grid">
          <div class="explanation-card">
            <h3>📥 Props (Parent → Child)</h3>
            <p>
              Props pass data <strong>down</strong> from parent to child component.
              The child component receives props but cannot modify them directly.
            </p>
            <pre><code>// Child component
interface Props {
  count: number;
  buttonText?: string;
  disabled?: boolean;
}

// Parent passes props
&lt;CounterButton
  :count="counter"
  :button-text="customButtonText"
  :disabled="isDisabled"
/&gt;</code></pre>
          </div>

          <div class="explanation-card">
            <h3>📤 Emits (Child → Parent)</h3>
            <p>
              Emits send events <strong>up</strong> from child to parent component.
              The child emits events, and the parent listens and handles them.
            </p>
            <pre><code>// Child component
const emit = defineEmits&lt;{
  increment: [newCount: number];
  decrement: [newCount: number];
  reset: [];
}&gt;();

emit('increment', newCount);

// Parent listens to emits
&lt;CounterButton
  @increment="handleIncrement"
  @decrement="handleDecrement"
  @reset="handleReset"
/&gt;</code></pre>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.props-emits-example {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 10px;
}

header h1 {
  margin: 0 0 10px 0;
  font-size: 2.5rem;
}

.subtitle {
  margin: 0;
  font-size: 1.1rem;
  opacity: 0.9;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

section {
  background: white;
  padding: 25px;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

section h2 {
  margin-top: 0;
  color: #2c3e50;
  border-bottom: 3px solid #42b983;
  padding-bottom: 10px;
}

.parent-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin: 15px 0;
}

.parent-info .value {
  color: #42b983;
  font-size: 1.5rem;
  font-weight: bold;
}

.props-list {
  list-style: none;
  padding-left: 0;
}

.props-list li {
  padding: 8px 0;
  border-bottom: 1px solid #e0e0e0;
}

.props-list li:last-child {
  border-bottom: none;
}

.props-list code {
  background: #2c3e50;
  color: #42b983;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
}

.parent-controls {
  margin-top: 20px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-toggle {
  background-color: #667eea;
  color: white;
}

.btn-toggle:hover {
  background-color: #5568d3;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.btn-clear {
  background-color: #ff6b6b;
  color: white;
  padding: 8px 16px;
  font-size: 0.9rem;
}

.btn-clear:hover {
  background-color: #ee5a52;
}

.event-log {
  background: #1e1e1e;
  color: #d4d4d4;
  padding: 20px;
  border-radius: 8px;
  font-family: 'Courier New', monospace;
  min-height: 150px;
  max-height: 300px;
  overflow-y: auto;
}

.empty-log {
  color: #888;
  text-align: center;
  margin: 50px 0;
}

.log-entries {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.log-entry {
  padding: 8px;
  background: #2d2d2d;
  border-left: 3px solid #42b983;
  border-radius: 4px;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.explanation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.explanation-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border-left: 5px solid #42b983;
}

.explanation-card h3 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.explanation-card pre {
  background: #2c3e50;
  color: #42b983;
  padding: 15px;
  border-radius: 5px;
  overflow-x: auto;
  font-size: 0.85rem;
  line-height: 1.5;
}

.explanation-card code {
  font-family: 'Courier New', monospace;
}

@media (max-width: 768px) {
  header h1 {
    font-size: 1.8rem;
  }

  .subtitle {
    font-size: 1rem;
  }

  .explanation-grid {
    grid-template-columns: 1fr;
  }
}
</style>
