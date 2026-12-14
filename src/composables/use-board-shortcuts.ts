import { onMounted, onUnmounted } from 'vue';

export function useBoardShortcuts(createTask: () => void, focusSearch: () => void) {
  function handleShortcut(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) {
      return;
    }

    if (document.querySelector('dialog[open]')) {
      return;
    }

    const target = event.target;

    if (
      target instanceof HTMLElement &&
      target.closest('input, textarea, select, [contenteditable]')
    ) {
      return;
    }

    if (event.key === '/') {
      event.preventDefault();
      focusSearch();
    }

    if (event.code === 'KeyN') {
      event.preventDefault();
      createTask();
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', handleShortcut);
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', handleShortcut);
  });
}
