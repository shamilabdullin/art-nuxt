<script setup lang="ts">
  const route = useRoute()
  const id = computed(() => route.params.id)

  const { data: artwork, error } = await useFetch(() => `/api/artworks/${id.value}`)

  if (error.value) {
    throw createError({
      status: error.value.status,
      statusText: error.value.statusText,
      fatal: true,
    })
  }

  const artworkTitle = computed(() => artwork.value?.title)
  const artistDisplay = computed(() => artwork.value?.artist_display)

  useSeoMeta({
    title: artworkTitle,
    description: artistDisplay,
    ogTitle: artworkTitle,
    ogDescription: artistDisplay,
  })

  const imageUrl = computed(() => {
    if (artwork.value) return getArtworkImageUrl(artwork.value.image_id, 'full')
    return null
  })

  const metaRows = computed(() => {
    if (artwork.value) return buildMetaRows(artwork.value)
    return []
  })
</script>

<template>
  <div v-if="artwork" class="wrapper">
    <div class="imageColumn">
      <div class="imageWrapper">
        <img
          v-if="imageUrl"
          :src="imageUrl"
          :alt="artwork.title"
          class="image"
          fetchpriority="high"
        />
      </div>
    </div>

    <div class="infoColumn">
      <div>
        <h1 class="title">{{ artwork.title }}</h1>

        <p v-if="artwork.artist_title" class="subtitle">
          <NuxtLink
            v-if="artwork.artist_id"
            :to="`/artists/${artwork.artist_id}`"
            class="artistLink"
            >{{ artwork.artist_title }}</NuxtLink
          >
          <template v-else>{{ artwork.artist_title }}</template>
          <template v-if="artwork.date_display">, {{ artwork.date_display }}</template>
        </p>
      </div>

      <div v-if="artwork.description">
        <p class="sectionTitle">Об этой картине</p>
        <!-- eslint-disable-next-line vue/no-v-html -- все четко -->
        <div class="description" v-html="artwork.description"></div>
      </div>

      <div v-if="metaRows.length > 0">
        <p class="sectionTitle">Детали</p>

        <PaintingMeta :rows="metaRows" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  .wrapper {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding-block: 32px 64px;

    @include desktop {
      flex-direction: row;
      align-items: flex-start;
      gap: 48px;
    }

    .imageColumn {
      flex-shrink: 0;
      width: 100%;

      @include desktop {
        position: sticky;
        top: 88px;
        width: 55%;
      }

      .imageWrapper {
        position: relative;
        width: 100%;
        aspect-ratio: 4 / 5;
        overflow: hidden;
        background-color: var(--color-bg-elevated);
        border-radius: $radius-lg;

        .image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
      }
    }

    .infoColumn {
      display: flex;
      flex-direction: column;
      gap: 24px;
      min-width: 0;

      @include desktop {
        flex: 1;
      }

      .title {
        font-size: 26px;
        font-weight: 700;
        line-height: 1.2;
        color: var(--color-text);

        @include tablet {
          font-size: 32px;
        }
      }

      .subtitle {
        font-size: 15px;
        color: var(--color-text-secondary);

        .artistLink {
          &:hover {
            color: var(--color-text);
            text-decoration: underline;
          }
        }
      }

      .sectionTitle {
        font-size: 15px;
        font-weight: 600;
        color: var(--color-text);
      }

      .description {
        display: flex;
        flex-direction: column;
        gap: 12px;
        font-size: 15px;
        line-height: 1.6;
        color: var(--color-text);

        :deep(p) {
          margin: 0 0 12px;
        }
      }
    }
  }
</style>
