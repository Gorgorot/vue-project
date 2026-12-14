<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue';

import Icon from '@/shared/components/icon.vue';

import type { ModalProps, ModalEmits } from './modal.types';

defineProps<ModalProps>();

const emit = defineEmits<ModalEmits>();

const dialog = useTemplateRef('dialog');

onMounted(() => {
  dialog.value?.showModal();
});
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :aria-label="title"
      @cancel.prevent="emit('close')"
      @click.self="emit('close')"
    >
      <div class="modal-body">
        <header class="flex items-center justify-between gap-4">
          <h2>{{ title }}</h2>
          <button type="button" class="icon-button" aria-label="Закрыть" @click="emit('close')">
            <Icon name="close" />
          </button>
        </header>

        <slot />
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped lang="scss">
dialog {
  margin: auto;
  width: min(550px, 94vw);
  max-height: 92dvh;
  background: var(--surface);
  color: var(--ink);
  border-radius: 18px;
  box-shadow: 0 25px 100px #0e162a30;

  &::backdrop {
    background: #10172c66;
    backdrop-filter: blur(3px);
  }
}

.modal-body {
  padding: clamp(18px, 4vw, 28px);
}

header {
  margin-bottom: 20px;
}

h2 {
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.03em;
}
</style>
