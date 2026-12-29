<script setup lang="ts">
  const { artwork } = defineProps<{ artwork: ArtworkSummary }>()

  const imageUrl = computed(() => getArtworkImageUrl(artwork.image_id, 'thumb'))
  const subtitle = computed(() =>
    [artwork.artist_title, artwork.date_display].filter(Boolean).join(' · '),
  )
</script>

<template>
  <NuxtLink :to="`/paintings/${artwork.id}`" class="row" :title="artwork.title">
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
    height: 100%;
    padding-block: 14px;

    @include tablet {
      padding-block: 18px;
      gap: 18px;
    }

    &:hover .title,
    &:focus-visible .title {
      color: var(--color-accent-hover);
    }

    @include focus-ring;
  }

  .thumb {
    flex-shrink: 0;
    width: 72px;
    aspect-ratio: 1;
    overflow: hidden;
    background-color: var(--color-bg-elevated);
    border-radius: $radius-md;

    @include tablet {
      width: 88px;
    }
  }

  .image {
    object-fit: cover;
    height: 100%;
    width: 100%;
  }

  .texts {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .title {
    @include line-clamp(2);

    font-size: 16px;
    font-weight: 600;
    line-height: 1.35;
    color: var(--color-text);
    transition: color 0.15s ease;

    @include tablet {
      font-size: 17px;
    }
  }

  .subtitle {
    @include line-clamp(2);

    font-size: 13px;
    line-height: 1.45;
    color: var(--color-text-secondary);

    @include tablet {
      font-size: 14px;
    }
  }
</style>
