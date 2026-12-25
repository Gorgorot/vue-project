import { FirebaseError } from 'firebase/app';

export function callErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return 'Вызов недоступен. Проверьте актуальность ID и правила доступа Firestore.';
      case 'not-found':
        return 'Вызов уже завершён.';
      default:
        return 'Нет связи с сервером звонков. Проверьте подключение.';
    }
  }

  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
        return 'Разрешите доступ к микрофону в настройках сайта.';
      case 'NotFoundError':
      case 'OverconstrainedError':
        return 'Микрофон не найден. Проверьте подключение устройства.';
      case 'NotReadableError':
        return 'Не удалось включить устройство. Возможно, оно занято другим приложением.';
      case 'NetworkError':
        return 'Не удалось найти сетевой адрес для звонка. Проверьте подключение.';
    }
  }

  return 'Не удалось установить соединение. Попробуйте позвонить ещё раз.';
}
