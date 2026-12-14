import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { v4 as createId } from 'uuid';

import type { TaskStatus } from '@/types/task/task-status';
import type { Task, TaskDraft } from '@/types/task/task.interface';

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([]);

  const projects = computed(() => {
    const names = tasks.value.map((task) => task.project).filter(Boolean);
    const uniqueNames = [...new Set(names)];

    return uniqueNames.sort((first, second) => first.localeCompare(second, 'ru'));
  });

  function getTask(id: string) {
    return tasks.value.find((task) => task.id === id);
  }

  function addTask(draft: TaskDraft) {
    tasks.value.unshift({ ...draft, id: createId() });
  }

  function updateTask(id: string, draft: TaskDraft) {
    const task = getTask(id);

    if (task) {
      Object.assign(task, draft);
    }
  }

  function moveTask(id: string, status: TaskStatus) {
    const task = getTask(id);

    if (task) {
      task.status = status;
    }
  }

  function toggleStar(id: string) {
    const task = getTask(id);

    if (task) {
      task.starred = !task.starred;
    }
  }

  function removeTaskById(id: string) {
    const index = tasks.value.findIndex((task) => task.id === id);

    if (index >= 0) {
      tasks.value.splice(index, 1);
    }
  }

  return {
    tasks,
    projects,
    getTask,
    addTask,
    updateTask,
    moveTask,
    toggleStar,
    removeTaskById,
  };
});
