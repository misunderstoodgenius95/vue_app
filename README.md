# Vue 3 Props & Emits Example

A comprehensive example demonstrating parent-child component communication in Vue 3 using TypeScript, Composition API, and `<script setup>` syntax.

## 📋 Overview

This example showcases the two fundamental ways components communicate in Vue 3:

- **Props**: Pass data from parent to child (one-way data flow)
- **Emits**: Send events from child to parent (event-based communication)

## 🗂️ Project Structure

```
vue_app/
├── src/
│   ├── components/
│   │   └── CounterButton.vue      # Child component (receives props, emits events)
│   └── examples/
│       └── PropsEmitsExample.vue  # Parent component (demonstrates usage)
├── CLAUDE.md                       # AI assistant guidelines
└── README.md                       # This file
```

## 🧩 Components

### 1. CounterButton.vue (Child Component)

A reusable button component that demonstrates:

- **Props (Input)**:
  - `count` (required): Current counter value
  - `buttonText` (optional): Custom display text
  - `disabled` (optional): Whether buttons are disabled

- **Emits (Output)**:
  - `increment`: Emitted with new count value
  - `decrement`: Emitted with new count value
  - `reset`: Emitted when reset is clicked

**Key Features**:
- TypeScript interfaces for type-safe props
- Default values for optional props
- Type-safe emit definitions
- Scoped styling

### 2. PropsEmitsExample.vue (Parent Component)

The parent component that orchestrates the example:

- Manages the counter state
- Passes props down to the child component
- Listens to and handles emitted events
- Displays an event log for visualization
- Includes educational explanations

## 🚀 Usage

### Basic Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import CounterButton from './components/CounterButton.vue';

const counter = ref(0);

const handleIncrement = (newCount: number) => {
  counter.value = newCount;
};

const handleDecrement = (newCount: number) => {
  counter.value = newCount;
};

const handleReset = () => {
  counter.value = 0;
};
</script>

<template>
  <CounterButton
    :count="counter"
    button-text="My Custom Text"
    :disabled="false"
    @increment="handleIncrement"
    @decrement="handleDecrement"
    @reset="handleReset"
  />
</template>
```

## 📚 Key Concepts

### Props (Parent → Child)

Props enable **one-way data flow** from parent to child:

```typescript
// Child Component: Define props with TypeScript
interface Props {
  count: number;
  buttonText?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  buttonText: 'Click Me',
  disabled: false
});
```

```vue
<!-- Parent Component: Pass props to child -->
<CounterButton
  :count="counter"
  :button-text="customText"
  :disabled="isDisabled"
/>
```

**Important Rules**:
- Props are **read-only** in the child component
- Use `:prop-name` (v-bind) for dynamic values
- Use `prop-name` for static values
- Props follow one-way data flow (parent → child)

### Emits (Child → Parent)

Emits enable **event-based communication** from child to parent:

```typescript
// Child Component: Define and emit events
const emit = defineEmits<{
  increment: [newCount: number];  // Event with payload
  decrement: [newCount: number];  // Event with payload
  reset: [];                      // Event without payload
}>();

// Emit the event
emit('increment', newCount);
```

```vue
<!-- Parent Component: Listen to emitted events -->
<CounterButton
  @increment="handleIncrement"
  @decrement="handleDecrement"
  @reset="handleReset"
/>
```

**Important Rules**:
- Child components **cannot modify props** directly
- Use `emit()` to notify parent of changes
- Parent decides how to handle the emitted event
- Events follow one-way flow (child → parent)

## 🎯 Why This Pattern?

### Benefits

1. **Separation of Concerns**: Child components are reusable and don't need to know about parent logic
2. **Unidirectional Data Flow**: Data flows predictably (props down, events up)
3. **Type Safety**: TypeScript ensures correct prop types and emit signatures
4. **Maintainability**: Clear contracts between components
5. **Testability**: Components can be tested in isolation

### Example Scenario

```
Parent Component (PropsEmitsExample)
├── State: counter = 5
├── Passes prop (:count="5") ──────┐
│                                   │
│                                   ▼
└── Listens (@increment) ◄──── Child Component (CounterButton)
                                ├── Receives: count = 5
                                ├── User clicks: Increment
                                └── Emits: increment(6)
```

## 🛠️ TypeScript Features

### Type-Safe Props

```typescript
interface Props {
  count: number;           // Required prop
  buttonText?: string;     // Optional prop with default
  disabled?: boolean;      // Optional boolean prop
}

const props = withDefaults(defineProps<Props>(), {
  buttonText: 'Click Me',
  disabled: false
});
```

### Type-Safe Emits

```typescript
// Define emit types
const emit = defineEmits<{
  increment: [newCount: number];  // Function signature
  decrement: [newCount: number];
  reset: [];                      // No parameters
}>();

// TypeScript ensures correct usage
emit('increment', 10);        // ✅ Correct
emit('increment', 'string');  // ❌ TypeScript error
emit('invalid');              // ❌ TypeScript error
```

## 📖 Code Organization

Following Vue 3 Composition API best practices:

```vue
<script setup lang="ts">
// 1. Imports
import { ref, computed } from 'vue';

// 2. Props definition
interface Props {
  // ...
}
const props = defineProps<Props>();

// 3. Emits definition
const emit = defineEmits<{
  // ...
}>();

// 4. Reactive state
const counter = ref(0);

// 5. Computed properties
const displayText = computed(() => {
  // ...
});

// 6. Methods
const handleClick = () => {
  // ...
};

// 7. Lifecycle hooks
onMounted(() => {
  // ...
});
</script>

<template>
  <!-- Template -->
</template>

<style scoped>
/* Scoped styles */
</style>
```

## 🎨 Styling Approach

- **Scoped styles**: Component styles don't leak to other components
- **BEM naming**: Clear, maintainable class names
- **CSS variables**: Could be used for theming (not shown in this example)
- **Responsive design**: Mobile-friendly with media queries

## 🧪 Testing Considerations

### Unit Testing Child Component

```typescript
import { mount } from '@vue/test-utils';
import CounterButton from './CounterButton.vue';

describe('CounterButton', () => {
  it('receives props correctly', () => {
    const wrapper = mount(CounterButton, {
      props: { count: 5 }
    });
    expect(wrapper.text()).toContain('5');
  });

  it('emits increment event', async () => {
    const wrapper = mount(CounterButton, {
      props: { count: 5 }
    });
    await wrapper.find('.btn-increment').trigger('click');
    expect(wrapper.emitted('increment')).toBeTruthy();
    expect(wrapper.emitted('increment')?.[0]).toEqual([6]);
  });
});
```

## 📚 Additional Resources

- [Vue 3 Documentation - Props](https://vuejs.org/guide/components/props.html)
- [Vue 3 Documentation - Events](https://vuejs.org/guide/components/events.html)
- [Vue 3 TypeScript Guide](https://vuejs.org/guide/typescript/overview.html)
- [Composition API](https://vuejs.org/guide/extras/composition-api-faq.html)

## 🤝 Contributing

This example follows the guidelines in [CLAUDE.md](./CLAUDE.md). When contributing:

- Use TypeScript for all new components
- Follow the Composition API with `<script setup>` syntax
- Use scoped styles
- Add proper TypeScript types for props and emits
- Write clear, self-documenting code

## 📝 License

This is an educational example for learning Vue 3 component communication patterns.

---

**Last Updated**: 2026-01-23
**Vue Version**: Vue 3 with Composition API
**TypeScript**: Yes
