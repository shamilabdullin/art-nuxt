<script setup lang="ts">
  const { data, error } = await useFetch('/api/artworks', { query: { limit: 12 } })
</script>

<template>
  <div class="index">
    <HomeHero />
    <HomePopularTags />
    <section class="wrapper">
      <div class="sectionHeader">
        <h2 class="sectionTitle">Избранные картины</h2>
        <NuxtLink to="/paintings" class="sectionLink">Смотреть все</NuxtLink>
      </div>

      <p v-if="error" class="galleryStatus" role="status">Не удалось загрузить картины.</p>
      <template v-else-if="data">
        <p v-if="data.isFallback" class="galleryStatus" role="status">
          Каталог музея временно недоступен. Показана сохранённая подборка.
        </p>
        <PaintingGallery :artworks="data.artworks" />
      </template>
    </section>
  </div>
</template>

<style lang="scss" scoped>
  .sectionHeader {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
  }

  .sectionTitle {
    font-size: 20px;
    font-weight: 600;
    color: var(--color-text);
  }

  .sectionLink {
    font-size: 14px;
    color: var(--color-accent);
    white-space: nowrap;

    &:hover {
      color: var(--color-accent-hover);
    }
  }

  .galleryStatus {
    margin-bottom: 16px;
    font-size: 14px;
    color: var(--color-text-secondary);
  }

  .wrapper {
    padding-bottom: 64px;
  }
</style>
