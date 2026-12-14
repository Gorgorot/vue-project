<script setup lang="ts">
import { computed } from 'vue';

import { priorities, taskStatusNames } from '@/constants/tasks';
import { dateLabel } from '@/features/task-dates';
import Icon from '@/shared/components/icon.vue';
import { TaskStatus } from '@/types/task/task-status';
import { projectColor } from '@/utils/project-color';

import type { TaskCardProps, TaskCardEmits } from './task-card.types';
import TaskCover from './task-cover.vue';

const props = defineProps<TaskCardProps>();
const emit = defineEmits<TaskCardEmits>();

const completed = computed(() => props.task.checklist.filter((item) => item.done).length);
const isDone = computed(() => props.task.status === TaskStatus.READY);

const isOverdue = computed(() => {
  const { dueDate } = props.task;

  return Boolean(dueDate) && dueDate < props.today && !isDone.value;
});

function changeStatus(event: Event) {
  const select = event.target as HTMLSelectElement;

  emit('move', select.value as TaskStatus);
}
</script>

<template>
  <article class="card" :class="{ compact, finished: isDone }">
    <TaskCover v-if="task.cover && !compact" :design="task.cover" />

    <div class="card-heading">
      <span class="tag" :data-color="projectColor(task.project)">
        {{ task.project || 'Без проекта' }}
      </span>

      <button
        class="star icon-button"
        :aria-pressed="task.starred"
        :aria-label="task.starred ? 'Убрать из важных' : 'В важные'"
        @click="emit('star')"
      >
        <Icon name="starred" />
      </button>
    </div>

    <h3>
      <button class="open-task" @click="emit('edit')">{{ task.title || 'Без названия' }}</button>
    </h3>

    <p v-if="task.description && !compact">{{ task.description }}</p>

    <div v-if="task.checklist.length" class="progress-row">
      <Icon name="tasks" />
      <span>{{ completed }}/{{ task.checklist.length }}</span>
      <progress
        v-if="!compact"
        :value="completed"
        :max="task.checklist.length"
        aria-label="Готовность подзадач"
      />
    </div>

    <div class="metadata">
      <span class="date" :class="{ overdue: isOverdue }">
        <Icon name="today" />
        {{ task.dueDate ? dateLabel(task.dueDate, today) : 'Без срока' }}
      </span>
      <span
        class="priority"
        :class="task.priority"
        :title="priorities[task.priority] + ' приоритет'"
      >
        <i></i>
        <i></i>
        <i></i>
        <span>{{ priorities[task.priority] }}</span>
      </span>
      <label v-if="compact" class="status-select">
        <select :value="task.status" aria-label="Статус задачи" @change="changeStatus">
          <option v-for="(label, value) in taskStatusNames" :key="value" :value="value">
            {{ label }}
          </option>
        </select>
      </label>
    </div>
  </article>
</template>

<style scoped lang="scss">
.card[draggable='true'] {
  cursor: grab;
}

.card {
  padding: 16px;
  position: relative;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--card-border);
  border-radius: 13px;
  box-shadow:
    0 2px 3px #16245406,
    0 1px 2px #16245404;
  transition:
    border-color 0.16s,
    box-shadow 0.16s;

  &:hover {
    border-color: var(--subtle);
    box-shadow: 0 3px 8px #1624540b;
  }

  &:focus-within {
    border-color: var(--accent);
  }
}

.card-heading,
.metadata,
.date,
.priority,
.progress-row {
  display: flex;
  align-items: center;
}

.card-heading {
  justify-content: space-between;
  gap: 6px;
}

.cover {
  margin: -5px -5px 13px;
}

.tag {
  color: var(--tag-ink);
  background: var(--tint);
  font-size: 11.5px;
  line-height: 1.4;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  overflow-wrap: anywhere;
}

.star {
  color: var(--subtle);
  position: relative;
  z-index: 1;
  margin: -4px -6px -4px 0;

  &:hover {
    color: #da9006;
  }

  &[aria-pressed='true'] {
    color: #f2ad22;
  }

  &[aria-pressed='true'] svg {
    fill: currentColor;
  }
}

h3 {
  margin-top: 11px;
  font-size: 16px;
  letter-spacing: -0.025em;
  font-weight: 650;
  line-height: 1.35;
}

.open-task {
  text-align: left;
  overflow-wrap: anywhere;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 13px;
  }
}

p {
  margin-top: 6px;
  font-size: 13.5px;
  color: var(--secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.metadata,
.progress-row {
  color: var(--muted);
  gap: 7px;
  font-size: 12px;
  font-weight: 500;

  svg {
    width: 15px;
    height: 15px;
  }
}

.metadata {
  margin-top: 16px;
  justify-content: space-between;
  flex-wrap: wrap;
}

.date {
  gap: 6px;
}

.overdue {
  color: var(--danger);
}

.priority {
  gap: 2px;
  align-items: baseline;

  i {
    width: 3px;
    border-radius: 1px;
    background: var(--subtle);
    height: 5px;
  }

  i:nth-child(2) {
    height: 9px;
  }

  i:nth-child(3) {
    height: 13px;
  }

  span {
    margin-left: 4px;
  }

  &.high i {
    background: #e46451;
  }

  &.medium i:nth-child(-n + 2) {
    background: #e1a025;
  }

  &.low i:first-child {
    background: #46a79b;
  }
}

.progress-row {
  margin-top: 14px;
}

progress {
  appearance: none;
  flex: 1;
  width: 0;
  height: 5px;
  overflow: hidden;
  border: 0;
  border-radius: 6px;
  color: var(--accent);
  background: var(--line);

  &::-webkit-progress-bar {
    background: var(--line);
  }

  &::-webkit-progress-value {
    background: currentColor;
    border-radius: 6px;
  }

  &::-moz-progress-bar {
    background: currentColor;
  }
}

.finished {
  progress {
    color: var(--success);
  }

  h3 {
    text-decoration: line-through;
    color: var(--secondary);
  }
}

.compact {
  display: flex;
  align-items: center;
  gap: 16px;

  h3 {
    margin: 0;
    flex: 1;
    font-size: 15px;
  }

  .metadata,
  .progress-row {
    margin: 0;
    gap: 12px;
  }

  .card-heading {
    flex-direction: row-reverse;
    justify-content: flex-end;
    width: 21%;
    gap: 12px;
  }

  .date {
    min-width: 82px;
  }

  .priority {
    min-width: 78px;
  }

  select {
    position: relative;
    z-index: 1;
    padding: 6px;
    cursor: pointer;
    color: var(--secondary);
  }
}

@media (max-width: 790px) {
  .compact {
    flex-wrap: wrap;
    gap: 10px;

    .card-heading {
      width: auto;
    }

    h3 {
      flex: 1 1 100%;
    }

    .metadata {
      width: 100%;
      gap: 6px;
    }

    .priority {
      min-width: 0;
    }

    .priority span {
      display: none;
    }

    .date {
      min-width: 0;
    }
  }
}
</style>
