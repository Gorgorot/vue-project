import { TaskStatus } from '@/types/task/task-status';
import type { TaskDraft } from '@/types/task/task.interface';

export function emptyTask(): TaskDraft {
  return {
    title: '',
    description: '',
    status: TaskStatus.NEW,
    priority: 'medium',
    project: '',
    dueDate: '',
    starred: false,
    checklist: [],
  };
}
