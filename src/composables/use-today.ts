import { onMounted, onUnmounted, ref } from 'vue';

import { localDate } from '@/features/task-dates';

export function useToday() {
  const today = ref(localDate());

  let timer: number;

  function refresh() {
    today.value = localDate();
  }

  onMounted(() => {
    timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
  });

  onUnmounted(() => {
    clearInterval(timer);
    window.removeEventListener('focus', refresh);
  });

  return today;
}
