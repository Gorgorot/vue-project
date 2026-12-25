import { doc, getDocFromServer, getFirestore, runTransaction } from 'firebase/firestore';
import type { Transaction } from 'firebase/firestore';

import { formatCallId, isCallId } from './call-id-format';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const maxAttempts = 5;

function generateCallId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const characters = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]);

  return formatCallId(characters.join(''));
}

function readCallId(value: unknown): string {
  if (!isCallId(value)) {
    throw new Error('В профиле сохранён некорректный ID для звонков.');
  }

  return value;
}

async function reserveCallId(transaction: Transaction, uid: string): Promise<string> {
  const database = getFirestore();

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const callId = generateCallId();
    const numberRef = doc(database, 'callIds', callId);
    const reservation = await transaction.get(numberRef);

    if (reservation.exists()) {
      continue;
    }

    transaction.set(doc(database, 'callProfiles', uid), { callId });
    transaction.set(numberRef, { uid });

    return callId;
  }

  throw new Error('Не удалось подобрать свободный ID для звонков.');
}

export async function getOrCreateCallId(uid: string): Promise<string> {
  const database = getFirestore();

  return runTransaction(database, async (transaction) => {
    const profile = await transaction.get(doc(database, 'callProfiles', uid));

    if (profile.exists()) {
      return readCallId(profile.get('callId'));
    }

    return reserveCallId(transaction, uid);
  });
}

export async function replaceCallId(uid: string, previousId: string): Promise<string> {
  const database = getFirestore();
  const profileRef = doc(database, 'callProfiles', uid);

  try {
    return await runTransaction(database, async (transaction) => {
      const profile = await transaction.get(profileRef);
      const currentId = readCallId(profile.get('callId'));

      if (currentId !== previousId) {
        return currentId;
      }

      const newId = await reserveCallId(transaction, uid);

      // Старый номер остаётся занят, но больше не указывает на пользователя.
      transaction.set(doc(database, 'callIds', currentId), { retired: true });

      return newId;
    });
  } catch (error) {
    // При одновременной смене с двух устройств правила могут отклонить вторую запись.
    const profile = await getDocFromServer(profileRef);
    const currentId = readCallId(profile.get('callId'));

    if (currentId === previousId) {
      throw error;
    }

    return currentId;
  }
}
