<script setup lang="ts">
import { computed } from 'vue'
import type { StreamerName } from '@/api/types'
import { STREAMER_BRAND } from '@/composables/useStreamers'

const props = withDefaults(
  defineProps<{ name: StreamerName; size?: number }>(),
  { size: 30 },
)

const brand = computed(() => STREAMER_BRAND[props.name])
</script>

<template>
  <span
    class="chip"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      background: brand.color,
      fontSize: `${Math.round(size * (brand.short.length > 1 ? 0.34 : 0.46))}px`,
    }"
  >
    {{ brand.short }}
  </span>
</template>

<style scoped lang="scss">
.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  color: #fff;
  font-weight: 800;
  letter-spacing: -0.02em;
  flex: none;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.25);
}
</style>
