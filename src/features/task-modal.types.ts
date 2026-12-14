import type { TaskDraft } from '@/types/task/task.interface';

export interface TaskModalProps {
  initial: TaskDraft;
  editing: boolean;
  projects: string[];
}

export interface TaskModalEmits {
  close: [];
  save: [draft: TaskDraft];
  remove: [];
}
