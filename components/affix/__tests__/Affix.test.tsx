import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import Affix from '..';
import { accessibilityTest } from '../../../tests/shared/accessibilityTest';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, triggerResize, waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import ConfigProvider from '../../config-provider';

const events: Partial<Record<keyof HTMLElementEventMap, (ev: Partial<Event>) => void>> = {};

interface AffixProps {
  offsetTop?: number;
  offsetBottom?: number;
  style?: React.CSSProperties;
  onChange?: () => void;
  onTestUpdatePosition?: () => void;
}

const AffixMounter: React.FC<AffixProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.addEventListener = jest
        .fn()
        .mockImplementation((event: keyof HTMLElementEventMap, cb: (ev: Event) => void) => {
          (events as any)[event] = cb;
        });
    }
  }, []);
  return (
    <div ref={containerRef} className="container">
      <Affix className="placeholder" target={() => containerRef.current} {...props}>
        <Button type="primary">Fixed at the top of container</Button>
      </Affix>
    </div>
  );
};

describe('Affix Render', () => {
  mountTest(() => <Affix>test</Affix>);
  rtlTest(() => <Affix>test</Affix>);
  accessibilityTest(() => <Affix>test</Affix>);

  const domMock = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect');

  const classRect: Record<string, DOMRect> = { container: { top: 0, bottom: 100 } as DOMRect };

  beforeAll(() => {
    domMock.mockImplementation(function fn(this: HTMLElement) {
      return classRect[this.className] || { top: 0, bottom: 0 };
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllTimers();
  });

  afterAll(() => {
    domMock.mockRestore();
  });

  const movePlaceholder = async (top: number) => {
    classRect.placeholder = { top, bottom: top } as DOMRect;
    if (events.scroll == null) {
      throw new Error('scroll should be set');
    }
    events.scroll({ type: 'scroll' });
    await waitFakeTimer();
  };

  it('Anchor render perfectly', async () => {
    const { container } = render(<AffixMounter />);
    await waitFakeTimer();

    await movePlaceholder(0);
    expect(container.querySelector('.ant-affix')).toBeFalsy();

    await movePlaceholder(-100);
    expect(container.querySelector('.ant-affix')).toBeTruthy();

    await movePlaceholder(0);
    expect(container.querySelector('.ant-affix')).toBeFalsy();
  });

  it('Anchor correct render when target is null', async () => {
    render(<Affix target={() => null}>test</Affix>);
    await waitFakeTimer();
  });

  it('support offsetBottom', async () => {
    const { container } = render(<AffixMounter offsetBottom={0} />);

    await waitFakeTimer();

    await movePlaceholder(300);
    expect(container.querySelector('.ant-affix')).toBeTruthy();

    await movePlaceholder(0);
    expect(container.querySelector('.ant-affix')).toBeFalsy();

    await movePlaceholder(300);
    expect(container.querySelector('.ant-affix')).toBeTruthy();
  });

  describe('latest props on window scroll', () => {
    const scrollWindow = async (top: number) => {
      classRect.placeholder = { top, bottom: top } as DOMRect;
      window.dispatchEvent(new Event('scroll'));
      await waitFakeTimer();
    };

    it('calls the latest onChange', async () => {
      const onPrevChange = jest.fn();
      const onChange = jest.fn();
      const { rerender } = render(
        <Affix className="placeholder" onChange={onPrevChange}>
          test
        </Affix>,
      );
      await waitFakeTimer();

      rerender(
        <Affix className="placeholder" onChange={onChange}>
          test
        </Affix>,
      );
      await scrollWindow(-100);

      expect(onPrevChange).not.toHaveBeenCalled();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it('uses an offsetTop measured in a layout effect', async () => {
      const Demo: React.FC = () => {
        const [offsetTop, setOffsetTop] = useState(0);
        useLayoutEffect(() => {
          setOffsetTop(64);
        }, []);
        return (
          <Affix className="placeholder" offsetTop={offsetTop}>
            test
          </Affix>
        );
      };
      classRect.placeholder = { top: 500, bottom: 500 } as DOMRect;
      const { container } = render(<Demo />);
      await waitFakeTimer();

      await scrollWindow(40);

      expect(container.querySelector('.ant-affix')).toHaveStyle({ top: '64px' });
    });

    it('calls onChange once when offsetTop changes before a pending scroll update', async () => {
      const onChange = jest.fn();
      const getDemo = (offsetTop: number) => (
        <Affix
          className="placeholder"
          offsetTop={offsetTop}
          onChange={(affixed) => onChange(affixed)}
        >
          test
        </Affix>
      );
      classRect.placeholder = { top: 500, bottom: 500 } as DOMRect;
      const { rerender } = render(getDemo(0));
      // A new `onChange` before the mount timer adds the listeners again.
      rerender(getDemo(0));
      act(() => {
        jest.advanceTimersByTime(1);
      });

      classRect.placeholder = { top: -100, bottom: -100 } as DOMRect;
      fireEvent.scroll(window);
      rerender(getDemo(10));
      await waitFakeTimer();

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(true);
    });

    it('listens to a target switched in a layout effect', async () => {
      const prevTarget = document.createElement('div');
      const nextTarget = document.createElement('div');
      const getPrevTarget = () => prevTarget;
      const getNextTarget = () => nextTarget;

      const Demo: React.FC = () => {
        const [target, setTarget] = useState(() => getPrevTarget);
        useLayoutEffect(() => {
          setTarget(() => getNextTarget);
        }, []);
        return (
          <Affix className="placeholder" target={target}>
            test
          </Affix>
        );
      };
      classRect.placeholder = { top: 500, bottom: 500 } as DOMRect;
      const { container } = render(<Demo />);
      await waitFakeTimer();

      classRect.placeholder = { top: -100, bottom: -100 } as DOMRect;
      fireEvent.scroll(nextTarget);
      await waitFakeTimer();

      expect(container.querySelector('.ant-affix')).toBeTruthy();
    });
  });

  it('updatePosition when offsetTop changed', async () => {
    const onChange = jest.fn();

    const { container, rerender } = render(<AffixMounter offsetTop={0} onChange={onChange} />);
    await waitFakeTimer();

    await movePlaceholder(-100);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(container.querySelector('.ant-affix')).toHaveStyle({ top: 0 });

    await movePlaceholder(100);
    expect(onChange).toHaveBeenLastCalledWith(false);

    await movePlaceholder(-100);
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<AffixMounter offsetTop={10} onChange={onChange} />);
    await waitFakeTimer();
    expect(container.querySelector('.ant-affix')).toHaveStyle({ top: `10px` });
  });

  describe('updatePosition when target changed', () => {
    it('function change', () => {
      document.body.innerHTML = `<div id="mounter" />`;
      const target = document.getElementById('mounter');
      const getTarget = () => target;
      const { container, rerender } = render(<Affix target={getTarget}>{null}</Affix>);
      rerender(<Affix target={() => null}>{null}</Affix>);
      expect(container.querySelector(`div[aria-hidden="true"]`)).toBeNull();
      expect(container.querySelector('.ant-affix')?.getAttribute('style')).toBeUndefined();
    });

    it('check position change before measure', async () => {
      const { container } = render(
        <>
          <Affix offsetTop={10}>
            <Button>top</Button>
          </Affix>
          <Affix offsetBottom={10}>
            <Button>bottom</Button>
          </Affix>
        </>,
      );
      await waitFakeTimer();
      await movePlaceholder(1000);
      expect(container.querySelector<HTMLDivElement>('.ant-affix')).toBeTruthy();
    });

    it('do not measure when hidden', async () => {
      const { container, rerender } = render(<AffixMounter offsetBottom={0} />);
      await waitFakeTimer();
      const affixStyleEle = container.querySelector('.ant-affix');
      const firstAffixStyle = affixStyleEle ? affixStyleEle.getAttribute('style') : null;

      rerender(<AffixMounter offsetBottom={0} style={{ display: 'none' }} />);
      await waitFakeTimer();
      const secondAffixStyle = affixStyleEle ? affixStyleEle.getAttribute('style') : null;

      expect(firstAffixStyle).toBe(secondAffixStyle);
    });
  });

  describe('updatePosition when size changed', () => {
    it('add class automatically', async () => {
      document.body.innerHTML = '<div id="mounter" />';

      const { container } = render(<AffixMounter offsetBottom={0} />, {
        container: document.getElementById('mounter')!,
      });

      await waitFakeTimer();
      await movePlaceholder(300);
      expect(container.querySelector(`div[aria-hidden="true"]`)).toBeTruthy();
      expect(container.querySelector('.ant-affix')?.getAttribute('style')).toBeTruthy();
    });

    // Trigger inner and outer element for the two <ResizeObserver>s.
    ['.ant-btn', '.placeholder'].forEach((selector) => {
      it(`trigger listener when size change: ${selector}`, async () => {
        const updateCalled = jest.fn();
        const { container } = render(
          <AffixMounter offsetBottom={0} onTestUpdatePosition={updateCalled} />,
          { container: document.getElementById('mounter')! },
        );

        updateCalled.mockReset();
        triggerResize(container.querySelector(selector)!);

        await waitFakeTimer();

        expect(updateCalled).toHaveBeenCalled();
      });
    });
  });
  it('should apply custom style to Affix', () => {
    const { container } = render(
      <ConfigProvider
        affix={{ className: 'custom-config-affix', style: { color: 'rgb(255, 0, 0)' } }}
      >
        <Affix className="custom-affix" offsetTop={10}>
          <Button>top</Button>
        </Affix>
      </ConfigProvider>,
    );
    const affixElement = container.querySelector<HTMLElement>('.custom-affix');
    expect(affixElement).toHaveClass('custom-config-affix');
    expect(affixElement).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });
});
