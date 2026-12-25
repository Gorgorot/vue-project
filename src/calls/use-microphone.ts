import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';
import type { Ref } from 'vue';

import { openMicrophone } from './call-peer';

export function useMicrophone(sender: Readonly<Ref<RTCRtpSender | null>>) {
  const devices = shallowRef<MediaDeviceInfo[]>([]);
  const track = shallowRef<MediaStreamTrack | null>(null);
  const enabled = ref(true);
  const switching = ref(false);
  const error = ref('');
  let disposed = false;
  let pendingTrack: MediaStreamTrack | undefined;

  const selectedId = computed(() => {
    const current = track.value;

    if (!current) {
      return '';
    }

    const id = current.getSettings().deviceId;

    if (id && devices.value.some((device) => device.deviceId === id)) {
      return id;
    }

    return (
      devices.value.find((device) => current.label && device.label === current.label)?.deviceId ??
      ''
    );
  });

  const isLive = computed(() => !!track.value && enabled.value);

  async function refreshDevices() {
    try {
      const available = await navigator.mediaDevices.enumerateDevices();

      devices.value = available.filter((device) => device.kind === 'audioinput' && device.deviceId);
    } catch {
      error.value = 'Не удалось получить список микрофонов.';
    }
  }

  function onDisconnected() {
    track.value = null;
    error.value = 'Микрофон отключён. Выберите другой.';
    void refreshDevices();
  }

  watch(
    sender,
    (current, _, onCleanup) => {
      track.value = current?.track ?? null;

      if (!current) {
        return;
      }

      void refreshDevices();
      navigator.mediaDevices.addEventListener('devicechange', refreshDevices);

      onCleanup(() => navigator.mediaDevices.removeEventListener('devicechange', refreshDevices));
    },
    { immediate: true },
  );

  watch(
    track,
    (current, _, onCleanup) => {
      current?.addEventListener('ended', onDisconnected);
      onCleanup(() => current?.removeEventListener('ended', onDisconnected));
    },
    { immediate: true, flush: 'sync' },
  );

  function toggleMicrophone() {
    if (!track.value) {
      return;
    }

    enabled.value = !enabled.value;
    track.value.enabled = enabled.value;
  }

  async function switchMicrophone(deviceId: string) {
    const audioSender = sender.value;

    if (!audioSender || !deviceId || deviceId === selectedId.value || switching.value) {
      return;
    }

    switching.value = true;
    error.value = '';

    const previous = audioSender.track;

    try {
      const next = await openMicrophone(deviceId);

      if (disposed || audioSender !== sender.value) {
        next.stop();
        return;
      }

      // Применяем актуальное состояние кнопки микрофона только после замены.
      pendingTrack = next;
      next.enabled = false;
      await audioSender.replaceTrack(next);
      previous?.stop();

      if (disposed || audioSender !== sender.value) {
        next.stop();
        return;
      }

      next.enabled = enabled.value;
      track.value = next;
      error.value = '';
      void refreshDevices();
    } catch {
      pendingTrack?.stop();
      error.value = 'Не удалось переключить микрофон. Проверьте устройство и разрешения сайта.';
      void refreshDevices();
    } finally {
      pendingTrack = undefined;
      switching.value = false;
    }
  }

  onScopeDispose(() => {
    disposed = true;
    pendingTrack?.stop();
  });

  return {
    devices,
    selectedId,
    track,
    isLive,
    switching,
    error,
    toggleMicrophone,
    switchMicrophone,
  };
}
