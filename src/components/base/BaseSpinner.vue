<script setup lang="ts">
withDefaults(defineProps<{ size?: number; label?: string }>(), {
  size: 24,
  label: 'Loading',
})
</script>

<template>
  <span
    class="spinner"
    role="status"
    :aria-label="label"
    :style="{ width: `${size}px`, height: `${size}px` }"
  />
</template>

<style scoped lang="scss">
.spinner {
  display: inline-block;
  border-radius: 50%;
  border: 2px solid var(--pm-border);
  border-top-color: var(--pm-gold);
  animation: spin 0.7s linear infinite;

  @include reduced-motion {
    animation-duration: 1.4s;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
