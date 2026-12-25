<script setup lang="ts">
import { computed, defineAsyncComponent, ref, useTemplateRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '@/auth/auth-store';
import { useBoardShortcuts } from '@/composables/use-board-shortcuts';
import { useTaskEditor } from '@/composables/use-task-editor';
import { useTaskPersistence } from '@/composables/use-task-persistence';
import { useTheme } from '@/composables/use-theme';
import { useToday } from '@/composables/use-today';
import { sectionTitles } from '@/constants/board';
import { filterTasks, sortTasks } from '@/features/board';
import { emptyTask } from '@/features/task-draft';
import { useTasksStore } from '@/features/tasks';
import type { BoardView, Section, SortOrder } from '@/types/board';
import { TaskStatus } from '@/types/task/task-status';
import type { Priority } from '@/types/task/task.interface';

import TaskModal from '@/features/task-modal.vue';
import TasksList from '@/features/tasks-list.vue';
import Icon from '@/shared/components/icon.vue';
import Modal from '@/widgets/modal.vue';
import Sidebar from '@/widgets/sidebar.vue';
import TasksHeader from '@/widgets/tasks-header.vue';

const CallCenter = defineAsyncComponent(() => import('@/calls/call-center.vue'));

const route = useRoute();
const router = useRouter();
const store = useTasksStore();
const auth = useAuthStore();

const { storageError } = useTaskPersistence(auth.account?.uid);
const { isDark, toggleTheme } = useTheme();
const today = useToday();

const { newTask, currentTask, editorDraft, editTask, closeEditor, saveTask, deleteTask } =
  useTaskEditor();

const header = useTemplateRef('header');
const menu = useTemplateRef('menu');
const showHelp = ref(false);
const showCallDialog = ref(false);

const view = ref<BoardView>('board');
const search = ref('');
const priority = ref<Priority | ''>('');
const sort = ref<SortOrder>('default');

const section = computed<Section>(() => {
  const key = route.query.section;

  if (typeof key === 'string' && Object.hasOwn(sectionTitles, key)) {
    return key as Section;
  }

  return 'all';
});

const project = computed(() => {
  return typeof route.query.project === 'string' ? route.query.project : '';
});

const title = computed(() => project.value || sectionTitles[section.value]);

const visibleTasks = computed(() => {
  const filters = {
    section: section.value,
    project: project.value,
    search: search.value,
    priority: priority.value,
  };

  const filteredTasks = filterTasks(store.tasks, filters, today.value);

  return sortTasks(filteredTasks, sort.value);
});

function resetFilters() {
  search.value = '';
  priority.value = '';
}

function navigate(section: Section, project?: string) {
  menu.value?.close();
  resetFilters();

  router.push({
    path: '/tasks',
    query: {
      section: section === 'all' ? undefined : section,
      project,
    },
  });
}

function createDraft(status?: TaskStatus) {
  const defaultStatus = section.value === 'done' ? TaskStatus.READY : TaskStatus.NEW;

  newTask.value = {
    ...emptyTask(),
    project: project.value,
    status: status ?? defaultStatus,
    priority: priority.value || 'medium',
    starred: section.value === 'starred',
    dueDate: section.value === 'today' ? today.value : '',
  };
}

function openHelp() {
  menu.value?.close();
  showHelp.value = true;
}

function openCallDialog() {
  menu.value?.close();
  showCallDialog.value = true;
}

useBoardShortcuts(createDraft, () => header.value?.focusSearch());
</script>

<template>
  <div class="workspace">
    <aside class="desktop-sidebar">
      <Sidebar
        :section="section"
        :project="project"
        :today="today"
        :dark="isDark"
        @navigate="navigate"
        @call="openCallDialog"
        @theme="toggleTheme"
        @help="openHelp"
      />
    </aside>

    <dialog ref="menu" class="drawer" aria-label="Навигация" @click.self="menu?.close()">
      <Sidebar
        :section="section"
        :project="project"
        :today="today"
        :dark="isDark"
        @navigate="navigate"
        @call="openCallDialog"
        @theme="toggleTheme"
        @help="openHelp"
      />
      <button class="icon-button" aria-label="Закрыть меню" @click="menu?.close()">
        <Icon name="close" />
      </button>
    </dialog>

    <main>
      <TasksHeader
        ref="header"
        v-model:search="search"
        v-model:view="view"
        v-model:priority="priority"
        v-model:sort="sort"
        :title="title"
        :count="visibleTasks.length"
        @add="createDraft"
        @menu="menu?.showModal()"
      />

      <p v-if="storageError" class="notice" role="alert">{{ storageError }}</p>

      <TasksList
        v-if="visibleTasks.length"
        :tasks="visibleTasks"
        :today="today"
        :view="view"
        :done-only="section === 'done'"
        @edit="editTask"
        @add="createDraft"
      />

      <div v-else class="empty-state">
        <template v-if="search || priority">
          <Icon name="search" />
          <h2>Задач по этим условиям нет</h2>
          <button class="secondary" @click="resetFilters">Сбросить фильтры</button>
        </template>

        <template v-else>
          <Icon name="all" />
          <h2>Здесь пока нет задач</h2>
          <button class="secondary" @click="createDraft()">Добавить задачу</button>
        </template>
      </div>
    </main>
  </div>

  <TaskModal
    v-if="editorDraft"
    :key="currentTask?.id"
    :initial="editorDraft"
    :editing="!!currentTask"
    :projects="store.projects"
    @close="closeEditor"
    @save="saveTask"
    @remove="deleteTask"
  />

  <Modal v-else-if="route.params.id" title="Задача не найдена" @close="closeEditor">
    <p>Проверьте ссылку или откройте доску на устройстве, где была создана задача.</p>
    <button class="primary mt-5" @click="closeEditor">К доске</button>
  </Modal>

  <CallCenter
    v-if="auth.account && auth.callId"
    :key="auth.callId"
    v-model:dialing="showCallDialog"
    :uid="auth.account.uid"
    :own-id="auth.callId"
  />

  <Modal v-if="showHelp" title="Как пользоваться доской" @close="showHelp = false">
    <div class="grid gap-4 leading-relaxed">
      <p>Откройте карточку, чтобы изменить её, добавить подзадачи или удалить.</p>
      <p>
        Перетаскивайте карточки между колонками. На телефоне статус можно выбрать в карточке или в
        списке.
      </p>
      <p>
        Введите новое название в поле «Проект». Оно появится в меню вместе с первой задачей проекта.
      </p>
      <p>
        <kbd>N</kbd>
        Новая задача ·
        <kbd>/</kbd>
        Поиск ·
        <kbd>Esc</kbd>
        Закрыть окно
      </p>
      <p>
        У гостя и каждого аккаунта своя доска в этом браузере. Примеры есть только на гостевой
        доске. Задачи не синхронизируются между устройствами.
      </p>
    </div>
  </Modal>
</template>

<style lang="scss" scoped>
.workspace {
  display: grid;
  grid-template-columns: 242px minmax(0, 1fr);
}

.desktop-sidebar {
  height: 100dvh;
  position: sticky;
  top: 0;
}

main {
  width: 100%;
  max-width: 1620px;
  margin-inline: auto;
  align-self: start;
  padding: 38px clamp(22px, 3vw, 56px);
}

header {
  margin-bottom: 24px;
}

.drawer {
  position: fixed;
  inset: 0 auto 0 0;
  width: min(300px, 90vw);
  height: 100dvh;
  max-height: none;
  color: var(--ink);

  &::backdrop {
    background: #0e182955;
  }

  button {
    position: absolute;
    right: 12px;
    top: 32px;
  }
}

.empty-state {
  display: grid;
  justify-items: center;
  gap: 15px;
  padding: 14vh 0;
  color: var(--secondary);
}

.empty-state svg {
  width: 32px;
  height: 32px;
}

.empty-state h2 {
  font-size: 18px;
  font-weight: 600;
}

.notice {
  color: var(--danger);
  margin-bottom: 12px;
}

@media (max-width: 1000px) {
  .desktop-sidebar {
    display: none;
  }

  .workspace {
    grid-template-columns: minmax(0, 1fr);
  }

  main {
    padding: 24px 18px;
  }
}

@media (max-width: 720px) {
  main {
    padding: 22px 14px;
  }

  header {
    margin-bottom: 16px;
  }
}
</style>
