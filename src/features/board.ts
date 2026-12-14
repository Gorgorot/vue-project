import { priorityRank } from '@/constants/tasks';
import type { Section, SortOrder, TaskFilters } from '@/types/board';
import { TaskStatus } from '@/types/task/task-status';
import type { Task } from '@/types/task/task.interface';

export function matchesSection(task: Task, section: Section, today: string): boolean {
  switch (section) {
    case 'today':
      return task.dueDate === today;

    case 'starred':
      return task.starred;

    case 'done':
      return task.status === TaskStatus.READY;

    case 'all':
      return true;
  }
}

export function filterTasks(tasks: Task[], filters: TaskFilters, today: string): Task[] {
  const search = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (!matchesSection(task, filters.section, today)) {
      return false;
    }

    if (filters.project && task.project !== filters.project) {
      return false;
    }

    if (filters.priority && task.priority !== filters.priority) {
      return false;
    }

    if (!search) {
      return true;
    }

    const fields = [task.title, task.description, task.project];

    return fields.some((field) => field.toLowerCase().includes(search));
  });
}

function compareDueDates(first: Task, second: Task): number {
  if (first.dueDate === second.dueDate) {
    return 0;
  }

  if (!first.dueDate) {
    return 1;
  }

  if (!second.dueDate) {
    return -1;
  }

  return first.dueDate.localeCompare(second.dueDate);
}

export function sortTasks(tasks: Task[], order: SortOrder): Task[] {
  switch (order) {
    case 'priority':
      return [...tasks].sort(
        (first, second) => priorityRank[first.priority] - priorityRank[second.priority],
      );

    case 'dueDate':
      return [...tasks].sort(compareDueDates);

    case 'default':
      return tasks;
  }
}
