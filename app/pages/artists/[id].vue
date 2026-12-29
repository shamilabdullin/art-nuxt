<script setup lang="ts">
  const route = useRoute()
  const id = computed(() => route.params.id)
  const page = usePageQuery()

  const [{ data: artist, error: artistError }, { data: artworksData, error: artworksError }] =
    await Promise.all([
      useFetch(() => `/api/artists/${id.value}`),
      useFetch('/api/artworks', {
        query: { page, limit: 24, artistId: id },
      }),
    ])

  if (artistError.value) {
    throw createError({
      status: artistError.value.status,
      statusText: artistError.value.statusText,
      fatal: true,
    })
  }

  const years = computed(() => {
    if (!artist.value) return null
    return formatArtistYears(artist.value.birth_date, artist.value.death_date, 'настоящее')
  })
</script>

<template>
  <div class="profile">
    <div class="header">
      <h1 class="name">
        {{ artist?.title }}
      </h1>
      <span v-if="years" class="years">{{ years }}</span>
      <div v-if="artist?.description" class="description" v-html="artist?.description"></div>
    </div>

    <p v-if="artworksError" class="galleryStatus" role="status">Не удалось загрузить картины.</p>
    <template v-else-if="artworksData">
      <UiCatalogSource
        v-if="artworksData.isFallback"
        class="galleryStatus"
        :snapshot-date="artworksData.snapshotDate"
      />

      <template v-if="artworksData.artworks.length === 0">
        <UiEmptyState
          v-if="artworksData.totalPages > 0"
          title="Такой страницы нет"
          description="Работы автора доступны на предыдущих страницах."
        />
        <UiEmptyState
          v-else
          title="Нет доступных работ для показа"
          description="Галерея показывает только работы в общественном достоянии с изображениями."
        />
        <NuxtLink v-if="artworksData.totalPages > 0" :to="route.path" class="backLink">
          На первую страницу работ
        </NuxtLink>
        <NuxtLink v-else to="/artists" class="backLink">К списку авторов</NuxtLink>
      </template>

      <template v-else>
        <PaintingGallery :artworks="artworksData.artworks" />

        <UiPagination :current-page="page" :total-pages="artworksData.totalPages" />
      </template>
    </template>
  </div>
</template>

<style lang="scss" scoped>
  .profile {
    padding-block: 32px 64px;
  }

  .backLink {
    display: block;
    width: fit-content;
    margin: 20px auto 0;
    color: var(--color-accent);

    @include focus-ring;
  }

  .header {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 32px;
    margin-bottom: 32px;
    border-bottom: 1px solid var(--color-border);
  }

  .name {
    font-size: 28px;
    font-weight: 700;
    color: var(--color-text);

    @include tablet {
      font-size: 36px;
    }
  }

  .years {
    font-size: 15px;
    color: var(--color-text-secondary);
  }

  .description {
    max-width: 720px;
    margin-top: 12px;
    font-size: 15px;
    line-height: 1.6;
    color: var(--color-text);
  }

  .galleryStatus {
    margin-bottom: 16px;
    font-size: 14px;
    color: var(--color-text-secondary);
  }
</style>
