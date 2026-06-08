<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'ghost' | 'outline'
    size?: 'md' | 'lg'
    type?: 'button' | 'submit'
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', disabled: false, block: false },
)
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
  >
    <slot />
  </button>
</template>

<style scoped lang="scss">
.btn {
  @include button-reset;
  @include focus-ring;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  font-weight: 600;
  border-radius: $radius-pill;
  transition: background-color $dur-fast $ease-out, transform $dur-fast $ease-out,
    opacity $dur-fast $ease-out;
  white-space: nowrap;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:not(:disabled):active {
    transform: translateY(1px);
  }

  &--md {
    padding: $space-2 $space-4;
    font-size: $text-sm;
  }
  &--lg {
    padding: $space-3 $space-5;
    font-size: $text-base;
  }
  &--block {
    display: flex;
    width: 100%;
  }

  &--primary {
    background: var(--pm-gold);
    color: #1a1206;
    &:not(:disabled):hover {
      background: var(--pm-gold-bright);
    }
  }
  &--outline {
    border: 1px solid var(--pm-border);
    color: var(--pm-text);
    &:not(:disabled):hover {
      background: var(--pm-surface-3);
    }
  }
  &--ghost {
    color: var(--pm-text-muted);
    &:not(:disabled):hover {
      color: var(--pm-text);
      background: var(--pm-surface-2);
    }
  }
}
</style>
