<script setup lang="ts">
  const route = useRoute()
  const id = computed(() => route.params.id)
  const page = usePageQuery()

  const [{ data }, artworkRequest] = await Promise.all([
    useFetch(() => `/api/artists/${id.value}`),
    useFetch('/api/artworks', {
      query: { page, limit: 24, artistId: id },
    }),
  ])

  const years = computed(() => {
    const artist = data.value
    if (!artist) return null
    return formatArtistYears(artist.birth_date, artist.death_date, 'настоящее')
  })
</script>

<template>
  <div class="wrapper">
    <div class="header">
      <h1 class="name">
        {{ data?.title }}
      </h1>
      <span v-if="years" class="years">{{ years }}</span>
      <div v-if="data?.description" class="description" v-html="data?.description"></div>
      <PaintingGallery
        v-if="artworkRequest?.data.value?.artworks"
        :artworks="artworkRequest?.data.value?.artworks"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .wrapper {
    padding-block: 32px 64px;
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
</style>
