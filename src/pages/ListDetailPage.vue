<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useListsStore } from '@/stores/lists'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/api/client'
import type { UserAlbum } from '@/api/types'
import AppHeader from '@/components/AppHeader.vue'
import AlbumRow from '@/components/AlbumRow.vue'
import ProgressBar from '@/components/ProgressBar.vue'
import BaseSpinner from '@/components/base/BaseSpinner.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIcon from '@/components/base/BaseIcon.vue'

const props = defineProps<{ slug: string }>()

const store = useListsStore()
const auth = useAuthStore()

type Status = 'loading' | 'ready' | 'notfound' | 'error'
const status = ref<Status>('loading')

const detail = computed(() => store.details[props.slug] ?? null)
const progress = computed(() => store.progressFor(props.slug))
const preferred = computed(() => auth.preferredStreamer)

async function load() {
  status.value = 'loading'
  try {
    await store.loadDetail(props.slug)
    status.value = 'ready'
  } catch (e) {
    status.value = e instanceof ApiError && e.status === 404 ? 'notfound' : 'error'
  }
}

onMounted(load)
watch(() => props.slug, load)

async function onToggleListened(album: UserAlbum, next: boolean) {
  try {
    await store.setListened(album.albumId, next)
  } catch (e) {
    console.error('Failed to update listened state', e)
  }
}
async function onToggleFavorite(album: UserAlbum, next: boolean) {
  try {
    await store.setFavorited(album.albumId, next)
  } catch (e) {
    console.error('Failed to update favorite state', e)
  }
}
</script>

<template>
  <div class="page">
    <AppHeader />

    <main class="pm-container detail">
      <RouterLink :to="{ name: 'browse' }" class="back">
        <BaseIcon name="arrow-left" :size="18" />
        <span>All lists</span>
      </RouterLink>

      <!-- Loading -->
      <div v-if="status === 'loading'" class="state">
        <BaseSpinner :size="28" />
      </div>

      <!-- Not found -->
      <div v-else-if="status === 'notfound'" class="state">
        <h1>List not found</h1>
        <p class="muted">We couldn't find a list called "{{ slug }}".</p>
        <BaseButton @click="$router.push({ name: 'browse' })">Browse lists</BaseButton>
      </div>

      <!-- Error -->
      <div v-else-if="status === 'error'" class="state">
        <p>Something went wrong loading this list.</p>
        <BaseButton variant="outline" @click="load">Try again</BaseButton>
      </div>

      <!-- Ready -->
      <template v-else-if="detail">
        <header class="detail__head">
          <h1>{{ detail.listName }}</h1>
          <ProgressBar :listened="progress.listened" :total="progress.total" />
        </header>

        <p v-if="detail.userAlbums.length === 0" class="muted">
          This list has no albums yet.
        </p>

        <ul v-else class="albums">
          <AlbumRow
            v-for="album in detail.userAlbums"
            :key="album.albumId"
            :album="album"
            :preferred="preferred"
            @toggle-listened="(next) => onToggleListened(album, next)"
            @toggle-favorite="(next) => onToggleFavorite(album, next)"
          />
        </ul>
      </template>
    </main>
  </div>
</template>

<style scoped lang="scss">
.page {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.detail {
  padding-top: $space-4;
  padding-bottom: $space-8;
}
.back {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  color: var(--pm-text-muted);
  font-size: $text-sm;
  font-weight: 600;
  padding: $space-2 0;
  @include focus-ring;

  &:hover {
    color: var(--pm-text);
  }
}
.detail__head {
  display: flex;
  flex-direction: column;
  gap: $space-4;
  margin: $space-3 0 $space-5;

  h1 {
    font-size: $text-2xl;
    @include up($bp-md) {
      font-size: $text-3xl;
    }
  }
}
.albums {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: $space-2;
}
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  padding: $space-8 0;
  text-align: center;
}
.muted {
  color: var(--pm-text-muted);
}
</style>
