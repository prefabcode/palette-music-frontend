<script setup lang="ts">
import { computed, ref } from 'vue'
import type { StreamerName, UserAlbum } from '@/api/types'
import { resolveStreamers, STREAMER_LABEL } from '@/composables/useStreamers'
import { useIsDesktop } from '@/composables/useMediaQuery'
import { useSwipe } from '@/composables/useSwipe'
import BaseIcon from '@/components/base/BaseIcon.vue'
import StreamerIcon from '@/components/streamers/StreamerIcon.vue'
import OverflowMenu from '@/components/OverflowMenu.vue'

const props = defineProps<{ album: UserAlbum; preferred: StreamerName | null }>()
const emit = defineEmits<{
  'toggle-listened': [next: boolean]
  'toggle-favorite': [next: boolean]
}>()

const isDesktop = useIsDesktop()
const streamers = computed(() => resolveStreamers(props.album, props.preferred))

// Show the "..." when there are overflow links, or always on mobile (favorite
// lives in the overflow menu on mobile).
const showOverflow = computed(
  () => !isDesktop.value || streamers.value.overflow.length > 0,
)

// Mobile swipe left->right marks listened (shortcut; the check is the two-way toggle).
const rowEl = ref<HTMLElement | null>(null)
const { dragX, swiping } = useSwipe(rowEl, {
  onSwipeRight: () => {
    if (!props.album.hasListened) emit('toggle-listened', true)
  },
})

function toggleListened() {
  emit('toggle-listened', !props.album.hasListened)
}
function toggleFavorite() {
  emit('toggle-favorite', !props.album.hasFavorited)
}

const contentStyle = computed(() => ({
  transform: `translateX(${dragX.value}px)`,
  transition: swiping.value ? 'none' : `transform ${200}ms cubic-bezier(0.16,1,0.3,1)`,
}))
</script>

<template>
  <li ref="rowEl" class="row" :class="{ 'row--listened': album.hasListened }">
    <!-- Swipe-to-listen reveal (mobile) -->
    <div
      class="row__hint"
      aria-hidden="true"
      :style="{ opacity: Math.min(dragX / 60, 1) }"
    >
      <BaseIcon name="check" :size="22" />
    </div>

    <div class="row__content" :style="contentStyle">
      <img class="row__art" :src="album.imageUrl" :alt="`${album.albumName} cover`" loading="lazy" />

      <div class="row__info">
        <span class="row__album">{{ album.albumName }}</span>
        <span class="row__artist">{{ album.artistName }}</span>
      </div>

      <div class="row__controls">
        <!-- Listened: circular two-way toggle -->
        <button
          type="button"
          class="check"
          :class="{ 'is-on': album.hasListened }"
          :aria-pressed="album.hasListened"
          :aria-label="album.hasListened ? 'Mark as not listened' : 'Mark as listened'"
          @click="toggleListened"
        >
          <BaseIcon name="check" :size="16" />
        </button>

        <!-- Favorite: visible on desktop only (mobile -> overflow menu) -->
        <button
          v-if="isDesktop"
          type="button"
          class="fav"
          :class="{ 'is-on': album.hasFavorited }"
          :aria-pressed="album.hasFavorited"
          :aria-label="album.hasFavorited ? 'Remove from favorites' : 'Add to favorites'"
          @click="toggleFavorite"
        >
          <BaseIcon :name="album.hasFavorited ? 'heart-filled' : 'heart'" :size="18" />
        </button>

        <!-- Preferred streamer: single primary link -->
        <a
          v-if="streamers.primary"
          class="primary-link"
          :href="streamers.primary.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Listen on ${streamers.primary.label}`"
        >
          <StreamerIcon :name="streamers.primary.name" :size="30" />
        </a>

        <!-- Overflow: favorite (mobile) + remaining/all streamer links -->
        <OverflowMenu v-if="showOverflow">
          <template #default="{ close }">
            <button
              v-if="!isDesktop"
              type="button"
              class="menu-item"
              @click="(toggleFavorite(), close())"
            >
              <BaseIcon
                :name="album.hasFavorited ? 'heart-filled' : 'heart'"
                :size="18"
                class="menu-item__heart"
                :class="{ 'is-on': album.hasFavorited }"
              />
              <span>{{ album.hasFavorited ? 'Remove favorite' : 'Add to favorites' }}</span>
            </button>

            <a
              v-for="link in streamers.overflow"
              :key="link.name"
              class="menu-item"
              :href="link.url"
              target="_blank"
              rel="noopener noreferrer"
              @click="close()"
            >
              <StreamerIcon :name="link.name" :size="22" />
              <span>Listen on {{ STREAMER_LABEL[link.name] }}</span>
            </a>

            <p v-if="streamers.overflow.length === 0 && isDesktop" class="menu-empty">
              No streaming links
            </p>
          </template>
        </OverflowMenu>
      </div>
    </div>
  </li>
</template>

<style scoped lang="scss">
.row {
  position: relative;
  list-style: none;
  border-radius: $radius-md;
  overflow: hidden;
}

.row__hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  padding-left: $space-5;
  color: #06210f;
  background: linear-gradient(90deg, var(--pm-success), transparent 70%);
}

.row__content {
  position: relative;
  display: flex;
  align-items: center;
  gap: $space-3;
  padding: $space-2;
  background: var(--pm-surface-2);
  border: 1px solid var(--pm-border);
  border-radius: $radius-md;
  will-change: transform;
}

.row__art {
  width: 52px;
  height: 52px;
  border-radius: $radius-sm;
  object-fit: cover;
  background: var(--pm-surface-3);
  flex: none;

  @include up($bp-md) {
    width: 60px;
    height: 60px;
  }
}

.row__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.row__album {
  font-weight: 600;
  @include truncate;
}
.row__artist {
  color: var(--pm-text-muted);
  font-size: $text-sm;
  @include truncate;
}

.row--listened .row__art {
  opacity: 0.7;
}

.row__controls {
  display: flex;
  align-items: center;
  gap: $space-1;
  flex: none;
}

.check {
  @include button-reset;
  @include focus-ring;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid var(--pm-border);
  color: transparent;
  transition: all $dur-fast $ease-out;

  &:hover {
    border-color: var(--pm-success);
    color: var(--pm-success);
  }
  &.is-on {
    background: var(--pm-success);
    border-color: var(--pm-success);
    color: #06210f;
  }
}

.fav {
  @include button-reset;
  @include focus-ring;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: var(--pm-text-faint);
  transition: color $dur-fast $ease-out, background $dur-fast $ease-out;

  &:hover {
    color: var(--pm-danger);
    background: var(--pm-surface-3);
  }
  &.is-on {
    color: var(--pm-danger);
  }
}

.primary-link {
  @include focus-ring;
  display: inline-flex;
  border-radius: $radius-sm;
  margin-left: 2px;
}

.menu-item {
  @include button-reset;
  display: flex;
  align-items: center;
  gap: $space-3;
  width: 100%;
  padding: $space-2 $space-3;
  border-radius: $radius-sm;
  font-size: $text-sm;
  color: var(--pm-text);
  text-align: left;
  cursor: pointer;

  &:hover {
    background: var(--pm-surface-2);
  }
  &__heart {
    color: var(--pm-text-muted);
    &.is-on {
      color: var(--pm-danger);
    }
  }
}
.menu-empty {
  padding: $space-2 $space-3;
  color: var(--pm-text-faint);
  font-size: $text-sm;
}
</style>
