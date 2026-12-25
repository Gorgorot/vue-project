import { onScopeDispose, ref } from 'vue';
import { defineStore } from 'pinia';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';

import type { Account } from '@/types/account';

import { getAuthErrorMessage } from './auth-error';
import { getFirebaseAuth, isAuthConfigured, signInWithGoogle, signOutOfBoard } from './firebase';

export const useAuthStore = defineStore('auth', () => {
  const account = ref<Account | null>(null);
  const callId = ref<string | null>(null);
  const isCallIdLoading = ref(false);
  const isReady = ref(!isAuthConfigured);
  const isBusy = ref(false);
  const errorMessage = ref('');

  function loadCallId() {
    if (!callId.value) {
      return requestCallId();
    }
  }

  async function changeCallId() {
    if (!callId.value) {
      return false;
    }

    return requestCallId(callId.value);
  }

  async function requestCallId(previousId?: string) {
    const currentAccount = account.value;

    if (!currentAccount || isCallIdLoading.value) {
      return false;
    }

    isCallIdLoading.value = true;

    try {
      const { getOrCreateCallId, replaceCallId } = await import('@/calls/call-id');
      const id = previousId
        ? await replaceCallId(currentAccount.uid, previousId)
        : await getOrCreateCallId(currentAccount.uid);

      if (currentAccount !== account.value) {
        return false;
      }

      callId.value = id;

      return true;
    } catch (error) {
      console.error('Ошибка при работе с ID для звонков.', error);

      return false;
    } finally {
      if (currentAccount === account.value) {
        isCallIdLoading.value = false;
      }
    }
  }

  function updateAccount(user: User | null) {
    callId.value = null;
    isCallIdLoading.value = false;

    if (user) {
      account.value = {
        uid: user.uid,
        name: user.displayName || user.email || 'Аккаунт Google',
        email: user.email,
        photoUrl: user.photoURL,
      };

      void loadCallId();
    } else {
      account.value = null;
    }

    isReady.value = true;
    errorMessage.value = '';
  }

  function handleSessionError() {
    updateAccount(null);
    errorMessage.value = 'Не удалось восстановить сеанс. Обновите страницу для повторного входа.';
  }

  if (isAuthConfigured) {
    try {
      const unsubscribe = onAuthStateChanged(getFirebaseAuth(), updateAccount, handleSessionError);

      onScopeDispose(unsubscribe);
    } catch {
      handleSessionError();
    }
  }

  async function signIn() {
    if (isBusy.value || !isReady.value || !isAuthConfigured) {
      return;
    }

    isBusy.value = true;
    errorMessage.value = '';

    try {
      await signInWithGoogle();
    } catch (error) {
      errorMessage.value = getAuthErrorMessage(error);
    } finally {
      isBusy.value = false;
    }
  }

  async function signOut() {
    if (isBusy.value || !account.value) {
      return;
    }

    isBusy.value = true;
    errorMessage.value = '';

    try {
      await signOutOfBoard();
    } catch {
      errorMessage.value = 'Не удалось выйти из аккаунта. Попробуйте ещё раз.';
    } finally {
      isBusy.value = false;
    }
  }

  return {
    account,
    callId,
    isCallIdLoading,
    isReady,
    isBusy,
    errorMessage,
    signIn,
    signOut,
    loadCallId,
    changeCallId,
  };
});
