<script setup lang="ts">
  const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="filter">
    <svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m16 16 5 5" />
    </svg>
    <input
      v-model="model"
      type="search"
      class="input"
      aria-label="Поиск по названию картины"
      placeholder="Поиск по названию"
    />
  </div>
</template>

<style lang="scss" scoped>
  .filter {
    position: relative;
    width: 100%;

    @include tablet {
      max-width: 400px;
    }

    &:focus-within .icon {
      color: var(--color-accent);
    }
  }

  .icon {
    position: absolute;
    top: 50%;
    left: 15px;
    transform: translateY(-50%);
    color: var(--color-text-secondary);
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    pointer-events: none;
  }

  .input {
    width: 100%;
    height: 46px;
    padding: 0 14px 0 44px;
    font-size: 16px;
    background-color: var(--color-bg-elevated);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: $radius-md;

    &::placeholder {
      color: var(--color-text-secondary);
    }

    @include focus-ring;
  }
</style>
