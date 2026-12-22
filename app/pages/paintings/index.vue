<script setup lang="ts">
  const page = usePageQuery()

  const { data, error } = await useFetch('/api/artworks', { query: { page, limit: 24 } })

  const query = ref('test')

  const debouncedValue = useDebouncedValue(query, 400)
</script>

<template>
  <div class="wrapper">
    <h1 class="title">Картины</h1>

    {{ debouncedValue }}

    <PaintingFilterInput v-model="query" />

    <p v-if="error" class="galleryStatus" role="status">Не удалось загрузить картины.</p>

    <template v-else-if="data">
      <p v-if="data.isFallback" class="galleryStatus" role="status">
        Каталог музея временно недоступен. Показана сохранённая подборка.
      </p>

      <UiEmptyState v-if="data.artworks.length === 0" title="Картины не найдены" />

      <div v-else class="container">
        <PaintingListRow v-for="artwork in data.artworks" :key="artwork.id" :artwork="artwork" />

        <UiPagination :current-page="page" :total-pages="data.totalPages" />
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
  .wrapper {
    padding-block: 32px 64px;
  }
  .title {
    margin-bottom: 24px;
    font-size: 26px;
    font-weight: 700;
    color: var(--color-text);

    @include tablet {
      font-size: 32px;
    }
  }
  .galleryStatus {
    margin-bottom: 16px;
    font-size: 14px;
    color: var(--color-text-secondary);
  }
  .container {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
</style>
