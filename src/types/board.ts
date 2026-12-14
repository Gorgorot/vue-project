import type { Priority } from './task/task.interface';

export type Section = 'all' | 'today' | 'starred' | 'done';
export type BoardView = 'board' | 'list';
export type SortOrder = 'default' | 'dueDate' | 'priority';

export interface TaskFilters {
  section: Section;
  project: string;
  priority: Priority | '';
  search: string;
}
