import type { TaskStatus } from '@/types/task/task-status';
import type { Task } from '@/types/task/task.interface';

export interface TaskCardProps {
  task: Task;
  today: string;
  compact: boolean;
}

export interface TaskCardEmits {
  edit: [];
  star: [];
  move: [status: TaskStatus];
}
