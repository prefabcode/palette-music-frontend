<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useListsStore } from '@/stores/lists'
import { typeLabel, sortTypeKeys } from '@/utils/display'
import type { AlbumListSummary } from '@/api/types'
import AppHeader from '@/components/AppHeader.vue'
import ListTile from '@/components/ListTile.vue'
import BaseSpinner from '@/components/base/BaseSpinner.vue'
import BaseButton from '@/components/base/BaseButton.vue'

const store = useListsStore()
const { browse, loadingBrowse, error } = storeToRefs(store)

// Sections in preferred order; entries within each sorted naturally (numeric so
// "1971" < "1980", "70s" groups sensibly).
const sections = computed(() => {
  if (!browse.value) return []
  return sortTypeKeys(Object.keys(browse.value))
    .map((key) => ({
      key,
      label: typeLabel(key),
      lists: [...(browse.value![key] ?? [])].sort(
        (a: AlbumListSummary, b: AlbumListSummary) =>
          a.listName.localeCompare(b.listName, undefined, { numeric: true }),
      ),
    }))
    // Defensive: the contract says an absent type has no key, but skip empty
    // arrays too so we never render a headed-but-empty section.
    .filter((section) => section.lists.length > 0)
})

const isEmpty = computed(
  () => !loadingBrowse.value && !error.value && sections.value.length === 0,
)

function load() {
  store.loadBrowse(true).catch(() => {})
}

onMounted(() => {
  store.loadBrowse().catch(() => {})
})
</script>

<template>
  <div class="page">
    <AppHeader />

    <main class="pm-container browse">
      <header class="browse__head">
        <h1>Browse</h1>
        <p class="browse__sub">Pick a list and start listening your way through it.</p>
      </header>

      <!-- Loading -->
      <div v-if="loadingBrowse && !browse" class="state">
        <BaseSpinner :size="28" />
      </div>

      <!-- Error -->
      <div v-else-if="error && !browse" class="state state--error">
        <p>Couldn't load the lists.</p>
        <BaseButton variant="outline" @click="load">Try again</BaseButton>
      </div>

      <!-- Empty -->
      <div v-else-if="isEmpty" class="state">
        <p class="muted">No lists are available yet. Check back soon.</p>
      </div>

      <!-- Content -->
      <template v-else>
        <section v-for="section in sections" :key="section.key" class="section">
          <h2 class="section__title">{{ section.label }}</h2>
          <div class="grid">
            <ListTile
              v-for="list in section.lists"
              :key="list.slug"
              :list-name="list.listName"
              :slug="list.slug"
            />
          </div>
        </section>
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
.browse {
  padding-top: $space-5;
  padding-bottom: $space-8;
}
.browse__head {
  margin-bottom: $space-5;

  h1 {
    font-size: $text-2xl;
    @include up($bp-md) {
      font-size: $text-3xl;
    }
  }
}
.browse__sub {
  margin-top: $space-2;
  color: var(--pm-text-muted);
}

.section {
  margin-bottom: $space-6;
}
.section__title {
  font-size: $text-lg;
  margin-bottom: $space-3;
  color: var(--pm-text);
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $space-3;

  @include up($bp-sm) {
    grid-template-columns: repeat(3, 1fr);
  }
  @include up($bp-md) {
    grid-template-columns: repeat(4, 1fr);
    gap: $space-4;
  }
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-3;
  padding: $space-8 0;
  text-align: center;

  &--error p {
    color: var(--pm-text);
  }
}
.muted {
  color: var(--pm-text-muted);
}
</style>
