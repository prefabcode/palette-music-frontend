<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ listened: number; total: number }>()

const pct = computed(() =>
  props.total > 0 ? Math.round((props.listened / props.total) * 100) : 0,
)
const complete = computed(() => props.total > 0 && props.listened === props.total)
</script>

<template>
  <div class="progress">
    <div class="progress__meta">
      <span class="progress__count">
        <strong>{{ listened }}</strong> of {{ total }} listened
      </span>
      <span class="progress__pct" :class="{ 'is-complete': complete }">
        {{ complete ? 'Complete 🎉' : `${pct}%` }}
      </span>
    </div>
    <div
      class="progress__track"
      role="progressbar"
      :aria-valuenow="pct"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="progress__fill" :class="{ 'is-complete': complete }" :style="{ width: `${pct}%` }" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.progress {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}
.progress__meta {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: $text-sm;
  color: var(--pm-text-muted);

  strong {
    color: var(--pm-text);
    font-weight: 700;
  }
}
.progress__pct {
  font-weight: 600;
  color: var(--pm-gold-bright);

  &.is-complete {
    color: var(--pm-success);
  }
}
.progress__track {
  height: 8px;
  border-radius: $radius-pill;
  background: var(--pm-surface-3);
  overflow: hidden;
}
.progress__fill {
  height: 100%;
  border-radius: $radius-pill;
  background: linear-gradient(90deg, var(--pm-gold), var(--pm-gold-bright));
  transition: width $dur-base $ease-out;

  &.is-complete {
    background: var(--pm-success);
  }

  @include reduced-motion {
    transition: none;
  }
}
</style>
