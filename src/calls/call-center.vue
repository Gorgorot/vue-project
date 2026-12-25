<script setup lang="ts">
import { computed, ref } from 'vue';

import Modal from '@/widgets/modal.vue';

import CallDialog from './call-dialog.vue';
import CallScreen from './call-screen.vue';
import { decline } from './call-signaling';
import type { CallCenterProps } from './call.types';
import { useCallSession } from './use-call-session';
import { useIncomingCalls } from './use-incoming-calls';
import { useRingtone } from './use-ringtone';

const props = defineProps<CallCenterProps>();
const dialing = defineModel<boolean>('dialing', { required: true });

const { session, stage, message, microphoneSender, remoteStream, dial, answer, hangUp } =
  useCallSession(props.uid, props.ownId);

const { notification, unavailable, subscribe } = useIncomingCalls(props.uid, props.ownId);
const dismissedId = ref('');
const incoming = computed(() => {
  if (session.value || notification.value?.id === dismissedId.value) {
    return null;
  }

  return notification.value;
});

const ringing = computed(() => !!incoming.value);
const { blocked, enableSound } = useRingtone(ringing);

function startCall(recipientId: string) {
  dialing.value = false;
  void dial(recipientId);
}

function answerCall() {
  const call = incoming.value;

  if (!call) {
    return;
  }

  dialing.value = false;
  dismissedId.value = call.id;
  void answer(call);
}

async function declineCall() {
  const call = incoming.value;

  if (!call) {
    return;
  }

  dismissedId.value = call.id;

  try {
    await decline(call.id);
  } catch (error) {
    console.warn('Не удалось отклонить звонок.', error);
  }
}
</script>

<template>
  <CallScreen
    v-if="session"
    :other-id="session.otherId"
    :stage="stage"
    :microphone-sender="microphoneSender"
    :remote-stream="remoteStream"
    @hang-up="hangUp"
  />

  <Modal v-else-if="incoming" :key="incoming.id" title="Входящий звонок" @close="declineCall">
    <div class="invitation">
      <span>ID собеседника</span>
      <code>{{ incoming.callerId }}</code>
      <button v-if="blocked" type="button" class="sound" @click="enableSound">
        Включить звук звонка
      </button>
      <div class="actions">
        <button type="button" class="secondary decline" @click="declineCall">Отклонить</button>
        <button type="button" class="primary" @click="answerCall">Ответить</button>
      </div>
    </div>
  </Modal>

  <Modal v-else-if="message" title="Звонок" @close="message = ''">
    <p role="status">{{ message }}</p>
    <div class="actions">
      <button type="button" class="primary" @click="message = ''">Закрыть</button>
    </div>
  </Modal>

  <CallDialog v-else-if="dialing" :own-id="ownId" @dial="startCall" @close="dialing = false" />

  <div v-if="unavailable" role="alert" class="warning">
    Входящие звонки недоступны.
    <button type="button" @click="subscribe">Повторить</button>
  </div>
</template>

<style scoped lang="scss">
.invitation {
  text-align: center;
  color: var(--secondary);
}

code {
  display: block;
  margin-top: 6px;
  color: var(--ink);
  font-size: clamp(18px, 5vw, 26px);
  font-weight: 600;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}

.decline {
  color: var(--danger);
}

.warning {
  position: fixed;
  inset: auto 16px 16px auto;
  z-index: 20;
  max-width: calc(100vw - 32px);
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 3px 20px #10172c18;
}

.sound,
.warning button {
  color: var(--accent);
  font-weight: 600;
  padding: 6px;
}
</style>
