<script setup lang="ts">
import { computed } from 'vue'

// A small inline-SVG icon set. Add new icons to PATHS keyed by name.
type IconName =
  | 'check'
  | 'heart'
  | 'heart-filled'
  | 'dots'
  | 'arrow-left'
  | 'external'
  | 'play'
  | 'logout'

const PATHS: Record<IconName, string> = {
  check: 'M20 6 9 17l-5-5',
  heart:
    'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z',
  'heart-filled':
    'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z',
  dots: 'M12 5.5v.01M12 12v.01M12 18.5v.01',
  'arrow-left': 'M19 12H5M12 19l-7-7 7-7',
  external: 'M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5',
  play: 'M8 5v14l11-7z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
}

const props = withDefaults(
  defineProps<{ name: IconName; size?: number; filled?: boolean }>(),
  { size: 22, filled: false },
)

const isFilled = computed(() => props.filled || props.name === 'heart-filled' || props.name === 'play')
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="isFilled ? 'currentColor' : 'none'"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="PATHS[name]" />
  </svg>
</template>

<style scoped lang="scss">
.icon {
  display: block;
  flex: none;
}
</style>
