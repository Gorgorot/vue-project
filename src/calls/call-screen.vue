<script setup lang="ts">
import { computed, onUnmounted, ref, toRef, useTemplateRef, watch } from 'vue';

import Icon from '@/shared/components/icon.vue';
import Modal from '@/widgets/modal.vue';

import type { CallScreenEmits, CallScreenProps } from './call.types';
import { useMicrophone } from './use-microphone';

const props = defineProps<CallScreenProps>();
const emit = defineEmits<CallScreenEmits>();

const audio = useTemplateRef('audio');
const playbackBlocked = ref(false);

const { devices, selectedId, track, isLive, switching, error, toggleMicrophone, switchMicrophone } =
  useMicrophone(toRef(props, 'microphoneSender'));

const seconds = ref(0);
let timer: number | undefined;

const status = computed(() => {
  switch (props.stage) {
    case 'preparing':
      return 'Подготовка звонка…';
    case 'ringing':
      return 'Вызов…';
    case 'connecting':
      return 'Соединяем…';
    case 'reconnecting':
      return 'Восстанавливаем связь…';
    case 'connected':
      return [Math.floor(seconds.value / 60), seconds.value % 60]
        .map((value) => String(value).padStart(2, '0'))
        .join(':');
  }
});

function selectMicrophone(event: Event) {
  const select = event.target as HTMLSelectElement;
  const deviceId = select.value;

  select.value = selectedId.value;
  void switchMicrophone(deviceId);
}

async function playAudio() {
  if (!audio.value || !props.remoteStream) {
    return;
  }

  try {
    await audio.value.play();
    playbackBlocked.value = false;
  } catch {
    playbackBlocked.value = true;
  }
}

watch(() => props.remoteStream, playAudio, { flush: 'post' });

watch(
  () => props.stage,
  (stage) => {
    if (stage === 'connected' && timer === undefined) {
      const started = Date.now();

      timer = window.setInterval(() => {
        seconds.value = Math.floor((Date.now() - started) / 1000);
      }, 1000);
    }
  },
);

onUnmounted(() => window.clearInterval(timer));
</script>

<template>
  <Modal :title="stage === 'connected' ? 'Разговор' : 'Звонок'" @close="emit('hangUp')">
    <div class="call" :class="{ waiting: stage !== 'connected' }">
      <div class="mode">
        <Icon name="phone" />
        Аудиозвонок
      </div>

      <audio ref="audio" :srcObject="remoteStream" autoplay />
      <div class="avatar">
        <Icon name="person" />
      </div>

      <code>{{ otherId }}</code>
      <p :role="stage === 'connected' ? 'timer' : 'status'">{{ status }}</p>

      <button v-if="playbackBlocked" type="button" class="secondary play" @click="playAudio">
        Включить звук собеседника
      </button>

      <label v-if="microphoneSender" class="microphone-picker">
        <span>{{ switching ? 'Переключаем микрофон…' : 'Микрофон' }}</span>
        <select
          :value="selectedId"
          :disabled="switching || !devices.length"
          @change="selectMicrophone"
        >
          <option v-if="!selectedId" value="" disabled>
            {{ track?.label || (track ? 'По умолчанию' : 'Выберите микрофон') }}
          </option>
          <option
            v-for="(device, index) in devices"
            :key="device.deviceId"
            :value="device.deviceId"
          >
            {{ device.label || `Микрофон ${index + 1}` }}
          </option>
        </select>
      </label>
      <p v-if="error" class="device-error" role="alert">{{ error }}</p>

      <div class="controls">
        <button
          type="button"
          :disabled="!track"
          :aria-pressed="isLive"
          aria-label="Микрофон"
          @click="toggleMicrophone"
        >
          <span><Icon :name="isLive ? 'microphone' : 'microphoneOff'" /></span>
          {{ isLive ? 'Выключить' : 'Включить' }}
        </button>
        <button class="hang-up" type="button" @click="emit('hangUp')">
          <span><Icon name="phone" /></span>
          Завершить
        </button>
      </div>
    </div>
  </Modal>
</template>

<style scoped lang="scss">
.call {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  padding: 20px 10px 24px;
  overflow: hidden;
  color: #fff;
  border-radius: 16px;
  background:
    radial-gradient(ellipse at 50% 30%, #425598, transparent 64%),
    linear-gradient(140deg, #25325b, #121831);
}

.mode,
.controls button {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mode {
  color: #e0e6ff;
  font-size: 13px;
}

.avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  margin: 46px 0 42px;
  border-radius: 50%;
  color: #334d9e;
  background: #e2e9ff;

  svg {
    width: 44px;
    height: 44px;
  }

  &::before,
  &::after {
    content: '';
    position: absolute;
    inset: -14px;
    border-radius: inherit;
    border: 1px solid #ffffff36;
    background: #ffffff0a;
  }

  &::after {
    inset: -28px;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .waiting .avatar::before,
  .waiting .avatar::after {
    animation: pulse 2.4s ease-in-out infinite;
  }

  .avatar::after {
    animation-delay: 0.4s;
  }
}

@keyframes pulse {
  50% {
    opacity: 0.4;
    transform: scale(1.09);
  }
}

code {
  font:
    600 clamp(18px, 5vw, 24px)/1.4 ui-monospace,
    Consolas,
    monospace;
  letter-spacing: 0.04em;
}

.call p {
  margin-top: 5px;
  color: #ced7ff;
}

.microphone-picker {
  display: grid;
  gap: 6px;
  width: min(100%, 340px);
  margin-top: 22px;
  color: #e0e6ff;
  font-size: 13px;

  select {
    min-width: 0;
    width: 100%;
    padding: 10px 12px;
    color: white;
    background: #19274b;
    border: 1px solid #ffffff52;
    border-radius: 10px;
    text-overflow: ellipsis;
    font-size: 14px;
    color-scheme: dark;
    cursor: pointer;

    &:disabled {
      cursor: default;
      opacity: 0.75;
    }
  }
}

.call .device-error {
  max-width: 340px;
  color: #ffd1d6;
  font-size: 13px;
}

.controls {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  width: min(100%, 208px);
  margin-top: 22px;

  button {
    flex-direction: column;
    justify-content: flex-end;
    font-size: 12px;
    border-radius: 10px;

    &:focus-visible {
      outline-color: white;
    }

    &:hover span {
      filter: brightness(1.15);
    }
  }

  span {
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    background: #ffffff26;
    border-radius: 50%;
  }

  svg {
    width: 22px;
    height: 22px;
  }

  [aria-pressed='false'] span {
    background: #fff;
    color: #222c50;
  }

  .hang-up span {
    width: 56px;
    height: 56px;
    background: #e43e52;
    transform: rotate(135deg);
  }
}

.controls button:disabled {
  opacity: 0.45;
  cursor: default;
}

.play {
  margin-top: 12px;
  color: white;
}
</style>
