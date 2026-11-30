export const usePageQuery = () => {
  const route = useRoute()
  const page = computed(() => Number(route.query.page) || 1)

  return page
}
