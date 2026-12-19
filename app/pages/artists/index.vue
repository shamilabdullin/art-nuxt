<script setup lang="ts">
  const page = usePageQuery()

  const { data, error } = await useFetch('/api/artists', { query: { page, limit: 24 } })
</script>

<template>
  <div class="wrapper">
    <h1 class="title">Авторы</h1>

    <p v-if="error" class="status" role="status">Не удалось загрузить список авторов.</p>
    <p v-else-if="data?.isFallback" class="status" role="status">
      Каталог музея временно недоступен. Показаны авторы из сохранённой подборки.
    </p>

    <div v-if="data" class="grid">
      <ArtistListItem v-for="artist in data.artists" :key="artist.id" :artist="artist" />
    </div>

    <UiPagination v-if="data" :current-page="page" :total-pages="data.totalPages" />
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

  .grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;

    @include tablet {
      grid-template-columns: repeat(2, 1fr);
    }

    @include desktop {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  .status {
    margin-bottom: 16px;
    font-size: 14px;
    color: var(--color-text-secondary);
  }
</style>
