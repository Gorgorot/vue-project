import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import type { CallInvitation, IncomingCall } from './call.types';

export const ringingDuration = 45_000;

function callDocument(id: string) {
  return doc(getFirestore(), 'calls', id);
}

export async function findRecipient(callId: string): Promise<string | null> {
  const number = await getDocFromServer(doc(getFirestore(), 'callIds', callId));
  const uid = number.get('uid');

  return typeof uid === 'string' ? uid : null;
}

export function invite(id: string, invitation: CallInvitation) {
  return setDoc(callDocument(id), {
    ...invitation,
    // Поле обязательно в уже опубликованных правилах Firestore.
    withVideo: false,
    status: 'ringing',
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(Date.now() + ringingDuration),
  });
}

export function accept(id: string, answer: string) {
  return updateDoc(callDocument(id), { status: 'accepted', answer, offer: deleteField() });
}

export function decline(id: string) {
  return updateDoc(callDocument(id), { status: 'declined', offer: deleteField() });
}

export function removeCall(id: string) {
  return deleteDoc(callDocument(id));
}

export async function removeExpiredInvitation(id: string) {
  const reference = callDocument(id);

  // Пока вкладка была в фоне, звонок могли принять на другом устройстве.
  await runTransaction(getFirestore(), async (transaction) => {
    const record = await transaction.get(reference);

    if (record.get('status') === 'ringing' && record.get('expiresAt').toMillis() <= Date.now()) {
      transaction.delete(reference);
    }
  });
}

export function listenForInvitations(
  uid: string,
  onChange: (calls: IncomingCall[]) => void,
  onError: (error: Error) => void,
) {
  const calls = query(
    collection(getFirestore(), 'calls'),
    where('receiverUid', '==', uid),
    where('status', '==', 'ringing'),
  );

  return onSnapshot(
    calls,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.metadata.fromCache) {
        return;
      }

      const invitations = snapshot.docs
        .filter((record) => !record.metadata.hasPendingWrites)
        .filter((record) => !record.get('withVideo'))
        .map((record) => ({ ...record.data(), id: record.id }) as IncomingCall);

      onChange(invitations);
    },
    onError,
  );
}

export function listenToCall(
  id: string,
  onAnswer: (answer: string) => void,
  onEnd: (status: 'ended' | 'declined') => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    callDocument(id),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
        return;
      }

      if (!snapshot.exists()) {
        onEnd('ended');
        return;
      }

      const { status, answer } = snapshot.data();

      if (status === 'declined') {
        onEnd('declined');
      } else if (status === 'accepted') {
        onAnswer(answer);
      }
    },
    onError,
  );
}
