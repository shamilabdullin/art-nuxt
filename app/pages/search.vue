<script setup lang="ts">
  const query = ref('')

  const debouncedValue = useDebouncedValue(query, 400)

  const searchTerm = computed(() => debouncedValue.value.trim())

  const enabled = computed(() => !!searchTerm.value)

  const { data, error, status } = useFetch('/api/artworks', {
    query: { q: searchTerm, limit: 12 },
    server: false,
    enabled,
  })

  const examples = [
    { term: 'The Wave', imageId: '2fa24f36-cc26-41b6-4b49-12bba2a6c1c8' },
    { term: 'Water Lilies', imageId: '3c27b499-af56-f0d5-93b5-a7f2f1ad5813' },
    { term: 'The Bedroom', imageId: '6644829f-f292-c5c4-a73c-0356a6fdbf0d' },
  ]
</script>

<template>
  <div class="search">
    <header class="searchHeader">
      <h1 class="title">Поиск картин</h1>
      <PaintingFilterInput v-model="query" class="searchField" />
    </header>

    <div v-if="!searchTerm" class="intro">
      <div class="prints" aria-hidden="true">
        <img
          v-for="example in examples"
          :key="example.imageId"
          :src="getArtworkImageUrl(example.imageId, 'thumb') ?? undefined"
          alt=""
        />
      </div>
      <p class="prompt">Введите название картины</p>
      <div class="examples" role="group" aria-label="Примеры поиска">
        <button
          v-for="example in examples"
          :key="example.term"
          type="button"
          class="example"
          @click="query = example.term"
        >
          {{ example.term }}
        </button>
      </div>
    </div>

    <p v-else-if="status === 'pending'" class="loading" role="status">Загрузка картин…</p>

    <UiEmptyState
      v-else-if="error"
      class="message error"
      role="alert"
      title="Не удалось загрузить картины"
      description="Попробуйте повторить поиск чуть позже."
    />

    <UiEmptyState
      v-else-if="data?.artworks.length === 0"
      class="message"
      role="status"
      title="Картины не найдены"
      description="Попробуйте часть названия или запрос на английском языке."
    />

    <template v-else-if="data">
      <div class="resultsHeader">
        <h2>Результаты поиска</h2>
        <UiCatalogSource v-if="data.isFallback" :snapshot-date="data.snapshotDate" />
      </div>
      <PaintingGallery :artworks="data.artworks" />
    </template>
  </div>
</template>

<style lang="scss" scoped>
  .search {
    padding-block: clamp(32px, 4vw, 52px) 48px;
  }

  .searchHeader {
    max-width: 680px;
    margin: 0 auto clamp(32px, 4vw, 44px);
  }

  .title {
    margin-bottom: 24px;
    text-align: center;
    font-size: clamp(30px, 4vw, 42px);
    line-height: 1.15;
    letter-spacing: -0.035em;
  }

  .searchHeader .searchField {
    max-width: none;

    :deep(input) {
      height: 54px;
      border-radius: $radius-lg;
      border-color: color-mix(in srgb, var(--color-neon-purple) 45%, var(--color-border));
      box-shadow: $shadow-md;
    }
  }

  .intro {
    text-align: center;
    padding-top: clamp(12px, 3vh, 32px);
  }

  .prints {
    display: flex;
    justify-content: center;
    margin-bottom: 44px;
    filter: drop-shadow(0 10px 24px color-mix(in srgb, var(--color-neon-purple) 16%, transparent));

    img {
      width: clamp(90px, 27vw, 158px);
      aspect-ratio: 1;
      object-fit: cover;
      border-radius: $radius-md;
      border: 3px solid var(--color-bg-elevated);
      box-shadow: $shadow-md;

      &:first-child {
        transform: translateY(12px) rotate(-12deg);
      }

      &:nth-child(2) {
        z-index: 1;
        margin-inline: -1.5rem;
      }

      &:last-child {
        transform: translateY(12px) rotate(12deg);
      }
    }
  }

  .prompt {
    font-size: clamp(18px, 2vw, 22px);
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .examples {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 16px;
  }

  .example {
    min-height: 40px;
    padding: 8px;
    font-size: 13px;
    color: var(--color-text-secondary);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border);
    border-radius: 999px;
    transition:
      color 0.2s,
      border-color 0.2s;

    @media (min-width: 380px) {
      padding-inline: 14px;
      font-size: 14px;
    }

    &:hover {
      color: var(--color-accent);
      border-color: currentColor;
    }

    @include focus-ring;
  }

  .message,
  .loading {
    max-width: 680px;
    margin-inline: auto;
    padding: 56px 20px;
    line-height: 1.5;
  }

  .error {
    border: 1px solid var(--color-danger);
    background-color: var(--color-danger-bg);
  }

  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: var(--color-text-secondary);

    &::before {
      content: '';
      width: 20px;
      height: 20px;
      border: 2px solid var(--color-border);
      border-top-color: var(--color-accent);
      border-radius: 50%;

      @media (prefers-reduced-motion: no-preference) {
        animation: spin 0.8s linear infinite;
      }
    }
  }

  @keyframes spin {
    to {
      transform: rotate(1turn);
    }
  }

  .resultsHeader {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px 16px;
    margin-bottom: 20px;
    font-size: 13px;
    color: var(--color-text-secondary);

    h2 {
      font-size: 20px;
      color: var(--color-text);
    }
  }
</style>
