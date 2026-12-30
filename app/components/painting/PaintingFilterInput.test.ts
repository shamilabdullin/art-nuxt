import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PaintingFilterInput from './PaintingFilterInput.vue'

describe('PaintingFilterInput', () => {
  it('показывает значение modelValue в поле', async () => {
    const wrapper = mount(PaintingFilterInput, {
      props: { modelValue: 'The Wave' },
    })

    const input = wrapper.get('input')
    expect(input.element.value).toBe('The Wave')

    await wrapper.setProps({ modelValue: 'Water Lilies' })

    expect(input.element.value).toBe('Water Lilies')
  })

  it('отправляет update:modelValue с введённым текстом', async () => {
    const wrapper = mount(PaintingFilterInput, {
      props: { modelValue: '' },
    })

    const input = wrapper.get('input')
    const searchText = 'The Bedroom'

    await input.setValue(searchText)
    expect(wrapper.emitted('update:modelValue')).toEqual([[searchText]])
  })
})
