<script setup lang="ts">
import { onUnmounted, ref } from 'vue';

import { useAuthStore } from '@/auth/auth-store';
import Icon from '@/shared/components/icon.vue';
import Modal from '@/widgets/modal.vue';

const auth = useAuthStore();
const showConfirmation = ref(false);
const changeFailed = ref(false);
const statusMessage = ref('');
let resetTimer: number | undefined;

function closeConfirmation() {
  if (auth.isCallIdLoading) {
    return;
  }

  showConfirmation.value = false;
  changeFailed.value = false;
}

async function confirmChange() {
  changeFailed.value = false;

  if (await auth.changeCallId()) {
    showConfirmation.value = false;
    showMessage('ID изменён');
  } else {
    changeFailed.value = true;
  }
}

function showMessage(message: string) {
  statusMessage.value = message;
  window.clearTimeout(resetTimer);
  resetTimer = window.setTimeout(() => {
    statusMessage.value = '';
  }, 3000);
}

async function copyCallId() {
  if (!auth.callId) {
    return;
  }

  try {
    await navigator.clipboard.writeText(auth.callId);
    showMessage('ID скопирован');
  } catch {
    showMessage('Выделите и скопируйте ID вручную');
  }
}

onUnmounted(() => {
  window.clearTimeout(resetTimer);
});
</script>

<template>
  <div class="call-id">
    <div class="heading">
      <span role="status">{{ statusMessage || 'Мой ID для звонков' }}</span>
      <button
        v-if="auth.callId"
        type="button"
        aria-label="Сменить ID для звонков"
        :disabled="auth.isCallIdLoading"
        @click="showConfirmation = true"
      >
        Сменить
      </button>
    </div>

    <div v-if="auth.callId" class="number">
      <code>{{ auth.callId }}</code>
      <button
        class="icon-button"
        type="button"
        title="Скопировать ID"
        aria-label="Скопировать ID для звонков"
        @click="copyCallId"
      >
        <Icon name="copy" />
      </button>
    </div>

    <span v-else-if="auth.isCallIdLoading">Загружаем ID…</span>
    <div v-else class="retry">
      ID недоступен
      <button type="button" @click="auth.loadCallId">Повторить</button>
    </div>
  </div>

  <Modal v-if="showConfirmation" title="Сменить ID для звонков?" @close="closeConfirmation">
    <p>
      Мы создадим новый случайный ID. По старому номеру
      <strong>{{ auth.callId }}</strong>
      дозвониться больше не получится. Вернуть его нельзя.
    </p>

    <p v-if="changeFailed" class="error" role="alert">
      Не удалось сменить ID. Проверьте подключение и повторите попытку.
    </p>

    <div class="actions">
      <button
        type="button"
        class="secondary"
        :disabled="auth.isCallIdLoading"
        @click="closeConfirmation"
      >
        Отмена
      </button>
      <button type="button" class="primary" :disabled="auth.isCallIdLoading" @click="confirmChange">
        {{ auth.isCallIdLoading ? 'Меняем ID…' : 'Сменить ID' }}
      </button>
    </div>
  </Modal>
</template>

<style scoped lang="scss">
.call-id {
  display: grid;
  gap: 2px;
  margin-top: 14px;
  padding: 9px 10px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 12px;
  color: var(--secondary);
}

.heading,
.number,
.retry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 4px;
}

code {
  color: var(--ink);
  font-size: 14px;
  font-weight: 600;
  user-select: all;
}

.retry button,
.heading button {
  color: var(--accent);
  font-weight: 600;
  min-height: 24px;

  &:hover {
    text-decoration: underline;
  }
}

.actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 24px;
}

.error {
  margin-top: 12px;
  color: var(--danger);
}

button:disabled {
  opacity: 0.6;
  cursor: wait;
}
</style>
