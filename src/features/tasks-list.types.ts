import type { BoardView } from '@/types/board';
import type { TaskStatus } from '@/types/task/task-status';
import type { Task } from '@/types/task/task.interface';

export interface TasksListProps {
  tasks: Task[];
  view: BoardView;
  today: string;
  doneOnly: boolean;
}

export interface TasksListEmits {
  edit: [id: string];
  add: [status: TaskStatus];
}
