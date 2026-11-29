import { describe, expect, it, vi } from 'vitest';
import { openDatePicker } from './openDatePicker';

function fakeInput(overrides: { showPicker?: () => void } = {}) {
  const focus = vi.fn();
  const click = vi.fn();
  const input = { focus, click, ...overrides } as unknown as HTMLInputElement;
  return { input, focus, click };
}

describe('openDatePicker', () => {
  it('uses showPicker when it is available', () => {
    const showPicker = vi.fn();
    const { input, focus, click } = fakeInput({ showPicker });

    openDatePicker(input);

    expect(showPicker).toHaveBeenCalledOnce();
    expect(focus).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  });

  it('falls back to focus and click when showPicker throws', () => {
    const showPicker = vi.fn(() => {
      throw new Error('not allowed');
    });
    const { input, focus, click } = fakeInput({ showPicker });

    openDatePicker(input);

    expect(showPicker).toHaveBeenCalledOnce();
    expect(focus).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
  });

  it('falls back to focus and click when showPicker is missing', () => {
    const { input, focus, click } = fakeInput();

    openDatePicker(input);

    expect(focus).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
  });

  it('does nothing when there is no input', () => {
    expect(() => openDatePicker(null)).not.toThrow();
  });
});
