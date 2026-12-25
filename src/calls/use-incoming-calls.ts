import { computed, onMounted, onUnmounted, ref, shallowRef } from 'vue';

import { listenForInvitations, removeExpiredInvitation } from './call-signaling';
import type { IncomingCall } from './call.types';

export function useIncomingCalls(uid: string, ownId: string) {
  const focused = ref(false);
  const incoming = shallowRef<IncomingCall | null>(null);
  const unavailable = ref(false);
  let invitations: IncomingCall[] = [];
  let stopListening: (() => void) | undefined;
  let expirationTimer: number | undefined;
  const cleanupTimers = new Map<string, number>();

  function scheduleCleanup(calls: IncomingCall[]) {
    for (const [id, timer] of cleanupTimers) {
      if (!calls.some((call) => call.id === id)) {
        window.clearTimeout(timer);
        cleanupTimers.delete(id);
      }
    }

    for (const call of calls) {
      if (cleanupTimers.has(call.id)) {
        continue;
      }

      // Обычно вызывающий удаляет приглашение сам. Даём ему время на запись.
      const delay = Math.max(0, call.expiresAt.toMillis() - Date.now() + 10_000);
      const timer = window.setTimeout(() => {
        void removeExpiredInvitation(call.id).catch((error) => {
          console.warn('Не удалось удалить просроченный вызов.', error);
        });
      }, delay);

      cleanupTimers.set(call.id, timer);
    }
  }

  function updateFocus() {
    // В фоновой вкладке браузер может задержать таймер истечения звонка.
    showNext();
    focused.value = document.visibilityState === 'visible' && document.hasFocus();
  }

  function onBlur() {
    focused.value = false;
  }

  function showNext() {
    window.clearTimeout(expirationTimer);

    const now = Date.now();
    const next = invitations
      .filter((call) => call.receiverId === ownId && call.expiresAt.toMillis() > now)
      .sort((a, b) => a.createdAt.toMillis() - b.createdAt.toMillis())[0];

    incoming.value = next ?? null;

    if (next) {
      const remaining = next.expiresAt.toMillis() - now;
      expirationTimer = window.setTimeout(showNext, remaining);
    }
  }

  function subscribe() {
    stopListening?.();
    unavailable.value = false;

    stopListening = listenForInvitations(
      uid,
      (calls) => {
        invitations = calls;
        scheduleCleanup(calls);
        showNext();
      },
      (error) => {
        console.error('Ошибка подписки на входящие звонки.', error);
        invitations = [];
        scheduleCleanup([]);
        showNext();
        unavailable.value = true;
      },
    );
  }

  onMounted(() => {
    updateFocus();
    window.addEventListener('focus', updateFocus);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', updateFocus);
    subscribe();
  });

  onUnmounted(() => {
    stopListening?.();
    scheduleCleanup([]);
    window.clearTimeout(expirationTimer);
    window.removeEventListener('focus', updateFocus);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', updateFocus);
  });

  const notification = computed(() => (focused.value ? incoming.value : null));

  return { notification, unavailable, subscribe };
}
