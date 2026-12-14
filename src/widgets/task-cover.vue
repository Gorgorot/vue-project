<script setup lang="ts">
import type { TaskCoverProps } from './task-cover.types';

defineProps<TaskCoverProps>();
</script>

<template>
  <div class="cover" :class="design" aria-hidden="true">
    <template v-if="design === 'forma'">
      <span>
        Forma
        <sup>®</sup>
      </span>

      <div class="rosette">
        <i v-for="petal in 14" :key="petal" :style="{ rotate: (petal * 180) / 14 + 'deg' }"></i>
      </div>
    </template>

    <template v-else>
      <i v-for="line in 32" :key="line" :style="{ '--line-number': line }"></i>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.cover {
  container-type: inline-size;
  position: relative;
  height: clamp(104px, 9.3vw, 150px);
  overflow: hidden;
  border-radius: 9px;
  isolation: isolate;
}

.forma {
  background: linear-gradient(118deg, #ffdab1 0%, #ffa26b 48%, #ff623d);
  color: #281e22;
  display: flex;
  align-items: center;

  span {
    padding-left: 6%;
    font-size: 15cqw;
    font-weight: 650;
    line-height: 1;
    letter-spacing: -0.085em;
    font-family: Arial, sans-serif;
  }

  sup {
    font-size: 0.28em;
    vertical-align: super;
    margin-left: 0.3em;
  }
}

.rosette {
  position: absolute;
  width: 55%;
  aspect-ratio: 1;
  right: -7%;
  top: 50%;
  transform: translateY(-50%) rotate(-12deg) skewX(-10deg);

  i {
    position: absolute;
    inset: 0 45%;
    border-radius: 100%;
    background: #281e22;
  }
}

.waves {
  background:
    radial-gradient(ellipse at 75% 100%, #839aff, transparent 62%),
    linear-gradient(115deg, #242481, #4656f7 65%, #828eff);

  i {
    position: absolute;
    width: 87%;
    height: 180%;
    left: calc(-33% + var(--line-number) * 2.5%);
    top: calc(-88% + var(--line-number) * 1.98%);
    border: 2px solid #ccf9ff;
    border-radius: 49% 51% 42% 58%;
    transform: rotate(calc(-50deg + var(--line-number) * 3.2deg));
    opacity: 0.8;
  }
}
</style>
