<script setup lang="ts">
import { ref } from 'vue';

import { taskDragType } from '@/constants/board';
import { taskStatusNames } from '@/constants/tasks';
import Icon from '@/shared/components/icon.vue';
import { TaskStatus } from '@/types/task/task-status';

import type { TasksColumnProps, TasksColumnEmits } from './tasks-column.types';

defineProps<TasksColumnProps>();

const emit = defineEmits<TasksColumnEmits>();

const highlighted = ref(false);

function onDragOver(event: DragEvent) {
  if (!event.dataTransfer?.types.includes(taskDragType)) {
    return;
  }

  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  highlighted.value = true;
}

function onDragLeave(event: DragEvent) {
  const column = event.currentTarget as HTMLElement;

  if (event.relatedTarget instanceof Node && column.contains(event.relatedTarget)) {
    return;
  }

  highlighted.value = false;
}

function onDrop(event: DragEvent) {
  highlighted.value = false;

  const id = event.dataTransfer?.getData(taskDragType);

  if (id) {
    emit('dropTask', id);
  }
}
</script>

<template>
  <section
    class="column"
    :class="{ highlighted }"
    :aria-label="taskStatusNames[status]"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
  >
    <div class="column-bar">
      <Icon v-if="status === TaskStatus.READY" name="done" class="complete" />
      <span v-else class="circle" :class="{ started: status === TaskStatus.IN_PROGRESS }"></span>
      <h2>{{ taskStatusNames[status] }}</h2>
      <span class="count">{{ count }}</span>
      <button
        class="icon-button"
        :aria-label="'Добавить в «' + taskStatusNames[status] + '»'"
        @click="emit('add')"
      >
        <Icon name="plus" />
      </button>
    </div>

    <slot />

    <button v-if="!count" class="empty" @click="emit('add')">
      <Icon name="plus" />
      Добавить задачу
    </button>
  </section>
</template>

<style lang="scss" scoped>
.column {
  padding: 0 12px 12px;
  min-width: 0;
  border-radius: 16px;
  background: var(--column);
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: background 0.15s;

  &.highlighted {
    border-color: var(--accent);
    background: var(--selection);
  }
}

.column-bar {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 2px 0 6px;

  h2 {
    font-size: 15px;
    font-weight: 650;
    letter-spacing: -0.015em;
  }

  button {
    margin-left: auto;
  }
}

.circle {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px dashed var(--muted);

  &.started {
    border: 2px solid var(--accent);
    background: linear-gradient(90deg, var(--accent) 50%, transparent 50%) content-box;
    padding: 1px;
  }
}

.complete {
  color: var(--success);
  stroke-width: 2.4;
}

.count {
  padding: 1px 7px;
  border-radius: 7px;
  background: var(--counter);
  color: var(--secondary);
  font-size: 12px;
  font-weight: 600;
}

.empty {
  border-radius: 10px;
  border: 1px dashed var(--subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 24px 4px;
  color: var(--muted);

  &:hover {
    color: var(--accent);
  }
}
</style>
