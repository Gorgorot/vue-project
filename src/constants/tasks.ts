import { TaskStatus } from '@/types/task/task-status';
import type { Priority } from '@/types/task/task.interface';

export const taskStatusNames: Record<TaskStatus, string> = {
  [TaskStatus.NEW]: 'К выполнению',
  [TaskStatus.IN_PROGRESS]: 'В работе',
  [TaskStatus.READY]: 'Готово',
};

export const priorities: Record<Priority, string> = {
  high: 'Высокий',
  medium: 'Средний',
  low: 'Низкий',
};

export const priorityRank: Record<Priority, number> = {
  high: 1,
  medium: 2,
  low: 3,
};
