<script setup lang="ts">
/**
 * UserCard Component
 *
 * This component demonstrates how to use props in Vue 3 with TypeScript.
 * Props allow parent components to pass data down to child components.
 */

// 1. Define the Props interface
// This interface describes what data the component expects to receive
interface Props {
  // Required prop: user's name (string type)
  name: string

  // Required prop: user's email address
  email: string

  // Optional prop: user's age (notice the ? making it optional)
  age?: number

  // Optional prop: whether the user is active
  // We'll provide a default value of true
  isActive?: boolean

  // Optional prop: user's role with a default value
  role?: string
}

// 2. Define props with default values using withDefaults
// withDefaults allows us to set default values for optional props
const props = withDefaults(defineProps<Props>(), {
  isActive: true,  // Default: user is active
  role: 'User'     // Default: role is 'User'
})

// 3. Props are now available to use in the component
// You can access them via props.name, props.email, etc.
// Props are reactive - when the parent changes them, this component updates automatically

/**
 * Example usage in parent component:
 *
 * <UserCard
 *   name="John Doe"
 *   email="john@example.com"
 *   :age="30"
 *   :isActive="true"
 *   role="Admin"
 * />
 *
 * Note: Use : prefix (v-bind) for non-string values like numbers and booleans
 */
</script>

<template>
  <!-- Display user information using the props -->
  <div class="user-card">
    <div class="user-card__header">
      <h3 class="user-card__name">{{ props.name }}</h3>
      <!-- Show active status badge if user is active -->
      <span
        v-if="props.isActive"
        class="user-card__badge user-card__badge--active"
      >
        Active
      </span>
      <span
        v-else
        class="user-card__badge user-card__badge--inactive"
      >
        Inactive
      </span>
    </div>

    <div class="user-card__body">
      <p class="user-card__email">
        <strong>Email:</strong> {{ props.email }}
      </p>

      <!-- Only show age if it was provided (optional prop) -->
      <p v-if="props.age" class="user-card__age">
        <strong>Age:</strong> {{ props.age }}
      </p>

      <p class="user-card__role">
        <strong>Role:</strong> {{ props.role }}
      </p>
    </div>
  </div>
</template>

<style scoped>
/* Scoped styles - only apply to this component */
.user-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  max-width: 300px;
  background-color: #ffffff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.user-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.user-card__name {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.user-card__badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.user-card__badge--active {
  background-color: #4caf50;
  color: white;
}

.user-card__badge--inactive {
  background-color: #9e9e9e;
  color: white;
}

.user-card__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-card__email,
.user-card__age,
.user-card__role {
  margin: 0;
  font-size: 14px;
  color: #666;
}
</style>
