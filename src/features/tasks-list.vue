<script setup lang="ts">
import { computed } from 'vue';

import { taskDragType } from '@/constants/board';
import { TaskStatus } from '@/types/task/task-status';
import TaskCard from '@/widgets/task-card.vue';
import TasksColumn from '@/widgets/tasks-column.vue';

import { useTasksStore } from './tasks';
import type { TasksListProps, TasksListEmits } from './tasks-list.types';

const props = defineProps<TasksListProps>();
const emit = defineEmits<TasksListEmits>();

const store = useTasksStore();

const columns = computed(() => {
  const statuses = props.doneOnly ? [TaskStatus.READY] : Object.values(TaskStatus);

  return statuses.map((status) => ({
    status,
    tasks: props.tasks.filter((task) => task.status === status),
  }));
});

function startDrag(event: DragEvent, id: string) {
  if (!event.dataTransfer) {
    return;
  }

  event.dataTransfer.setData(taskDragType, id);
  event.dataTransfer.effectAllowed = 'move';
}
</script>

<template>
  <div v-if="view === 'board'" class="board" :class="{ single: doneOnly }">
    <TasksColumn
      v-for="column in columns"
      :key="column.status"
      :status="column.status"
      :count="column.tasks.length"
      @add="emit('add', column.status)"
      @drop-task="store.moveTask($event, column.status)"
    >
      <TaskCard
        v-for="task in column.tasks"
        :key="task.id"
        :task="task"
        :today="today"
        :compact="false"
        draggable="true"
        @dragstart="startDrag($event, task.id)"
        @edit="emit('edit', task.id)"
        @star="store.toggleStar(task.id)"
      />
    </TasksColumn>
  </div>

  <div v-else class="flex flex-col gap-2">
    <TaskCard
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      :today="today"
      compact
      @edit="emit('edit', task.id)"
      @star="store.toggleStar(task.id)"
      @move="store.moveTask(task.id, $event)"
    />
  </div>
</template>

<style lang="scss" scoped>
.board {
  display: grid;
  gap: clamp(12px, 1.5vw, 24px);
  grid-template-columns: repeat(3, minmax(0, 1fr));
  min-height: calc(100dvh - 211px);

  &.single {
    grid-template-columns: 1fr;
    min-height: auto;
  }
}

@media (max-width: 760px) {
  .board {
    grid-template-columns: 1fr;
  }
}
</style>
