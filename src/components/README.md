# Vue Components

## UserCard Component

A simple example component demonstrating Vue 3 props usage with TypeScript.

### Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `name` | `string` | ✅ Yes | - | User's full name |
| `email` | `string` | ✅ Yes | - | User's email address |
| `age` | `number` | ❌ No | - | User's age (optional) |
| `isActive` | `boolean` | ❌ No | `true` | Whether the user is active |
| `role` | `string` | ❌ No | `'User'` | User's role |

### Usage Example

```vue
<script setup lang="ts">
import UserCard from '@/components/UserCard.vue'
</script>

<template>
  <div>
    <!-- Basic usage with required props only -->
    <UserCard
      name="Jane Smith"
      email="jane@example.com"
    />

    <!-- Full usage with all props -->
    <UserCard
      name="John Doe"
      email="john@example.com"
      :age="30"
      :isActive="true"
      role="Admin"
    />

    <!-- Inactive user example -->
    <UserCard
      name="Bob Wilson"
      email="bob@example.com"
      :age="25"
      :isActive="false"
      role="Guest"
    />
  </div>
</template>
```

### Key Learning Points

1. **TypeScript Interface**: Props are defined using a TypeScript interface for type safety
2. **Required vs Optional**: Use `?` to make props optional (`age?: number`)
3. **Default Values**: Use `withDefaults()` to set default values for optional props
4. **Reactive**: Props are automatically reactive - when parent updates them, the component re-renders
5. **v-bind Shorthand**: Use `:` prefix for non-string values (`:age="30"` instead of `age="30"`)
6. **Conditional Rendering**: Use `v-if` to show elements only when optional props exist

### Props vs Data

- **Props**: Data passed FROM parent TO child (read-only in child)
- **Data/Refs**: Data owned BY the component (can be modified)

Props flow downward (parent → child) and should never be mutated directly in the child component.
