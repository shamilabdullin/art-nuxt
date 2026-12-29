<script setup lang="ts">
  const page = usePageQuery()

  const route = useRoute()
  const router = useRouter()
  const searchQuery = computed(() => {
    if (typeof route.query.q !== 'string') return ''
    return route.query.q
  })

  const query = ref(searchQuery.value)
  const debouncedValue = useDebouncedValue(query, 400)

  const { data, error } = await useFetch('/api/artworks', {
    query: { page, limit: 24, q: searchQuery },
  })

  watch(debouncedValue, async (newValue) => {
    if (newValue === searchQuery.value) return

    await router.replace({
      query: {
        ...route.query,
        q: newValue || undefined,
        page: '1',
      },
    })
  })

  watch(searchQuery, (newValue) => {
    query.value = newValue
  })
</script>

<template>
  <div class="catalog">
    <header class="catalogHeader">
      <div>
        <h1 class="title">Картины</h1>
        <UiCatalogSource
          v-if="data?.isFallback"
          class="source"
          :snapshot-date="data.snapshotDate"
        />
      </div>
      <PaintingFilterInput v-model="query" />
    </header>

    <p v-if="error" class="galleryStatus" role="status">Не удалось загрузить картины.</p>

    <template v-else-if="data">
      <UiEmptyState v-if="data.artworks.length === 0" title="Картины не найдены" />

      <template v-else>
        <ul class="list">
          <li v-for="artwork in data.artworks" :key="artwork.id">
            <PaintingListRow :artwork="artwork" />
          </li>
        </ul>
        <UiPagination :current-page="page" :total-pages="data.totalPages" />
      </template>
    </template>
  </div>
</template>

<style lang="scss" scoped>
  .catalog {
    padding-block: 24px 32px;

    @include tablet {
      padding-top: 32px;
    }
  }

  .catalogHeader {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 20px;

    @include tablet {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28px;
    }
  }

  .title {
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--color-text);

    @include tablet {
      font-size: 32px;
    }
  }

  .source {
    margin-top: 6px;
    font-size: 13px;
    color: var(--color-text-secondary);
  }

  .galleryStatus {
    font-size: 14px;
    color: var(--color-text-secondary);
  }

  .list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);

    @include desktop {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 36px;
    }

    li {
      border-top: 1px solid var(--color-border);
    }
  }
</style>
