<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </RouterView>
</template>

<style scoped lang="scss">
.fade-enter-active,
.fade-leave-active {
  transition: opacity $dur-base $ease-out;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@include reduced-motion {
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>
