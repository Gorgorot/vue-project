<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';

import Icon from '@/shared/components/icon.vue';
import Modal from '@/widgets/modal.vue';

import { formatCallId, isCallId } from './call-id-format';
import type { CallDialogEmits, CallDialogProps } from './call.types';

const props = defineProps<CallDialogProps>();
const emit = defineEmits<CallDialogEmits>();

const input = useTemplateRef('recipient');
const code = ref('');
const submitted = ref(false);

const recipientId = computed(() => formatCallId(code.value));

const error = computed(() => {
  if (recipientId.value === props.ownId) {
    return 'Это ваш ID. Введите ID собеседника.';
  }

  if (submitted.value && !isCallId(recipientId.value)) {
    return 'Нужно 12 символов. Используйте латинские буквы без I и O и цифры от 2 до 9.';
  }

  return '';
});

function startCall() {
  submitted.value = true;

  if (error.value) {
    input.value?.focus();
    return;
  }

  emit('dial', recipientId.value);
}
</script>

<template>
  <Modal title="Новый звонок" @close="emit('close')">
    <form @submit.prevent="startCall">
      <label>
        ID собеседника
        <input
          ref="recipient"
          v-model="code"
          type="text"
          autofocus
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          placeholder="K7FM-92DX-4RPT"
          :aria-invalid="!!error"
          aria-describedby="call-id-hint"
        />
      </label>
      <p id="call-id-hint" :class="{ error }" aria-live="polite">
        {{ error || 'Введите или вставьте код. Дефисы можно пропустить.' }}
      </p>

      <button type="submit" class="primary" :disabled="!code.trim() || !!error">
        <Icon name="phone" />
        Позвонить
      </button>
      <p class="notice">Понадобится доступ к микрофону.</p>
    </form>
  </Modal>
</template>

<style scoped lang="scss">
label {
  font-weight: 600;
}

input[type='text'] {
  display: block;
  width: 100%;
  margin: 8px 0;
  padding: 13px 15px;
  border: 1px solid var(--subtle);
  border-radius: 10px;
  font:
    600 18px/1.4 ui-monospace,
    Consolas,
    monospace;
  text-transform: uppercase;
  letter-spacing: 0.08em;

  &::placeholder {
    color: var(--muted);
    font-weight: 400;
  }

  &[aria-invalid='true'] {
    border-color: var(--danger);
    outline-color: var(--danger);
  }
}

p {
  font-size: 13px;
  color: var(--secondary);
}

.error {
  color: var(--danger);
}

.primary {
  margin-top: 22px;
  width: 100%;
  min-height: 46px;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.notice {
  text-align: center;
  margin-top: 12px;
}
</style>
