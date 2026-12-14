import type { TaskStatus } from '@/types/task/task-status';

export interface TasksColumnProps {
  status: TaskStatus;
  count: number;
}

export interface TasksColumnEmits {
  add: [];
  dropTask: [id: string];
}
