<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

import { priorities, taskStatusNames } from '@/constants/tasks';
import Icon from '@/shared/components/icon.vue';
import Modal from '@/widgets/modal.vue';

import type { TaskModalProps, TaskModalEmits } from './task-modal.types';

const props = defineProps<TaskModalProps>();
const emit = defineEmits<TaskModalEmits>();

const form = reactive({
  ...props.initial,
  checklist: props.initial.checklist.map((item) => ({ ...item })),
});

const newItem = ref('');
const confirmDelete = ref(false);
const attemptedSubmit = ref(false);

const titleError = computed(() => attemptedSubmit.value && !form.title.trim());

function addItem() {
  const title = newItem.value.trim();

  if (title) {
    form.checklist.push({ title, done: false });
  }

  newItem.value = '';
}

function resolveProjectName(): string {
  const project = form.project.trim();
  const existingProject = props.projects.find(
    (name) => name.toLowerCase() === project.toLowerCase(),
  );

  return existingProject ?? project;
}

function saveTask() {
  attemptedSubmit.value = true;

  if (titleError.value || confirmDelete.value) {
    return;
  }

  addItem();

  emit('save', {
    ...form,
    title: form.title.trim(),
    description: form.description.trim(),
    project: resolveProjectName(),
  });
}
</script>

<template>
  <Modal :title="editing ? 'Редактировать задачу' : 'Новая задача'" @close="emit('close')">
    <form novalidate @submit.prevent="saveTask">
      <label>
        Название
        <input
          v-model="form.title"
          autofocus
          placeholder="Что нужно сделать?"
          maxlength="160"
          required
          :aria-invalid="titleError"
          name="title"
        />
        <span v-if="titleError" role="alert">Введите название задачи</span>
      </label>

      <label>
        Описание
        <textarea
          v-model="form.description"
          placeholder="Детали задачи"
          rows="3"
          name="description"
        ></textarea>
      </label>

      <div class="field-grid">
        <label>
          Статус
          <select v-model="form.status" name="status">
            <option v-for="(label, status) in taskStatusNames" :key="status" :value="status">
              {{ label }}
            </option>
          </select>
        </label>

        <label>
          Приоритет
          <select v-model="form.priority" name="priority">
            <option v-for="(label, level) in priorities" :key="level" :value="level">
              {{ label }}
            </option>
          </select>
        </label>

        <label>
          Проект
          <input
            v-model="form.project"
            list="projects"
            maxlength="48"
            placeholder="Название"
            name="project"
          />
          <datalist id="projects">
            <option v-for="name in projects" :key="name" :value="name"></option>
          </datalist>
        </label>

        <label>
          Срок
          <input v-model="form.dueDate" type="date" name="dueDate" />
        </label>
      </div>

      <section>
        <h3>Подзадачи</h3>

        <div v-for="(item, index) in form.checklist" :key="index" class="flex items-center gap-2">
          <label class="check">
            <input v-model="item.done" type="checkbox" />
            <span :class="{ 'line-through': item.done }">{{ item.title }}</span>
          </label>
          <button
            type="button"
            class="icon-button"
            aria-label="Удалить подзадачу"
            @click="form.checklist.splice(index, 1)"
          >
            <Icon name="close" />
          </button>
        </div>

        <div class="flex items-center gap-2">
          <input
            v-model="newItem"
            aria-label="Новая подзадача"
            placeholder="Добавить подзадачу"
            maxlength="120"
            @keydown.enter.prevent="addItem"
          />
          <button
            type="button"
            class="icon-button"
            aria-label="Добавить подзадачу"
            @click="addItem"
          >
            <Icon name="plus" />
          </button>
        </div>
      </section>

      <div class="field-grid">
        <label class="check">
          <input v-model="form.starred" type="checkbox" />
          Важная задача
        </label>

        <label>
          Обложка
          <select v-model="form.cover" name="cover">
            <option :value="undefined">Без обложки</option>
            <option value="forma">Forma</option>
            <option value="waves">Волны</option>
          </select>
        </label>
      </div>

      <footer v-if="confirmDelete">
        <strong>Удалить задачу?</strong>
        <button type="button" class="secondary" @click="confirmDelete = false">Нет</button>
        <button type="button" class="primary danger" @click="emit('remove')">Удалить</button>
      </footer>

      <footer v-else>
        <button
          v-if="editing"
          type="button"
          class="icon-button remove"
          aria-label="Удалить задачу"
          @click="confirmDelete = true"
        >
          <Icon name="trash" />
        </button>
        <button type="button" class="secondary" @click="emit('close')">Отмена</button>
        <button type="submit" class="primary">{{ editing ? 'Сохранить' : 'Создать' }}</button>
      </footer>
    </form>
  </Modal>
</template>

<style scoped lang="scss">
form {
  display: grid;
  gap: 16px;
}

label,
h3 {
  font-weight: 600;
  font-size: 13px;
}

label {
  display: grid;
  gap: 6px;
  min-width: 0;
}

h3 {
  margin-bottom: 6px;
}

.check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 450;
  flex: 1;
  cursor: pointer;
  overflow-wrap: anywhere;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

input:not([type='checkbox']),
textarea,
select {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 9px 10px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  font-size: 14px;
  font-weight: 400;
  border-radius: 8px;
  resize: vertical;

  &[aria-invalid='true'] {
    border-color: var(--danger);
  }
}

input[type='checkbox'] {
  width: 16px;
  height: 16px;
  accent-color: var(--accent);
  flex-shrink: 0;
}

[role='alert'],
.remove {
  color: var(--danger);
}

footer {
  display: flex;
  gap: 9px;
  justify-content: flex-end;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  flex-wrap: wrap;

  strong,
  .remove {
    margin-right: auto;
  }
}

.danger {
  background: #c93743;
}
</style>
