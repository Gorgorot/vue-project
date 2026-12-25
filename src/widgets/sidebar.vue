<script setup lang="ts">
import { computed } from 'vue';

import AccountPanel from '@/auth/account-panel.vue';
import { useAuthStore } from '@/auth/auth-store';
import { sectionTitles } from '@/constants/board';
import { matchesSection } from '@/features/board';
import { useTasksStore } from '@/features/tasks';
import Icon from '@/shared/components/icon.vue';
import type { Section } from '@/types/board';
import { projectColor } from '@/utils/project-color';

import type { SidebarProps, SidebarEmits } from './sidebar.types';

const props = defineProps<SidebarProps>();
const emit = defineEmits<SidebarEmits>();

const store = useTasksStore();
const auth = useAuthStore();
const sections = Object.keys(sectionTitles) as Section[];

const navigation = computed(() => {
  return sections.map((section) => {
    const tasks = store.tasks.filter((task) => matchesSection(task, section, props.today));

    return {
      section,
      title: sectionTitles[section],
      count: tasks.length,
    };
  });
});
</script>

<template>
  <div class="sidebar">
    <div class="brand">
      <span class="logo" aria-hidden="true">
        <i></i>
        <i></i>
        <i></i>
      </span>
      Поток
    </div>

    <nav aria-label="Задачи">
      <button
        v-for="item in navigation"
        :key="item.section"
        :aria-current="!project && item.section === section ? 'page' : undefined"
        @click="emit('navigate', item.section)"
      >
        <Icon :name="item.section" />
        {{ item.title }}
        <span class="count">{{ item.count }}</span>
      </button>
    </nav>

    <nav v-if="store.projects.length" class="projects" aria-label="Проекты">
      <h2>Проекты</h2>
      <button
        v-for="name in store.projects"
        :key="name"
        :aria-current="name === project ? 'page' : undefined"
        @click="emit('navigate', 'all', name)"
      >
        <span class="project-dot" :data-color="projectColor(name)"></span>
        <span class="project-name">{{ name }}</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      <button v-if="auth.callId" type="button" class="call-button" @click="emit('call')">
        <Icon name="phone" />
        Позвонить
      </button>
      <button @click="emit('help')">
        <Icon name="help" />
        Как пользоваться
      </button>
      <button role="switch" :aria-checked="dark" @click="emit('theme')">
        <Icon :name="dark ? 'sun' : 'moon'" />
        Тёмная тема
        <span class="switch"></span>
      </button>

      <AccountPanel />
    </div>
  </div>
</template>

<style scoped lang="scss">
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 30px;
  padding: 31px 16px 22px;
  height: 100%;
  overflow: auto;
  background: var(--sidebar);
  border-right: 1px solid var(--line);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 25px;
  letter-spacing: -1px;
  font-weight: 750;
  margin: 0 14px 6px;
}

.logo {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: 3px;
  transform: skew(-17deg);

  i {
    width: 7px;
    height: 28px;
    border-radius: 2px;
    background: var(--accent);

    &:nth-child(2) {
      height: 21px;
    }

    &:last-child {
      height: 14px;
    }
  }
}

button {
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
  min-height: 43px;
  margin: 3px 0;
  padding: 0 13px;
  border-radius: 9px;
  color: var(--secondary);
  font-weight: 500;
  text-align: left;

  &:hover {
    background: var(--hover);
  }

  &[aria-current] {
    color: var(--accent);
    background: var(--selection);
    font-weight: 650;

    .count {
      color: inherit;
    }
  }
}

.count {
  margin-left: auto;
  font-size: 13px;
  color: var(--muted);
}

.projects {
  border-top: 1px solid var(--line);
  padding-top: 24px;

  h2 {
    color: var(--muted);
    font-weight: 600;
    margin: 0 13px 10px;
    font-size: 13px;
  }

  button {
    min-height: 38px;
  }
}

.project-name {
  overflow-wrap: anywhere;
  padding-block: 6px;
}

.project-dot {
  flex: 0 0 10px;
  height: 10px;
  background: var(--dot);
  margin: 0 4px;
  border-radius: 3px;
}

.sidebar-footer {
  margin-top: auto;
}

.call-button {
  margin-bottom: 12px;
  background: var(--selection);
  color: var(--accent);
  font-weight: 600;

  &:hover {
    background: color-mix(in srgb, var(--accent) 12%, var(--selection));
  }
}

.switch {
  margin-left: auto;
  background: var(--subtle);
  border-radius: 20px;
  width: 31px;
  padding: 3px;

  &::after {
    content: '';
    display: block;
    border-radius: 50%;
    width: 12px;
    height: 12px;
    background: white;
  }
}

[aria-checked='true'] .switch {
  background: var(--accent);

  &::after {
    margin-left: auto;
  }
}
</style>
