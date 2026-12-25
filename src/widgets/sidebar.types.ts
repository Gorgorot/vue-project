import type { Section } from '@/types/board';

export interface SidebarProps {
  section: Section;
  project: string;
  today: string;
  dark: boolean;
}

export interface SidebarEmits {
  navigate: [section: Section, project?: string];
  call: [];
  theme: [];
  help: [];
}
