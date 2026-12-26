import React from 'react';

import Tour from '..';
import { fireEvent, render, screen } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';

// The shared mock renders the popup in place, so use the real one to check where it mounts
jest.mock('@rc-component/trigger', () => jest.requireActual('@rc-component/trigger'));

describe('Tour popup container', () => {
  it('should resolve ConfigProvider getPopupContainer from the target of the current step', () => {
    const Demo: React.FC = () => {
      const firstRef = React.useRef<HTMLButtonElement>(null);
      const secondRef = React.useRef<HTMLButtonElement>(null);
      return (
        <ConfigProvider getPopupContainer={(node) => node!.parentElement!}>
          <div id="first">
            <button type="button" ref={firstRef}>
              First
            </button>
          </div>
          <div id="second">
            <button type="button" ref={secondRef}>
              Second
            </button>
          </div>
          <Tour
            open
            steps={[
              { title: 'step 1', target: () => firstRef.current! },
              { title: 'step 2', target: () => secondRef.current! },
              { title: 'step 3' },
            ]}
          />
        </ConfigProvider>
      );
    };

    const { unmount } = render(<Demo />);

    const expectMountedIn = (container: HTMLElement) => {
      ['.ant-tour-mask', '.ant-tour-target-placeholder', '.ant-tour-section'].forEach(
        (selector) => {
          const elements = document.querySelectorAll(selector);
          expect(elements).toHaveLength(1);
          // `@rc-component/portal` may wrap the content in its own `div`
          expect(elements[0].closest('#first, #second, body')).toBe(container);
        },
      );
    };

    expectMountedIn(document.getElementById('first')!);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expectMountedIn(document.getElementById('second')!);

    // No target: `document.body.parentElement` is `<html>`, so it falls back to `body`
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expectMountedIn(document.body);

    unmount();
  });

  it('should render inline when getPopupContainer is false', () => {
    const contextContainer = document.createElement('div');
    document.body.appendChild(contextContainer);

    const { container, unmount } = render(
      <ConfigProvider getPopupContainer={() => contextContainer}>
        <Tour open getPopupContainer={false} steps={[{ title: 'test', description: 'test' }]} />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-tour-mask')).toBeTruthy();
    expect(container.querySelector('.ant-tour-target-placeholder')).toBeTruthy();
    expect(container.querySelector('.ant-tour-section')).toBeTruthy();
    expect(contextContainer).toBeEmptyDOMElement();

    unmount();
    document.body.removeChild(contextContainer);
  });
});
