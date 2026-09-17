<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseButton from '@/components/base/BaseButton.vue';
import BaseField from '@/components/base/BaseField.vue';
import { useAuthStore } from '@/store/auth';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const email = ref('admin@gym.test');
const password = ref('admin123');

const submit = async () => {
  const signedIn = await auth.login(email.value, password.value);
  if (!signedIn) return;
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/';
  router.push(redirect);
};
</script>

<template>
  <div class="login">
    <section class="login__panel card">
      <header class="login__header">
        <span class="login__logo" aria-hidden="true">IG</span>
        <h1 class="login__title">Ironwood Gym</h1>
        <p class="login__subtitle">Sign in to manage members, classes and check-ins.</p>
      </header>

      <form class="login__form" novalidate @submit.prevent="submit">
        <BaseField v-slot="{ id }" label="Email" required>
          <input :id="id" v-model="email" type="email" autocomplete="username" required />
        </BaseField>

        <BaseField v-slot="{ id }" label="Password" required>
          <input
            :id="id"
            v-model="password"
            type="password"
            autocomplete="current-password"
            required
          />
        </BaseField>

        <p v-if="auth.error" class="login__error" role="alert">{{ auth.error }}</p>

        <BaseButton type="submit" block :loading="auth.loading">Sign in</BaseButton>
      </form>

      <p class="login__demo">
        Demo accounts: <code>admin@gym.test / admin123</code> ·
        <code>staff@gym.test / staff123</code>
      </p>
    </section>
  </div>
</template>

<style scoped>
.login {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: var(--space-5);
  background: linear-gradient(160deg, #10162a 0%, #1d4ed8 140%);
}

.login__panel {
  width: 100%;
  max-width: 400px;
  padding: var(--space-6);
}

.login__header {
  text-align: center;
  margin-bottom: var(--space-5);
}

.login__logo {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #fff;
  font-weight: 680;
  margin-bottom: var(--space-3);
}

.login__title {
  font-size: 1.35rem;
}

.login__subtitle {
  margin: var(--space-2) 0 0;
  color: var(--color-text-muted);
  font-size: 0.88rem;
}

.login__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.login__error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 0.85rem;
}

.login__demo {
  margin: var(--space-5) 0 0;
  text-align: center;
  font-size: 0.76rem;
  color: var(--color-text-muted);
  line-height: 1.7;
}

code {
  background: var(--color-surface-muted);
  padding: 1px 5px;
  border-radius: 4px;
}
</style>
