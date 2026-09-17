import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import BaseButton from '@/components/base/BaseButton.vue';

describe('BaseButton.vue', () => {
  it('renders its slot content', () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Check in' } });
    expect(wrapper.text()).toContain('Check in');
    expect(wrapper.classes()).toContain('button--primary');
  });

  it('emits a click when enabled', async () => {
    const wrapper = mount(BaseButton, { slots: { default: 'Save' } });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('is disabled and busy while loading', () => {
    const wrapper = mount(BaseButton, { props: { loading: true } });
    expect(wrapper.attributes('disabled')).toBeDefined();
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.find('.button__spinner').exists()).toBe(true);
  });

  it('does not emit a click when disabled', async () => {
    const wrapper = mount(BaseButton, { props: { disabled: true } });
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
  });
});
