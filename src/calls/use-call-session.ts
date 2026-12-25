import { onMounted, onUnmounted, ref, shallowRef } from 'vue';

import { callErrorMessage } from './call-error';
import { connectMicrophone, closePeer, createLocalDescription, createPeer } from './call-peer';
import {
  accept,
  decline,
  findRecipient,
  invite,
  listenToCall,
  removeCall,
  ringingDuration,
} from './call-signaling';
import type { CallSession, CallStage, IncomingCall } from './call.types';

export function useCallSession(uid: string, ownId: string) {
  const session = shallowRef<CallSession | null>(null);
  const microphoneSender = shallowRef<RTCRtpSender | null>(null);
  const remoteStream = shallowRef<MediaStream | null>(null);
  const stage = ref<CallStage>('preparing');
  const message = ref('');
  let timeout: number | undefined;

  function reset(reason: string) {
    const call = session.value;

    if (!call) {
      return;
    }

    session.value = null;
    window.clearTimeout(timeout);
    call.unsubscribe?.();
    closePeer(call.peer);
    microphoneSender.value = null;
    remoteStream.value = null;
    message.value = reason;

    return call;
  }

  function finish(reason = '') {
    const call = reset(reason);

    if (!call) {
      return;
    }

    if (call.published) {
      void removeCall(call.id).catch((error) => console.warn('Не удалось удалить звонок.', error));
    } else if (call.incoming) {
      // До подтверждения ответа не закрываем разговор, который могли принять в другой вкладке.
      void decline(call.id).catch(() => undefined);
    }
  }

  function hangUp() {
    finish();
  }

  function fail(call: CallSession, error: unknown) {
    if (session.value === call) {
      console.error('Ошибка звонка.', error);
      finish(callErrorMessage(error));
    }
  }

  function setDeadline(duration: number, reason: string) {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => finish(reason), duration);
  }

  function handleConnection(state: RTCPeerConnectionState) {
    if (state === 'connected') {
      window.clearTimeout(timeout);
      stage.value = 'connected';
    } else if (state === 'disconnected') {
      stage.value = 'reconnecting';
      setDeadline(12_000, 'Связь с собеседником потеряна.');
    } else if (state === 'failed') {
      finish('Не удалось соединиться напрямую. Попробуйте другую сеть.');
    }
  }

  function begin(otherId: string, invitation?: IncomingCall) {
    if (session.value) {
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
      message.value = 'Для звонков нужен браузер с поддержкой WebRTC и защищённое соединение.';
      return;
    }

    const peer = createPeer({
      onRemoteStream: (stream) => {
        remoteStream.value = stream;
      },
      onConnectionChange: handleConnection,
    });

    const call: CallSession = {
      id: invitation?.id ?? crypto.randomUUID(),
      otherId,
      incoming: !!invitation,
      published: false,
      answer: null,
      peer,
    };

    session.value = call;
    stage.value = 'preparing';
    message.value = '';
    setDeadline(60_000, 'Не удалось подготовить звонок.');

    return call;
  }

  function listen(call: CallSession) {
    call.unsubscribe = listenToCall(
      call.id,
      (answer) => {
        if (session.value !== call) {
          return;
        }

        if (call.incoming) {
          if (call.answer !== answer) {
            reset('Звонок принят на другом устройстве.');
          }
          return;
        }

        if (!call.answer) {
          call.answer = answer;
          stage.value = 'connecting';
          setDeadline(25_000, 'Не удалось соединиться с собеседником.');
          void call.peer
            .setRemoteDescription({ type: 'answer', sdp: answer })
            .catch((error) => fail(call, error));
        }
      },
      (status) => {
        if (session.value !== call) {
          return;
        }

        if (status === 'declined' && !call.incoming) {
          finish('Вызов отклонён.');
        } else {
          reset('Звонок завершён.');
        }
      },
      (error) => fail(call, error),
    );
  }

  async function dial(recipientId: string) {
    const call = begin(recipientId);

    if (!call) {
      return;
    }

    try {
      const receiverUid = await findRecipient(recipientId);

      if (session.value !== call) {
        return;
      }

      if (!receiverUid || receiverUid === uid) {
        finish(receiverUid ? 'Нельзя позвонить себе.' : 'Собеседник с таким ID не найден.');
        return;
      }

      microphoneSender.value = await connectMicrophone(call.peer);
      const offer = await createLocalDescription(call.peer);

      if (session.value !== call) {
        return;
      }

      call.published = true;
      await invite(call.id, {
        callerUid: uid,
        callerId: ownId,
        receiverUid,
        receiverId: recipientId,
        offer,
      });

      if (session.value === call) {
        stage.value = 'ringing';
        setDeadline(ringingDuration, 'Собеседник не ответил.');
        listen(call);
      }
    } catch (error) {
      fail(call, error);
    }
  }

  async function answer(invitation: IncomingCall) {
    const call = begin(invitation.callerId, invitation);

    if (!call) {
      return;
    }

    listen(call);
    setDeadline(invitation.expiresAt.toMillis() - Date.now(), 'Время ответа истекло.');

    try {
      microphoneSender.value = await connectMicrophone(call.peer);
      await call.peer.setRemoteDescription({ type: 'offer', sdp: invitation.offer });
      const sdp = await createLocalDescription(call.peer);

      if (session.value !== call) {
        return;
      }

      call.answer = sdp;
      stage.value = 'connecting';
      await accept(call.id, sdp);

      if (session.value !== call) {
        await removeCall(call.id);
        return;
      }

      call.published = true;

      if (call.peer.connectionState !== 'connected') {
        setDeadline(25_000, 'Не удалось соединиться с собеседником.');
      }
    } catch (error) {
      fail(call, error);
    }
  }

  onMounted(() => window.addEventListener('pagehide', hangUp));

  onUnmounted(() => {
    window.removeEventListener('pagehide', hangUp);
    hangUp();
  });

  return { session, stage, message, microphoneSender, remoteStream, dial, answer, hangUp };
}
