<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { renderGoogleButton } from '@/services/google'

// Renders the official "Sign in with Google" button. GIS must already be
// initialized (the auth store does this on app start).
const host = ref<HTMLElement | null>(null)
const failed = ref(false)

onMounted(async () => {
  if (!host.value) return
  try {
    await renderGoogleButton(host.value)
  } catch {
    failed.value = true
  }
})
</script>

<template>
  <div class="gsi">
    <div ref="host" class="gsi__btn" />
    <p v-if="failed" class="gsi__error">
      Google sign-in is unavailable. Check your connection and that
      <code>VITE_GOOGLE_CLIENT_ID</code> is configured.
    </p>
  </div>
</template>

<style scoped lang="scss">
.gsi {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
}
.gsi__btn {
  // GIS renders an iframe/button here; give it room and round corners.
  min-height: 44px;
  color-scheme: light;
}
.gsi__error {
  font-size: $text-sm;
  color: var(--pm-text-muted);
  text-align: center;
  max-width: 30ch;

  code {
    color: var(--pm-gold-bright);
    font-size: 0.85em;
  }
}
</style>
