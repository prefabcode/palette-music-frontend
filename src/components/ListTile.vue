<script setup lang="ts">
import { computed } from 'vue'
import { tileGradient } from '@/utils/display'

const props = defineProps<{ listName: string; slug: string }>()

const background = computed(() => tileGradient(props.slug))
</script>

<template>
  <RouterLink
    :to="{ name: 'list-detail', params: { slug } }"
    class="tile"
    :style="{ background }"
  >
    <span class="tile__sheen" aria-hidden="true" />
    <span class="tile__name">{{ listName }}</span>
  </RouterLink>
</template>

<style scoped lang="scss">
.tile {
  position: relative;
  display: flex;
  align-items: flex-end;
  aspect-ratio: 1 / 1;
  padding: $space-3;
  border-radius: $radius-lg;
  overflow: hidden;
  box-shadow: $shadow-sm;
  border: 1px solid rgba(255, 255, 255, 0.06);
  isolation: isolate;
  transition: transform $dur-base $ease-out, box-shadow $dur-base $ease-out;
  @include focus-ring;

  &:hover {
    transform: translateY(-3px);
    box-shadow: $shadow-md;
  }
  &:active {
    transform: translateY(-1px);
  }

  @include reduced-motion {
    transition: none;
    &:hover {
      transform: none;
    }
  }

  // Subtle top-light gloss for depth.
  &__sheen {
    position: absolute;
    inset: 0;
    background: radial-gradient(
      120% 80% at 0% 0%,
      rgba(255, 255, 255, 0.18),
      transparent 55%
    );
    z-index: -1;
  }

  &__name {
    font-weight: 700;
    font-size: $text-lg;
    line-height: 1.15;
    letter-spacing: -0.01em;
    color: #fff;
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
    @include line-clamp(2);

    @include up($bp-md) {
      font-size: $text-xl;
    }
  }
}
</style>
