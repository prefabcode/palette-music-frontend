<script setup lang="ts">
import BaseButton from '@/components/base/BaseButton.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <main class="pm-container notfound">
    <h1>404</h1>
    <p class="muted">We couldn't find that page.</p>
    <BaseButton @click="router.push('/')">Go home</BaseButton>
  </main>
</template>

<style scoped lang="scss">
.notfound {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $space-4;
  text-align: center;
  h1 {
    font-size: $text-4xl;
    color: var(--pm-gold);
  }
}
.muted {
  color: var(--pm-text-muted);
}
</style>
