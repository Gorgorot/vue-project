<script setup lang="ts">
import { useTemplateRef } from 'vue';

import { sortLabels } from '@/constants/board';
import { priorities } from '@/constants/tasks';
import Icon from '@/shared/components/icon.vue';
import type { BoardView, SortOrder } from '@/types/board';
import type { Priority } from '@/types/task/task.interface';

import type { TasksHeaderProps, TasksHeaderEmits } from './tasks-header.types';

defineProps<TasksHeaderProps>();

const emit = defineEmits<TasksHeaderEmits>();

const search = defineModel<string>('search', { required: true });
const view = defineModel<BoardView>('view', { required: true });
const priority = defineModel<Priority | ''>('priority', { required: true });
const sort = defineModel<SortOrder>('sort', { required: true });

const searchField = useTemplateRef('searchField');

function focusSearch() {
  searchField.value?.focus();
}

defineExpose({ focusSearch });
</script>

<template>
  <header>
    <div class="heading">
      <button class="icon-button mobile-menu" aria-label="Открыть меню" @click="emit('menu')">
        <Icon name="menu" />
      </button>
      <h1>{{ title }}</h1>
      <span class="total">{{ count }}</span>
      <label class="search">
        <Icon name="search" />
        <input
          ref="searchField"
          v-model="search"
          type="search"
          placeholder="Поиск задач"
          aria-label="Поиск задач"
        />
        <kbd v-if="!search">/</kbd>
      </label>
      <button class="primary" @click="emit('add')">
        <Icon name="plus" />
        Новая задача
      </button>
    </div>

    <div class="toolbar">
      <div class="views">
        <button :aria-pressed="view === 'board'" @click="view = 'board'">
          <Icon name="board" />
          Доска
        </button>
        <button :aria-pressed="view === 'list'" @click="view = 'list'">
          <Icon name="list" />
          Список
        </button>
      </div>

      <div class="filters">
        <label :class="{ active: priority }" title="Фильтр по приоритету">
          <Icon name="filters" />
          <span>{{ priority ? priorities[priority] : 'Фильтр' }}</span>
          <select v-model="priority" aria-label="Приоритет">
            <option value="">Все приоритеты</option>
            <option v-for="(label, value) in priorities" :key="value" :value="value">
              {{ label }}
            </option>
          </select>
        </label>
        <label :class="{ active: sort !== 'default' }" title="Сортировка">
          <Icon name="sort" />
          <span>{{ sortLabels[sort] }}</span>
          <select v-model="sort" aria-label="Сортировка">
            <option value="default">По умолчанию</option>
            <option value="dueDate">По сроку</option>
            <option value="priority">По приоритету</option>
          </select>
        </label>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.heading,
.toolbar,
.views,
.filters,
.filters label,
.views button,
.search {
  display: flex;
  align-items: center;
}

.heading {
  gap: 12px;
}

h1 {
  font-size: clamp(26px, 2.4vw, 36px);
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}

.total {
  font-size: 16px;
  font-weight: 550;
  color: var(--muted);
}

.search {
  margin-left: auto;
  border: 1px solid var(--line);
  height: 41px;
  border-radius: 10px;
  width: clamp(172px, 20vw, 290px);
  padding: 0 11px;
  gap: 9px;
  color: var(--muted);

  &:focus-within {
    border-color: var(--accent);
  }

  input {
    min-width: 0;
    width: 100%;
    color: var(--ink);
    outline: none;
  }

  input::placeholder {
    color: var(--muted);
  }
}

.toolbar {
  justify-content: space-between;
  border-bottom: 1px solid var(--line);
  margin-top: 24px;
}

.views {
  gap: 24px;

  button {
    padding: 13px 2px 14px;
    gap: 8px;
    font-weight: 550;
    color: var(--muted);
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;

    &:hover {
      color: var(--ink);
    }

    &[aria-pressed='true'] {
      color: var(--accent);
      border-color: currentColor;
    }
  }
}

.filters {
  gap: 8px;

  label {
    position: relative;
    border-radius: 8px;
    padding: 7px 10px;
    gap: 7px;
    color: var(--secondary);
    font-size: 13px;

    &:hover {
      background: var(--hover);
    }

    &:focus-within {
      outline: 2px solid var(--accent);
    }

    &.active {
      color: var(--accent);
      background: var(--selection);
    }
  }

  select {
    position: absolute;
    inset: 0;
    opacity: 0;
    width: 100%;
    cursor: pointer;
  }
}

@media (min-width: 1001px) {
  .mobile-menu {
    display: none;
  }
}

@media (max-width: 720px) {
  .heading {
    flex-wrap: wrap;
    gap: 8px;
  }

  .total {
    display: none;
  }

  h1 {
    flex: 1;
    font-size: 22px;
  }

  .primary {
    font-size: 13px;
    gap: 5px;
    padding: 0 10px;
  }

  .search {
    order: 4;
    width: 100%;
    margin-top: 10px;
  }

  .toolbar {
    margin-top: 10px;
  }

  .views {
    gap: 15px;
  }

  .filters {
    gap: 0;
    span {
      display: none;
    }
  }
}
</style>
