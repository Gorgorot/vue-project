import { onMounted, onUnmounted, ref, watch } from 'vue';
import type { Ref } from 'vue';

export function useRingtone(ringing: Readonly<Ref<boolean>>) {
  const blocked = ref(false);
  let context: AudioContext | undefined;
  let timer: number | undefined;
  let volume: GainNode | undefined;

  function playChime() {
    if (!context || !volume || context.state !== 'running') {
      return;
    }

    const start = context.currentTime;

    for (const [index, frequency] of [587, 740, 880].entries()) {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      const time = start + index * 0.17;

      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(0.13, time + 0.025);
      envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.62);
      tone.connect(envelope).connect(volume);
      tone.start(time);
      tone.stop(time + 0.65);
    }
  }

  function start() {
    if (!context || context.state !== 'running') {
      blocked.value = true;
      return;
    }

    if (volume || !ringing.value) {
      return;
    }

    blocked.value = false;
    volume = context.createGain();
    volume.connect(context.destination);
    playChime();
    timer = window.setInterval(playChime, 2500);
  }

  function stop() {
    window.clearInterval(timer);
    volume?.disconnect();
    volume = undefined;
    blocked.value = false;
  }

  // Браузер может разрешить звук только после первого действия на странице.
  async function enableSound() {
    try {
      context ??= new AudioContext();

      if (context.state !== 'running') {
        await context.resume();
      }

      if (ringing.value) {
        start();
      }
    } catch {
      blocked.value = ringing.value;
    }
  }

  onMounted(() => {
    window.addEventListener('click', enableSound);
    window.addEventListener('keydown', enableSound);

    if (navigator.userActivation?.hasBeenActive) {
      void enableSound();
    }
  });

  watch(
    ringing,
    (active) => {
      if (active) {
        start();

        if (blocked.value) {
          void enableSound();
        }
      } else {
        stop();
      }
    },
    { flush: 'sync' },
  );

  onUnmounted(() => {
    window.removeEventListener('click', enableSound);
    window.removeEventListener('keydown', enableSound);
    stop();
    void context?.close();
    context = undefined;
  });

  return { blocked, enableSound };
}
