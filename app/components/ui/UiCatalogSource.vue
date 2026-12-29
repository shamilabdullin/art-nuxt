<script setup lang="ts">
  const { snapshotDate } = defineProps<{ snapshotDate: string | null }>()
  const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' })
</script>

<template>
  <p role="status">
    <template v-if="snapshotDate">
      Данные музея от
      <time :datetime="snapshotDate">{{ dateFormat.format(new Date(snapshotDate)) }}</time>
    </template>
    <template v-else>Каталог музея временно недоступен. Показана сохранённая подборка.</template>
  </p>
</template>
