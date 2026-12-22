import { FirebaseError } from 'firebase/app';

export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return 'Не удалось войти. Попробуйте ещё раз.';
  }

  switch (error.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';

    case 'auth/popup-blocked':
      return 'Разрешите всплывающие окна для этого сайта и повторите вход.';

    case 'auth/network-request-failed':
      return 'Проверьте подключение к интернету и повторите вход.';

    case 'auth/unauthorized-domain':
      return 'Вход через Google недоступен на этом домене.';

    case 'auth/web-storage-unsupported':
      return 'Разрешите браузеру сохранять данные сайта для входа.';

    default:
      return 'Не удалось войти через Google. Попробуйте ещё раз.';
  }
}
