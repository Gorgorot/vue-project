import { priorities } from '@/constants/tasks';
import { TaskStatus } from '@/types/task/task-status';
import type { Task } from '@/types/task/task.interface';

import { sampleTasks } from './sample-tasks';
import { emptyTask } from './task-draft';

const guestStorageKey = 'tasks';

export function getTaskStorageKey(uid?: string): string {
  return uid ? `potok:tasks:${uid}` : guestStorageKey;
}

function isValidChecklist(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every((item) => {
    return item && typeof item.title === 'string' && typeof item.done === 'boolean';
  });
}

function readTask(value: unknown): Task {
  if (!value || typeof value !== 'object') {
    throw new Error('Некорректная запись задачи');
  }

  const task = value as Partial<Task>;

  if (typeof task.id !== 'string' || !task.id) {
    throw new Error('Отсутствует идентификатор задачи');
  }

  if (!task.status || !Object.values(TaskStatus).includes(task.status)) {
    throw new Error('Неизвестный статус задачи');
  }

  // В первой версии сохранялись только id, title, description и status.
  const result = { ...emptyTask(), ...task, id: task.id };
  const fields = [result.title, result.description, result.project, result.dueDate];

  if (fields.some((field) => typeof field !== 'string')) {
    throw new Error('Некорректные текстовые поля задачи');
  }

  if (typeof result.priority !== 'string' || !Object.hasOwn(priorities, result.priority)) {
    throw new Error('Неизвестный приоритет задачи');
  }

  if (!isValidChecklist(result.checklist)) {
    throw new Error('Некорректный список подзадач');
  }

  if (result.dueDate && Number.isNaN(Date.parse(`${result.dueDate}T12:00:00`))) {
    throw new Error('Некорректный срок задачи');
  }

  return result;
}

// Раньше при первом изменении личной доски в неё сохранялись и гостевые примеры.
function withoutGuestExamples(tasks: Task[]): Task[] {
  const examples = new Map(sampleTasks().map((task) => [task.id, task]));

  return tasks.filter((task) => {
    const example = examples.get(task.id);

    if (!example) {
      return true;
    }

    // Сохраняем карточки, которые пользователь переписал под себя.
    return (
      task.title !== example.title ||
      task.description !== example.description ||
      task.project !== example.project ||
      task.checklist.length !== example.checklist.length ||
      task.checklist.some((item, index) => item.title !== example.checklist[index]?.title)
    );
  });
}

export function readTasks(storageKey: string): Task[] {
  const isGuest = storageKey === guestStorageKey;
  const saved = localStorage.getItem(storageKey);

  if (saved === null) {
    return isGuest ? sampleTasks() : [];
  }

  const records: unknown = JSON.parse(saved);

  if (!Array.isArray(records)) {
    throw new Error('Некорректный список задач');
  }

  const tasks = records.map(readTask);
  const ids = new Set(tasks.map((task) => task.id));

  if (ids.size !== tasks.length) {
    throw new Error('Идентификаторы задач повторяются');
  }

  return isGuest ? tasks : withoutGuestExamples(tasks);
}

export function writeTasks(storageKey: string, tasks: Task[]) {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}
