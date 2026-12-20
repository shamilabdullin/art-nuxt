<script setup lang="ts">
  const { artwork } = defineProps<{ artwork: ArtworkSummary }>()

  const imageUrl = computed(() => getArtworkImageUrl(artwork.image_id, 'thumb'))
  const subtitle = computed(() =>
    [artwork.artist_title, artwork.date_display].filter(Boolean).join(' · '),
  )
</script>

<template>
  <NuxtLink :to="`/paintings/${artwork.id}`" class="row">
    <div class="thumb">
      <img v-if="imageUrl" :src="imageUrl" alt="" class="image" loading="lazy" />
    </div>
    <div class="texts">
      <span class="title">{{ artwork.title }}</span>
      <span v-if="subtitle" class="subtitle">{{ subtitle }}</span>
    </div>
  </NuxtLink>
</template>

<style lang="scss" scoped>
  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px;
    border-radius: $radius-md;

    &:hover {
      background-color: var(--color-bg-elevated);
    }

    @include focus-ring;
  }

  .thumb {
    position: relative;
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    overflow: hidden;
    background-color: var(--color-bg-elevated);
    border-radius: $radius-sm;
  }

  .image {
    object-fit: cover;
    height: 100%;
    width: 100%;
  }

  .texts {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .title {
    @include line-clamp(1);

    font-size: 15px;
    font-weight: 500;
    color: var(--color-text);
  }

  .subtitle {
    @include line-clamp(1);

    font-size: 13px;
    color: var(--color-text-secondary);
  }
</style>
