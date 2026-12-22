<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';

import { useAuthStore } from '@/auth/auth-store';

const router = useRouter();
const auth = useAuthStore();

const boardKey = computed(() => {
  if (!auth.isReady) {
    return undefined;
  }

  return auth.account ? `user:${auth.account.uid}` : 'guest';
});

watch(boardKey, (_, previousBoard) => {
  if (previousBoard && router.currentRoute.value.name === 'tasks') {
    router.replace({ path: '/tasks' });
  }
});
</script>

<template>
  <RouterView v-if="auth.isReady" :key="boardKey" />
  <div v-else class="loading" role="status">Открываем доску…</div>
</template>

<style scoped lang="scss">
.loading {
  display: grid;
  min-height: 100dvh;
  place-items: center;
  color: var(--secondary);
}
</style>
