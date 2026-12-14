import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useTasksStore } from '@/features/tasks';
import type { TaskDraft } from '@/types/task/task.interface';

export function useTaskEditor() {
  const route = useRoute();
  const router = useRouter();
  const store = useTasksStore();

  const newTask = ref<TaskDraft | null>(null);
  const currentTask = computed(() => store.getTask(String(route.params.id)));
  const editorDraft = computed(() => currentTask.value ?? newTask.value);

  function editTask(id: string) {
    router.push({
      name: 'tasks',
      params: { id },
      query: route.query,
      state: { fromBoard: true },
    });
  }

  function closeEditor() {
    newTask.value = null;

    if (!route.params.id) {
      return;
    }

    if (history.state?.fromBoard) {
      router.back();

      return;
    }

    // При открытии прямой ссылки предыдущая страница может быть вне приложения.
    router.replace({ path: '/tasks', query: route.query });
  }

  function saveTask(draft: TaskDraft) {
    if (currentTask.value) {
      store.updateTask(currentTask.value.id, draft);
    } else {
      store.addTask(draft);
    }

    closeEditor();
  }

  function deleteTask() {
    if (currentTask.value) {
      store.removeTaskById(currentTask.value.id);
    }

    closeEditor();
  }

  return {
    newTask,
    currentTask,
    editorDraft,
    editTask,
    closeEditor,
    saveTask,
    deleteTask,
  };
}
