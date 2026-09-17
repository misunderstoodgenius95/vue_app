import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import DataState from '@/components/base/DataState.vue';

describe('DataState.vue', () => {
  it('shows a spinner while loading', () => {
    const wrapper = mount(DataState, {
      props: { loading: true },
      slots: { default: '<p>content</p>' },
    });
    expect(wrapper.find('.state__spinner').exists()).toBe(true);
    expect(wrapper.text()).not.toContain('content');
  });

  it('shows the error and lets the user retry', async () => {
    const wrapper = mount(DataState, { props: { error: 'Cannot reach the server' } });
    expect(wrapper.text()).toContain('Cannot reach the server');
    await wrapper.find('.state__retry').trigger('click');
    expect(wrapper.emitted('retry')).toHaveLength(1);
  });

  it('shows the empty message when there is nothing to list', () => {
    const wrapper = mount(DataState, {
      props: { empty: true, emptyText: 'No members yet.' },
      slots: { default: '<p>content</p>' },
    });
    expect(wrapper.text()).toContain('No members yet.');
  });

  it('renders the slot once data has arrived', () => {
    const wrapper = mount(DataState, { slots: { default: '<p>content</p>' } });
    expect(wrapper.text()).toContain('content');
  });
});
