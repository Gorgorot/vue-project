import { ref } from 'vue';

export function useTheme() {
  const root = document.documentElement;
  const isDark = ref(root.dataset.potokTheme === 'dark');

  function toggleTheme() {
    isDark.value = !isDark.value;

    const theme = isDark.value ? 'dark' : 'light';
    root.dataset.potokTheme = theme;

    try {
      localStorage.setItem('potok-theme', theme);
    } catch {
      // Если браузер запретил запись, тема сохранится до перезагрузки страницы.
    }
  }

  return { isDark, toggleTheme };
}
