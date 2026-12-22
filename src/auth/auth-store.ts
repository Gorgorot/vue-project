import { onScopeDispose, ref } from 'vue';
import { defineStore } from 'pinia';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';

import type { Account } from '@/types/account';

import { getAuthErrorMessage } from './auth-error';
import { getFirebaseAuth, isAuthConfigured, signInWithGoogle, signOutOfBoard } from './firebase';

export const useAuthStore = defineStore('auth', () => {
  const account = ref<Account | null>(null);
  const isReady = ref(!isAuthConfigured);
  const isBusy = ref(false);
  const errorMessage = ref('');

  function updateAccount(user: User | null) {
    if (user) {
      account.value = {
        uid: user.uid,
        name: user.displayName || user.email || 'Аккаунт Google',
        email: user.email,
        photoUrl: user.photoURL,
      };
    } else {
      account.value = null;
    }

    isReady.value = true;
    errorMessage.value = '';
  }

  function handleSessionError() {
    account.value = null;
    isReady.value = true;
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

  return { account, isReady, isBusy, errorMessage, signIn, signOut };
});
