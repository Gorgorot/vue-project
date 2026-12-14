import type { TaskStatus } from './task-status';

export type Priority = 'high' | 'medium' | 'low';
export type Cover = 'forma' | 'waves';

export interface ChecklistItem {
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  project: string;
  dueDate: string;
  starred: boolean;
  checklist: ChecklistItem[];
  cover?: Cover;
}

export type TaskDraft = Omit<Task, 'id'>;
