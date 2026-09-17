import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import StatusBadge from '@/components/base/StatusBadge.vue';

describe('StatusBadge.vue', () => {
  it('renders the status text', () => {
    const wrapper = mount(StatusBadge, { props: { status: 'active' } });
    expect(wrapper.text()).toBe('active');
  });

  it.each([
    ['active', 'badge--positive'],
    ['booked', 'badge--positive'],
    ['paused', 'badge--warning'],
    ['no-show', 'badge--warning'],
    ['cancelled', 'badge--negative'],
    ['expired', 'badge--negative'],
    ['something-else', 'badge--neutral'],
  ])('maps %s to %s', (status, expected) => {
    const wrapper = mount(StatusBadge, { props: { status } });
    expect(wrapper.classes()).toContain(expected);
  });
});
