import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router';

import TasksPage from '@/pages/tasks-page.vue';

const useHashHistory = import.meta.env.MODE === 'github-pages' || location.protocol === 'file:';

const history = useHashHistory
  ? createWebHashHistory(import.meta.env.BASE_URL)
  : createWebHistory(import.meta.env.BASE_URL);

export const router = createRouter({
  history,
  routes: [
    { path: '/', redirect: '/tasks' },
    { path: '/tasks/:id?', name: 'tasks', component: TasksPage },
    { path: '/:pathMatch(.*)*', redirect: '/tasks' },
  ],
});
