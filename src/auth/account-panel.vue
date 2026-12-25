<script setup lang="ts">
import { ref } from 'vue';

import CallIdPanel from '@/calls/call-id-panel.vue';
import Icon from '@/shared/components/icon.vue';

import { useAuthStore } from './auth-store';
import { isAuthConfigured } from './firebase';

const auth = useAuthStore();
const photoFailed = ref(false);
</script>

<template>
  <section v-if="isAuthConfigured" class="account" aria-label="Аккаунт">
    <div v-if="auth.account" class="profile">
      <img
        v-if="auth.account.photoUrl && !photoFailed"
        class="avatar"
        :src="auth.account.photoUrl"
        alt=""
        referrerpolicy="no-referrer"
        @error="photoFailed = true"
      />
      <span v-else class="avatar" aria-hidden="true">
        {{ auth.account.name.slice(0, 1).toUpperCase() }}
      </span>

      <div class="identity">
        <strong :title="auth.account.name">{{ auth.account.name }}</strong>
        <span
          v-if="auth.account.email && auth.account.email !== auth.account.name"
          :title="auth.account.email"
        >
          {{ auth.account.email }}
        </span>
      </div>

      <button
        class="icon-button"
        type="button"
        title="Выйти из аккаунта"
        aria-label="Выйти из аккаунта"
        :disabled="auth.isBusy"
        @click="auth.signOut"
      >
        <Icon name="logout" />
      </button>
    </div>

    <button v-else type="button" class="sign-in" :disabled="auth.isBusy" @click="auth.signIn">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.715v2.258h2.909c1.702-1.567 2.683-3.875 2.683-6.613Z"
        />
        <path
          fill="#34A853"
          d="M9 18c2.43 0 4.468-.806 5.957-2.182l-2.909-2.258c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.71H.957v2.332A9 9 0 0 0 9 18Z"
        />
        <path
          fill="#FBBC05"
          d="M3.964 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.957a9.01 9.01 0 0 0 0 8.08Z"
        />
        <path
          fill="#EA4335"
          d="M9 3.58c1.321 0 2.508.454 3.441 1.346l2.581-2.58C13.464.892 11.426 0 9 0A9 9 0 0 0 .957 4.96L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z"
        />
      </svg>
      {{ auth.isBusy ? 'Вход…' : 'Войти через Google' }}
    </button>

    <CallIdPanel v-if="auth.account" :key="auth.account.uid" />

    <p v-if="auth.errorMessage" class="error" role="alert">{{ auth.errorMessage }}</p>
    <p v-else-if="auth.account">Задачи хранятся в этом браузере</p>
    <p v-else>После входа откроется отдельная доска в этом браузере</p>
  </section>
</template>

<style scoped lang="scss">
.account {
  margin-top: 14px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.sign-in {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  border: 1px solid var(--subtle);
  border-radius: 10px;
  background: var(--surface);
  font-weight: 500;

  &:hover {
    background: var(--hover);
  }
}

button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.profile {
  display: flex;
  align-items: center;
  gap: 9px;
}

.avatar {
  display: grid;
  place-items: center;
  flex: 0 0 34px;
  height: 34px;
  width: 34px;
  border-radius: 50%;
  color: var(--accent);
  background: var(--selection);
  font-weight: 650;
}

.identity {
  flex: 1;
  min-width: 0;

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    font-size: 12px;
    color: var(--secondary);
  }
}

p {
  margin-top: 10px;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}

.error {
  color: var(--danger);
}
</style>
