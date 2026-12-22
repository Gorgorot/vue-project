import { ref, watch } from 'vue';
import { storeToRefs } from 'pinia';

import { useTasksStore } from '@/features/tasks';
import { getTaskStorageKey, readTasks, writeTasks } from '@/features/task-storage';

export function useTaskPersistence(uid?: string) {
  const { tasks } = storeToRefs(useTasksStore());
  const storageError = ref('');
  const storageKey = getTaskStorageKey(uid);

  try {
    tasks.value = readTasks(storageKey);
  } catch {
    tasks.value = [];

    // Не подключаем запись, чтобы не затереть данные, которые не удалось прочитать.
    storageError.value = 'Не удалось прочитать данные. Изменения останутся только в этой вкладке.';

    return { storageError };
  }

  function saveChanges() {
    try {
      writeTasks(storageKey, tasks.value);
      storageError.value = '';
    } catch {
      storageError.value =
        'Не удалось сохранить задачи на устройстве. Проверьте доступ к хранилищу.';
    }
  }

  watch(tasks, saveChanges, { deep: true });

  return { storageError };
}
