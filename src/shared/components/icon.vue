<script setup lang="ts">
import { paths } from './icon-paths';
import type { IconProps } from './icon.types';

defineProps<IconProps>();
</script>

<template>
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="paths[name]" />
  </svg>
</template>
