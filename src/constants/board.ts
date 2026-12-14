import type { Section, SortOrder } from '@/types/board';

export const sectionTitles: Record<Section, string> = {
  all: 'Все задачи',
  today: 'Сегодня',
  starred: 'Важные',
  done: 'Завершённые',
};

export const sortLabels: Record<SortOrder, string> = {
  default: 'Сортировка',
  dueDate: 'По сроку',
  priority: 'По приоритету',
};

export const taskDragType = 'application/x-task-id';
