<script setup lang="ts">
  const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="wrapper">
    <input
      v-model="model"
      type="search"
      class="input"
      aria-label="Фильтровать по названию картины"
      placeholder="Фильтровать по названию картины"
    />
  </div>
</template>

<style lang="scss" scoped>
  .wrapper {
    position: relative;
    max-width: 420px;
    margin-bottom: 24px;
  }

  .input {
    width: 100%;
    height: 42px;
    padding: 0 40px 0 14px;
    background-color: var(--color-bg-elevated);
    color: var(--color-text);
    border: 1px solid var(--color-border);
    border-radius: $radius-md;

    &::placeholder {
      color: var(--color-text-secondary);
    }

    @include focus-ring;
  }

  .spinner {
    position: absolute;
    top: 50%;
    right: 12px;
    transform: translateY(-50%);
  }
</style>
