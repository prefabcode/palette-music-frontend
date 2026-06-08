<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import GoogleSignInButton from '@/components/GoogleSignInButton.vue'

// Phase 0: minimal landing — enough to sign in and verify the bootstrap.
// Phase 1 will build this into the full marketing page.
const auth = useAuthStore()
const router = useRouter()

// Sign-in happens via a GIS callback (not a navigation), so redirect into the
// app as soon as auth succeeds — covers both fresh sign-in and silent
// auto-select on load. `immediate` handles the already-authenticated case.
watch(
  () => auth.isAuthenticated,
  (authed) => {
    if (authed) router.replace({ name: 'browse' })
  },
  { immediate: true },
)
</script>

<template>
  <main class="landing">
    <div class="landing__inner pm-container">
      <div class="brand">
        <span class="brand__mark" aria-hidden="true">
          <i style="background: #e11d48" /><i style="background: #d4a017" />
          <i style="background: #2563eb" /><i style="background: #1db954" />
        </span>
        <h1 class="brand__name">Palette</h1>
      </div>

      <p class="tagline">
        Discover new music by working through curated top-100 album lists — by
        decade, by year. Mark what you've heard. Complete the canon.
      </p>

      <div class="signin">
        <GoogleSignInButton />
        <p v-if="auth.error" class="signin__error">{{ auth.error }}</p>
      </div>
    </div>
  </main>
</template>

<style scoped lang="scss">
.landing {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(
      1200px 600px at 50% -10%,
      rgba(212, 160, 23, 0.12),
      transparent 60%
    ),
    var(--pm-surface-1);
}
.landing__inner {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-5;
  padding-top: $space-8;
  padding-bottom: $space-8;
}
.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;

  &__mark {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
    i {
      width: 18px;
      height: 18px;
      border-radius: 4px;
      display: block;
    }
  }
  &__name {
    font-size: $text-4xl;
    letter-spacing: -0.03em;
  }
}
.tagline {
  max-width: 38ch;
  color: var(--pm-text-muted);
  font-size: $text-lg;
}
.signin {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  margin-top: $space-3;

  &__error {
    color: var(--pm-danger);
    font-size: $text-sm;
    max-width: 36ch;
  }
}
</style>
