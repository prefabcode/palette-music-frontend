<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import BaseIcon from '@/components/base/BaseIcon.vue'

withDefaults(defineProps<{ label?: string }>(), { label: 'More options' })

const open = ref(false)
const trigger = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const pos = ref<{ top: number; right: number }>({ top: 0, right: 0 })

async function toggle() {
  if (open.value) return close()
  // Anchor the panel to the trigger's bottom-right.
  const rect = trigger.value!.getBoundingClientRect()
  pos.value = { top: rect.bottom + 6, right: window.innerWidth - rect.right }
  open.value = true
  await nextTick()
  panel.value?.focus()
}

function close() {
  open.value = false
  trigger.value?.focus()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') close()
}

onBeforeUnmount(() => (open.value = false))
</script>

<template>
  <button
    ref="trigger"
    type="button"
    class="trigger"
    :aria-label="label"
    :aria-expanded="open"
    @click.stop="toggle"
  >
    <BaseIcon name="dots" :size="20" />
  </button>

  <Teleport to="body">
    <div v-if="open" class="overlay" @click="close">
      <div
        ref="panel"
        class="panel"
        tabindex="-1"
        :style="{ top: `${pos.top}px`, right: `${pos.right}px` }"
        @click.stop
        @keydown="onKeydown"
      >
        <!-- Slot receives `close` so items can dismiss after acting. -->
        <slot :close="close" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped lang="scss">
.trigger {
  @include button-reset;
  @include focus-ring;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: var(--pm-text-muted);
  transition: color $dur-fast $ease-out, background $dur-fast $ease-out;

  &:hover {
    color: var(--pm-text);
    background: var(--pm-surface-3);
  }
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: $z-menu;
}
.panel {
  position: fixed;
  min-width: 200px;
  max-width: calc(100vw - #{$space-4} * 2);
  background: var(--pm-surface-3);
  border: 1px solid var(--pm-border);
  border-radius: $radius-md;
  box-shadow: $shadow-lg;
  padding: $space-2;
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
</style>
