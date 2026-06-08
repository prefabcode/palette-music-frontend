<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseIcon from '@/components/base/BaseIcon.vue'

const auth = useAuthStore()
const router = useRouter()

const initial = computed(() => (auth.user?.email?.[0] ?? '?').toUpperCase())

function signOut() {
  auth.signOut()
  router.replace({ name: 'landing' })
}
</script>

<template>
  <header class="hdr">
    <div class="hdr__inner pm-container">
      <RouterLink :to="{ name: 'browse' }" class="brand" aria-label="Palette home">
        <span class="brand__mark" aria-hidden="true">
          <i style="background: #e11d48" /><i style="background: #d4a017" />
          <i style="background: #2563eb" /><i style="background: #1db954" />
        </span>
        <span class="brand__name">Palette</span>
      </RouterLink>

      <div class="hdr__right">
        <span class="email" :title="auth.user?.email ?? ''">{{ auth.user?.email }}</span>
        <span class="avatar" aria-hidden="true">{{ initial }}</span>
        <button class="signout" type="button" @click="signOut">
          <BaseIcon name="logout" :size="18" />
          <span class="signout__label">Sign out</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.hdr {
  position: sticky;
  top: 0;
  z-index: $z-overlay;
  background: rgba(10, 10, 11, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--pm-border);
}
.hdr__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 56px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  @include focus-ring;

  &__mark {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2px;
    i {
      width: 9px;
      height: 9px;
      border-radius: 2px;
      display: block;
    }
  }
  &__name {
    font-weight: 700;
    font-size: $text-lg;
    letter-spacing: -0.02em;
  }
}
.hdr__right {
  display: flex;
  align-items: center;
  gap: $space-3;
}
.email {
  display: none;
  color: var(--pm-text-muted);
  font-size: $text-sm;
  max-width: 22ch;
  @include truncate;

  @include up($bp-md) {
    display: inline;
  }
}
.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--pm-gold);
  color: #1a1206;
  font-weight: 700;
  font-size: $text-sm;
  flex: none;
}
.signout {
  @include button-reset;
  @include focus-ring;
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  color: var(--pm-text-muted);
  border-radius: $radius-pill;
  padding: $space-2;
  transition: color $dur-fast $ease-out, background $dur-fast $ease-out;

  &:hover {
    color: var(--pm-text);
    background: var(--pm-surface-2);
  }
  &__label {
    display: none;
    font-size: $text-sm;
    font-weight: 600;
    @include up($bp-md) {
      display: inline;
    }
  }
}
</style>
