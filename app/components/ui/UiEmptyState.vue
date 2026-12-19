<script setup lang="ts">
  defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="wrapper">
    <p class="title">{{ title }}</p>
    <p v-if="description" class="description">{{ description }}</p>
  </div>
</template>

<style lang="scss" scoped>
  .wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding-block: 80px;
    text-align: center;
    border: 1px dashed var(--color-border);
    border-radius: $radius-lg;
  }

  .title {
    font-size: 17px;
    font-weight: 500;
    color: var(--color-text);
  }

  .description {
    max-width: 420px;
    font-size: 14px;
    color: var(--color-text-secondary);
  }
</style>
