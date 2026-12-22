export function useDebouncedValue<T>(value: Ref<T>, delayMs: number): Ref<T> {
  const debounced = shallowRef<T>(value.value)

  watch(value, (newVal) => {
    const timer = setTimeout(() => {
      debounced.value = newVal
    }, delayMs)

    onWatcherCleanup(() => clearTimeout(timer))
  })

  return debounced
}
