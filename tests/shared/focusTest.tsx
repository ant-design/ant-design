import React from 'react';

import { act, render, waitFor } from '../utils';

type FocusableRef = {
  focus: () => void;
  blur: () => void;
};

const focusTest = (Component: React.ComponentType<any>, { refFocus = false } = {}) => {
  describe('focus and blur', () => {
    const getElement = (container: HTMLElement): HTMLElement => {
      const element =
        container.querySelector<HTMLElement>('input') ||
        container.querySelector<HTMLElement>('button') ||
        container.querySelector<HTMLElement>('textarea') ||
        container.querySelector<HTMLElement>('[tabindex]');

      expect(element).not.toBeNull();
      return element!;
    };

    it('focuses and blurs the control and fires both callbacks', async () => {
      const onFocus = jest.fn();
      const onBlur = jest.fn();
      const ref = React.createRef<FocusableRef>();
      const { container } = render(
        <Component onFocus={onFocus} onBlur={onBlur} ref={refFocus ? ref : undefined} />,
      );
      const element = getElement(container);
      const target = refFocus ? ref.current! : element;

      expect(element).not.toHaveFocus();
      expect(onFocus).not.toHaveBeenCalled();
      act(() => target.focus());
      expect(element).toHaveFocus();
      expect(onFocus).toHaveBeenCalled();
      expect(onBlur).not.toHaveBeenCalled();

      act(() => target.blur());
      expect(element).not.toHaveFocus();
      await waitFor(() => expect(onBlur).toHaveBeenCalled());
    });

    it('autoFocus focuses the control on mount', () => {
      const onFocus = jest.fn();
      const { container } = render(<Component autoFocus onFocus={onFocus} />);

      expect(getElement(container)).toHaveFocus();
      expect(onFocus).toHaveBeenCalled();
    });
  });
};

// eslint-disable-next-line jest/no-export
export default focusTest;
