import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';
import userEvent from '@testing-library/user-event';

import Typography from '..';
import {
  act,
  fireEvent,
  render,
  sleep,
  triggerResize,
  waitFakeTimer,
  waitFor,
} from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { ConfigProviderProps } from '../../config-provider';
import zhCN from '../../locale/zh_CN';
import type { EllipsisConfig } from '../Base';
import Base from '../Base';
import * as baseUtil from '../Base/util';

type Locale = ConfigProviderProps['locale'];
jest.mock('copy-to-clipboard');

jest.mock('../../_util/styleChecker', () => ({
  isStyleSupport: () => true,
}));

describe('Typography.Ellipsis', () => {
  const LINE_STR_COUNT = 20;
  const LINE_HEIGHT = 16;
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  let mockRectSpy: ReturnType<typeof spyElementPrototypes>;
  let computeSpy: jest.SpyInstance<CSSStyleDeclaration>;
  let offsetWidth: number;
  let scrollWidth: number;

  function getContentHeight(this: { get: (elem?: HTMLElement) => number }, elem?: HTMLElement) {
    const regex = /<[^>]*>/g;

    let html = (elem || (this as any)).innerHTML;
    html = html.replace(regex, '');
    const lines = Math.ceil(html.length / LINE_STR_COUNT);
    return lines * LINE_HEIGHT;
  }

  beforeAll(() => {
    jest.useFakeTimers();
    mockRectSpy = spyElementPrototypes(HTMLElement, {
      scrollWidth: {
        get: () => scrollWidth,
      },
      offsetWidth: {
        get: () => offsetWidth,
      },
      scrollHeight: {
        get: getContentHeight,
      },
      clientHeight: {
        get() {
          const { WebkitLineClamp } = (this as any).style;
          return WebkitLineClamp
            ? Number(WebkitLineClamp) * LINE_HEIGHT
            : (getContentHeight as any)(this);
        },
      },
    });

    computeSpy = jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation(() => ({ fontSize: 12 }) as unknown as CSSStyleDeclaration);
  });

  beforeEach(() => {
    offsetWidth = 100;
    scrollWidth = 0;
  });

  afterEach(() => {
    errorSpy.mockReset();
  });

  afterAll(() => {
    jest.useRealTimers();
    errorSpy.mockRestore();
    mockRectSpy.mockRestore();
    computeSpy.mockRestore();
  });

  const fullStr =
    'Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light Bamboo is Little Light';

  it('should trigger update', async () => {
    const ref = React.createRef<HTMLElement>();
    const onEllipsis = jest.fn();
    const { container, rerender, unmount } = render(
      <Base ellipsis={{ onEllipsis }} component="p" editable ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(container.firstChild?.textContent).toBe('Bamboo is Little ...');
    expect(onEllipsis).toHaveBeenCalledWith(true);
    onEllipsis.mockReset();

    // Second resize
    rerender(
      <Base ellipsis={{ rows: 2, onEllipsis }} component="p" editable>
        {fullStr}
      </Base>,
    );
    expect(container.textContent).toBe('Bamboo is Little Light Bamboo is Litt...');
    expect(onEllipsis).not.toHaveBeenCalled();

    // Third resize
    rerender(
      <Base ellipsis={{ rows: 99, onEllipsis }} component="p" editable>
        {fullStr}
      </Base>,
    );
    expect(container.querySelector('p')?.textContent).toBe(fullStr);
    expect(onEllipsis).toHaveBeenCalledWith(false);

    unmount();
  });

  it('support css multiple lines', async () => {
    const { container: wrapper } = render(
      <Base ellipsis={{ rows: 2 }} component="p">
        {fullStr}
      </Base>,
    );

    expect(
      wrapper.querySelectorAll('.ant-typography-ellipsis-multiple-line').length,
    ).toBeGreaterThan(0);
    expect(
      (
        wrapper.querySelector<HTMLDivElement>('.ant-typography-ellipsis-multiple-line')
          ?.style as any
      )?.WebkitLineClamp,
    ).toBe('2');
  });

  it('should skip native ellipsis measure when tooltip is not configured', async () => {
    const ellipsisSpy = jest.spyOn(baseUtil, 'isEleEllipsis').mockReturnValue(true);
    const ref = React.createRef<HTMLElement>();

    render(
      <Base ellipsis component="p" ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(ellipsisSpy).not.toHaveBeenCalled();
    ellipsisSpy.mockRestore();
  });

  it('should only measure native ellipsis while the typography is hovered', async () => {
    const ellipsisSpy = jest.spyOn(baseUtil, 'isEleEllipsis').mockReturnValue(true);
    const ref = React.createRef<HTMLElement>();

    const { baseElement } = render(
      <Base ellipsis={{ tooltip: true }} component="p" ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(ellipsisSpy).not.toHaveBeenCalled();

    fireEvent.mouseEnter(ref.current!);
    expect(ellipsisSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
    });

    ellipsisSpy.mockReturnValue(false);
    offsetWidth = 101;
    triggerResize(ref.current!);
    await waitFakeTimer();
    expect(ellipsisSpy).toHaveBeenCalledTimes(2);
    expect(baseElement.querySelector('.ant-tooltip-open')).toBeNull();

    fireEvent.mouseLeave(ref.current!);
    triggerResize(ref.current!);
    await waitFakeTimer();
    expect(ellipsisSpy).toHaveBeenCalledTimes(2);
    ellipsisSpy.mockRestore();
  });

  it('string with parentheses', async () => {
    const parenthesesStr = `Ant Design, a design language (for background applications, is refined by
        Ant UED Team. Ant Design, a design language for background applications,
        is refined by Ant UED Team. Ant Design, a design language for background
        applications, is refined by Ant UED Team. Ant Design, a design language
        for background applications, is refined by Ant UED Team. Ant Design, a
        design language for background applications, is refined by Ant UED Team.
        Ant Design, a design language for background applications, is refined by
        Ant UED Team.`;
    const ref = React.createRef<HTMLElement>();
    const onEllipsis = jest.fn();
    const { container: wrapper, unmount } = render(
      <Base ellipsis={{ onEllipsis }} component="p" editable ref={ref}>
        {parenthesesStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(wrapper.firstChild?.textContent).toBe('Ant Design, a des...');
    const ellipsisSpans = wrapper.querySelectorAll('span[aria-hidden]');
    expect(ellipsisSpans[ellipsisSpans.length - 1].textContent).toBe('...');
    onEllipsis.mockReset();

    unmount();
  });

  it('should middle ellipsis', async () => {
    const suffix = '--suffix';
    const ref = React.createRef<HTMLElement>();
    const { container: wrapper, unmount } = render(
      <Base ellipsis={{ rows: 1, suffix }} component="p" ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(wrapper.querySelector('p')?.textContent).toBe('Bamboo is...--suffix');
    unmount();
  });

  it('should front or middle ellipsis', async () => {
    const suffix = '--The information is very important';
    const ref = React.createRef<HTMLElement>();
    const {
      container: wrapper,
      rerender,
      unmount,
    } = render(
      <Base ellipsis={{ rows: 1, suffix }} component="p" ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(wrapper.querySelector('p')?.textContent).toBe(
      '...--The information is very important',
    );

    rerender(
      <Base ellipsis={{ rows: 2, suffix }} component="p">
        {fullStr}
      </Base>,
    );
    expect(wrapper.querySelector('p')?.textContent).toBe(
      'Ba...--The information is very important',
    );

    rerender(
      <Base ellipsis={{ rows: 99, suffix }} component="p">
        {fullStr}
      </Base>,
    );
    expect(wrapper.querySelector('p')?.textContent).toBe(fullStr + suffix);

    unmount();
  });

  it('connect children', async () => {
    const bamboo = 'Bamboo';
    const is = ' is ';

    const ref = React.createRef<HTMLElement>();
    const { container: wrapper } = render(
      <Base ellipsis component="p" editable ref={ref}>
        {bamboo}
        {is}
        <code>Little</code>
        <code>Light</code>
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(wrapper.textContent).toBe('Bamboo is Little...');
  });

  it('should expandable work', async () => {
    const onExpand = jest.fn();
    const ref = React.createRef<HTMLElement>();
    const { container } = render(
      <Base ellipsis={{ expandable: true, onExpand }} component="p" copyable editable ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    fireEvent.click(container.querySelector('.ant-typography-expand')!);
    expect(onExpand).toHaveBeenCalled();
    expect(container.querySelector('p')?.textContent).toBe(fullStr);
  });

  it('should collapsible work', async () => {
    const ref = React.createRef<HTMLElement>();

    const { container: wrapper } = render(
      <Base
        ellipsis={{
          expandable: 'collapsible',
          symbol: (expanded) => (expanded ? 'CloseIt' : 'OpenIt'),
        }}
        component="p"
        ref={ref}
      >
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(wrapper.querySelector('p')?.textContent).toBe(`Bamboo is L...OpenIt`);

    fireEvent.click(wrapper.querySelector('.ant-typography-expand')!);
    expect(wrapper.querySelector('p')?.textContent).toBe(`${fullStr}CloseIt`);

    fireEvent.click(wrapper.querySelector('.ant-typography-collapse')!);
    expect(wrapper.querySelector('p')?.textContent).toBe(`Bamboo is L...OpenIt`);
  });

  it('should have custom expand style', async () => {
    const ref = React.createRef<HTMLElement>();
    const symbol = 'more';
    const { container } = render(
      <Base ellipsis={{ expandable: true, symbol }} component="p" ref={ref}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(container.querySelector('.ant-typography-expand')?.textContent).toBe('more');
  });

  describe('native css ellipsis', () => {
    it('can use css ellipsis', () => {
      const { container } = render(<Base ellipsis component="p" />);
      expect(container.querySelector('.ant-typography-ellipsis-single-line')).toBeTruthy();
    });

    // https://github.com/ant-design/ant-design/issues/36786
    it('Tooltip should measure on hover and recheck on parent visible change', () => {
      const originIntersectionObserver = global.IntersectionObserver;
      const ellipsisSpy = jest.spyOn(baseUtil, 'isEleEllipsis').mockReturnValue(true);

      let elementChangeCallback: () => void;
      const observeFn = jest.fn();
      const disconnectFn = jest.fn();

      (global as any).IntersectionObserver = class MockIntersectionObserver {
        constructor(callback: () => IntersectionObserverCallback) {
          elementChangeCallback = callback;
        }

        observe = observeFn;

        disconnect = disconnectFn;
      };

      const { container, unmount } = render(
        <Base ellipsis={{ tooltip: true }} component="p">
          {fullStr}
        </Base>,
      );

      expect(observeFn).toHaveBeenCalled();

      const typography = container.querySelector<HTMLElement>('.ant-typography')!;
      Object.defineProperty(typography, 'offsetParent', {
        configurable: true,
        get: () => null,
      });

      // offsetParent can stay null for a hoverable element, such as fixed positioned content.
      act(() => {
        elementChangeCallback?.();
      });
      fireEvent.mouseEnter(typography);
      expect(ellipsisSpy).toHaveBeenCalledTimes(1);

      // Trigger visible should trigger recheck
      let getOffsetParent = false;
      Object.defineProperty(typography, 'offsetParent', {
        configurable: true,
        get: () => {
          getOffsetParent = true;
          return document.body;
        },
      });
      act(() => {
        elementChangeCallback?.();
      });

      expect(getOffsetParent).toBeTruthy();
      expect(ellipsisSpy).toHaveBeenCalledTimes(2);

      unmount();
      expect(disconnectFn).toHaveBeenCalled();

      ellipsisSpy.mockRestore();
      global.IntersectionObserver = originIntersectionObserver;
    });

    it('should calculate padding', () => {
      const { container } = render(
        <Base ellipsis component="p" style={{ paddingTop: '12px', paddingBottom: '12px' }} />,
      );
      expect(container.querySelector('.ant-typography-ellipsis-single-line')).toBeTruthy();
    });
  });

  describe('should tooltip support', () => {
    let domSpy: ReturnType<typeof spyElementPrototypes>;

    let containerRect = {
      left: 0,
      top: 0,
      right: 100,
      bottom: 22,
    };
    let measureRect = {
      left: 200,
      top: 0,
    };

    beforeAll(() => {
      domSpy = spyElementPrototypes(HTMLElement, {
        getBoundingClientRect() {
          if (
            (this as unknown as HTMLElement).classList.contains(
              'ant-typography-css-ellipsis-content-measure',
            )
          ) {
            return {
              ...measureRect,
              right: measureRect.left,
              bottom: measureRect.top + 22,
            };
          }

          return containerRect;
        },
      });
    });

    beforeEach(() => {
      containerRect = {
        left: 0,
        top: 0,
        right: 100,
        bottom: 22,
      };
      measureRect = {
        left: 200,
        top: 0,
      };
    });

    afterAll(() => {
      domSpy.mockRestore();
    });

    async function getWrapper(tooltip?: EllipsisConfig['tooltip']) {
      const ref = React.createRef<HTMLElement>();
      const wrapper = render(
        <Base ellipsis={{ tooltip }} component="p" ref={ref}>
          {fullStr}
        </Base>,
      );
      triggerResize(ref.current!);
      await waitFakeTimer();
      return wrapper;
    }

    it('boolean', async () => {
      const { container, baseElement } = await getWrapper(true);
      fireEvent.mouseEnter(container.firstChild!);
      await waitFor(() => {
        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });
    });

    it('customize', async () => {
      const { container, baseElement } = await getWrapper('Bamboo is Light');
      fireEvent.mouseEnter(container.firstChild!);
      await waitFor(() => {
        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });
    });
    it('tooltip props', async () => {
      const { container, baseElement } = await getWrapper({
        title: 'This is tooltip',
      });
      fireEvent.mouseEnter(container.firstChild!);
      await waitFor(() => {
        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });
    });
    it('tooltip title true', async () => {
      const { container, baseElement } = await getWrapper({
        title: true,
      });
      fireEvent.mouseEnter(container.firstChild!);
      await waitFor(() => {
        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });
    });
    it('tooltip element', async () => {
      const { container, baseElement } = await getWrapper(
        <div className="tooltip-class-name">title</div>,
      );
      fireEvent.mouseEnter(container.firstChild!);
      await waitFor(() => {
        expect(container.querySelector('.tooltip-class-name')).toBeTruthy();
        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });
    });

    it('shows an array of nodes as the ellipsis tooltip', async () => {
      const tooltip = [<strong key="label">Status</strong>, ' ready'];
      const { getByText, findByRole } = render(
        <Typography.Paragraph ellipsis={{ tooltip }}>{fullStr}</Typography.Paragraph>,
      );

      fireEvent.mouseEnter(getByText(fullStr));
      expect(await findByRole('tooltip')).toHaveTextContent('Status ready');
    });

    describe('precision', () => {
      // https://github.com/ant-design/ant-design/issues/50143
      it('should show', async () => {
        containerRect.right = 99.9;
        measureRect.left = 100;

        const { container, baseElement } = await getWrapper({
          title: true,
        });
        fireEvent.mouseEnter(container.firstChild!);

        await waitFakeTimer();

        expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
      });

      // https://github.com/ant-design/ant-design/issues/50414
      it('should not show', async () => {
        containerRect.right = 48.52;
        measureRect.left = 48.52;

        const { container, baseElement } = await getWrapper({
          title: true,
        });
        fireEvent.mouseEnter(container.firstChild!);

        await waitFakeTimer();

        expect(baseElement.querySelector('.ant-tooltip-open')).toBeFalsy();
      });

      // https://github.com/ant-design/ant-design/issues/59488
      it('should not show for subpixel measurement differences', async () => {
        containerRect.right = 1011.09377;
        measureRect.left = 1011.09381;

        const { container, baseElement } = await getWrapper({ title: true });
        fireEvent.mouseEnter(container.firstChild!);

        await waitFakeTimer();

        expect(baseElement.querySelector('.ant-tooltip-open')).toBeFalsy();
      });

      it('should not show for subpixel left-edge measurement differences', async () => {
        containerRect.left = 100;
        containerRect.right = 200;
        measureRect.left = 99.99996;

        const { container, baseElement } = await getWrapper({ title: true });
        fireEvent.mouseEnter(container.firstChild!);

        await waitFakeTimer();

        expect(baseElement.querySelector('.ant-tooltip-open')).toBeFalsy();
      });
    });
  });

  it('js ellipsis should show aria-label', () => {
    const { container: titleWrapper } = render(
      <Base component={undefined} title="bamboo" ellipsis={{ expandable: true }} />,
    );
    expect(titleWrapper.querySelector('.ant-typography')?.getAttribute('aria-label')).toBe(
      'bamboo',
    );

    const { container: tooltipWrapper } = render(
      <Base component={undefined} ellipsis={{ expandable: true, tooltip: 'little' }} />,
    );
    expect(tooltipWrapper.querySelector('.ant-typography')?.getAttribute('aria-label')).toBe(
      'little',
    );
  });

  it('js ellipsis should update aria-label with children', () => {
    const { container, rerender } = render(
      <Base component="p" ellipsis={{ expandable: true }}>
        bamboo
      </Base>,
    );
    expect(container.querySelector('.ant-typography')).toHaveAttribute('aria-label', 'bamboo');

    rerender(
      <Base component="p" ellipsis={{ expandable: true }}>
        little
      </Base>,
    );
    expect(container.querySelector('.ant-typography')).toHaveAttribute('aria-label', 'little');
  });

  it('should display tooltip if line clamp', async () => {
    mockRectSpy = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect() {
        if (
          (this as unknown as HTMLElement).classList.contains(
            'ant-typography-css-ellipsis-content-measure',
          )
        ) {
          return {
            left: 0,
            right: 0,
            top: 100,
            bottom: 122,
          };
        }

        return {
          left: 0,
          right: 100,
          top: 0,
          bottom: 22 * 3,
        };
      },
    });

    const ref = React.createRef<HTMLElement>();
    const { container, baseElement } = render(
      <Base component={undefined} ellipsis={{ tooltip: 'This is tooltip', rows: 2 }} ref={ref}>
        Ant Design, a design language for background applications, is refined by Ant UED Team.
      </Base>,
    );
    triggerResize(ref.current!);
    await waitFakeTimer();

    fireEvent.mouseEnter(container.firstChild!);
    await waitFor(() => {
      expect(baseElement.querySelector('.ant-tooltip-open')).not.toBeNull();
    });
    mockRectSpy.mockRestore();
  });

  // https://github.com/ant-design/ant-design/issues/46580
  it('dynamic to be ellipsis should show tooltip', async () => {
    let dynamicWidth = 100;

    mockRectSpy = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect() {
        if (
          (this as unknown as HTMLElement).classList.contains(
            'ant-typography-css-ellipsis-content-measure',
          )
        ) {
          return {
            left: 0,
            right: dynamicWidth,
            top: 0,
            bottom: 22,
          };
        }

        return {
          left: 100,
          right: 100,
          top: 0,
          bottom: 22,
        };
      },
    });

    const ref = React.createRef<HTMLElement>();
    render(
      <Base ellipsis={{ tooltip: 'bamboo' }} component="p" ref={ref}>
        less
      </Base>,
    );

    // Force to narrow
    dynamicWidth = 50;
    triggerResize(ref.current!);

    await waitFakeTimer();

    fireEvent.mouseEnter(ref.current!);
    await waitFakeTimer();
    expect(document.querySelector('.ant-tooltip')).toBeTruthy();

    mockRectSpy.mockRestore();
  });

  it('not force single line if expanded', async () => {
    const ref = React.createRef<HTMLElement>();

    const renderDemo = (expanded: boolean) => (
      <Base ellipsis={{ rows: 1, expanded, expandable: 'collapsible' }} component="p" ref={ref}>
        {fullStr}
      </Base>
    );

    const { container, rerender } = render(renderDemo(false));

    triggerResize(ref.current!);
    await waitFakeTimer();

    expect(container.querySelector('.ant-typography-expand')).toBeTruthy();

    rerender(renderDemo(true));
    expect(container.querySelector('.ant-typography-collapse')).toBeTruthy();
  });

  it('no dead loop', () => {
    const tooltipObj: any = {};
    tooltipObj.loop = tooltipObj;

    render(
      <Base ellipsis={{ tooltip: tooltipObj }} component="p">
        {fullStr}
      </Base>,
    );
  });

  it('Switch locale', async () => {
    const ref = React.createRef<HTMLElement>();
    const App = () => {
      const [locale, setLocale] = React.useState<Locale>();

      return (
        <ConfigProvider locale={locale}>
          <div>
            <button type="button" onClick={() => setLocale(zhCN)}>
              zhcn
            </button>
            <Base
              ellipsis={{
                rows: 1,
                expandable: 'collapsible',
                expanded: false,
              }}
              ref={ref}
            >
              {'Ant Design, a design language for background applications, is refined by Ant UED Team.'.repeat(
                20,
              )}
            </Base>
          </div>
        </ConfigProvider>
      );
    };
    const { container } = render(<App />);

    triggerResize(ref.current!);
    await waitFakeTimer();
    const expandButton = container.querySelector('.ant-typography-expand');
    expect(expandButton).toHaveTextContent('Expand');
    const button = container.querySelector('button')!;

    fireEvent.click(button);

    triggerResize(ref.current!);
    await waitFakeTimer();

    const expandButtonCN = container.querySelector('.ant-typography-expand');
    expect(expandButtonCN).toHaveTextContent('展开');
    expect(expandButtonCN).toBeInTheDocument();
  });

  it('copyable + ellipsis: ellipsis tooltip hides when hovering copy, shows when hovering text', async () => {
    offsetWidth = 50;
    scrollWidth = 100;

    const ref = React.createRef<HTMLElement>();
    const { container, baseElement } = render(
      <Base ref={ref} component="p" copyable ellipsis={{ rows: 1, tooltip: true }}>
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    const copyBtn = container.querySelector('.ant-typography-copy');
    const operationsWrapper = copyBtn?.parentElement;
    expect(operationsWrapper).toBeTruthy();

    const typographyEl = ref.current!;

    const getTooltipContent = () =>
      baseElement.querySelector('[role="tooltip"]')?.textContent?.trim();

    fireEvent.mouseEnter(typographyEl);
    await waitFakeTimer();
    await waitFor(() => {
      expect(getTooltipContent()).toContain(fullStr);
    });

    fireEvent.mouseEnter(operationsWrapper!);
    await waitFakeTimer();
    await waitFor(() => {
      const ellipsisTooltip = baseElement.querySelector('[role="tooltip"]');
      expect(ellipsisTooltip?.closest('.ant-tooltip')).toHaveClass('ant-tooltip-hidden');
    });

    fireEvent.mouseLeave(operationsWrapper!);
    fireEvent.mouseEnter(typographyEl);
    await waitFakeTimer();
    await waitFor(() => {
      expect(getTooltipContent()).toContain(fullStr);
    });

    fireEvent.mouseLeave(typographyEl);
    fireEvent.mouseLeave(operationsWrapper!);
  });

  it('copyable with start action bar placement + ellipsis: ellipsis tooltip hides when hovering copy, shows when hovering text', async () => {
    offsetWidth = 50;
    scrollWidth = 100;

    const ref = React.createRef<HTMLElement>();
    const { container, baseElement } = render(
      <Base
        ref={ref}
        component="p"
        copyable
        actions={{ placement: 'start' }}
        ellipsis={{ rows: 1, tooltip: true }}
      >
        {fullStr}
      </Base>,
    );

    triggerResize(ref.current!);
    await waitFakeTimer();

    const copyBtn = container.querySelector('.ant-typography-copy');
    const operationsWrapper = copyBtn?.parentElement;
    expect(operationsWrapper).toBeTruthy();

    const typographyEl = ref.current!;

    const getTooltipContent = () =>
      baseElement.querySelector('[role="tooltip"]')?.textContent?.trim();

    fireEvent.mouseEnter(typographyEl);
    await waitFakeTimer();
    await waitFor(() => {
      expect(getTooltipContent()).toContain(fullStr);
    });

    fireEvent.mouseEnter(operationsWrapper!);
    await waitFakeTimer();
    await waitFor(() => {
      const ellipsisTooltip = baseElement.querySelector('[role="tooltip"]');
      expect(ellipsisTooltip?.closest('.ant-tooltip')).toHaveClass('ant-tooltip-hidden');
    });

    fireEvent.mouseLeave(operationsWrapper!);
    fireEvent.mouseEnter(typographyEl);
    await waitFakeTimer();
    await waitFor(() => {
      expect(getTooltipContent()).toContain(fullStr);
    });

    fireEvent.mouseLeave(typographyEl);
    fireEvent.mouseLeave(operationsWrapper!);
  });

  describe('action size changes', () => {
    const CONTAINER_WIDTH = 100;
    const CHAR_WIDTH = 5;
    const originalResizeObserver = global.ResizeObserver;
    let measureCount: number;
    let buttonOffsetWidth: number;
    let actionSpy: ReturnType<typeof spyElementPrototypes>;

    class MockResizeObserver {
      static targets = new WeakMap<
        Element,
        { observer: MockResizeObserver; options?: ResizeObserverOptions }
      >();

      callback: ResizeObserverCallback;

      observed = new Set<Element>();

      constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
      }

      observe(target: Element, options?: ResizeObserverOptions) {
        this.observed.add(target);
        MockResizeObserver.targets.set(target, { observer: this, options });
      }

      unobserve(target: Element) {
        this.observed.delete(target);
        if (MockResizeObserver.targets.get(target)?.observer === this) {
          MockResizeObserver.targets.delete(target);
        }
      }

      disconnect() {
        this.observed.forEach((target) => {
          if (MockResizeObserver.targets.get(target)?.observer === this) {
            MockResizeObserver.targets.delete(target);
          }
        });
        this.observed.clear();
      }
    }

    const triggerActionResize = (
      target: Element,
      width: number,
      height: number,
      hasBorderBox = true,
    ) => {
      const entry = MockResizeObserver.targets.get(target);
      act(() => {
        if (entry) {
          entry.observer.callback(
            [
              {
                target,
                borderBoxSize: hasBorderBox ? [{ inlineSize: width, blockSize: height }] : undefined,
              } as unknown as ResizeObserverEntry,
            ],
            entry.observer as unknown as ResizeObserver,
          );
        } else {
          triggerResize(target);
        }
      });
    };

    const resizeParent = (target: Element) => {
      offsetWidth = CONTAINER_WIDTH;
      triggerResize(target);
    };

    const getActionContentHeight = function (this: HTMLElement) {
      const text = this.innerHTML.replace(/<[^>]*>/g, '');
      const actionsWidth = Array.from(
        this.querySelectorAll<HTMLElement>('.ant-typography-actions button'),
      ).reduce((total, button) => {
        const width =
          Number.parseFloat(button.style.width) ||
          Number.parseFloat((button.firstElementChild as HTMLElement | null)?.style?.width ?? '');
        return total + (Number.isFinite(width) ? width : 0);
      }, 0);

      return (
        Math.max(1, Math.ceil((text.length * CHAR_WIDTH + actionsWidth) / CONTAINER_WIDTH)) *
        LINE_HEIGHT
      );
    };

    beforeEach(() => {
      measureCount = 0;
      offsetWidth = 0;
      buttonOffsetWidth = 0;
      MockResizeObserver.targets = new WeakMap();
      global.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;
      actionSpy = spyElementPrototypes(HTMLElement, {
        offsetWidth: {
          get(this: HTMLElement) {
            return this.tagName === 'BUTTON' ? buttonOffsetWidth : offsetWidth;
          },
        },
        scrollHeight: {
          get(this: HTMLElement) {
            measureCount += 1;
            return getActionContentHeight.call(this);
          },
        },
        clientHeight: {
          get(this: HTMLElement) {
            const { WebkitLineClamp } = (this as any).style;
            return WebkitLineClamp
              ? Number(WebkitLineClamp) * LINE_HEIGHT
              : getActionContentHeight.call(this);
          },
        },
      });
    });

    afterEach(() => {
      global.ResizeObserver = originalResizeObserver;
      actionSpy.mockRestore();
      computeSpy.mockImplementation(() => ({ fontSize: 12 }) as unknown as CSSStyleDeclaration);
    });

    const shortText = '0123456789abcdef';

    it('should remeasure when edit icon size changes', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const renderDemo = (width: number, className: string) => (
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          editable={{ icon: <span className={className} style={{ width }} /> }}
          ref={ref}
        >
          {shortText}
        </Base>
      );

      const { container, rerender } = render(renderDemo(12, 'small-icon'));

      resizeParent(ref.current!);
      await waitFakeTimer();

      expect(measureCount).toBe(1);
      expect(container.querySelector('p')?.textContent).toBe(shortText);

      rerender(renderDemo(12, 'small-icon-2'));
      await waitFakeTimer();
      expect(container.querySelector('.small-icon-2')).toBeTruthy();
      expect(container.querySelector('.small-icon')).toBeFalsy();
      expect(measureCount).toBe(1);

      rerender(renderDemo(110, 'big-icon'));
      triggerActionResize(container.querySelector('.ant-typography-edit')!, 110, 22);
      await waitFakeTimer();

      expect(measureCount).toBe(2);
      expect(container.querySelector('.big-icon')).toBeTruthy();
      expect(container.querySelector('p')?.textContent).toBe('...');
      expect(onEllipsis).toHaveBeenCalledWith(true);

      rerender(renderDemo(12, 'small-icon'));
      triggerActionResize(container.querySelector('.ant-typography-edit')!, 12, 22);
      await waitFakeTimer();

      expect(measureCount).toBe(3);
      expect(container.querySelector('p')?.textContent).toBe(shortText);
      expect(onEllipsis).toHaveBeenLastCalledWith(false);
    });

    it('should remeasure when copy icon size changes', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const { container } = render(
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          copyable={{
            icon: [
              <span key="copy" className="small-icon" style={{ width: 12 }} />,
              <span key="copied" className="big-icon" style={{ width: 110 }} />,
            ],
          }}
          ref={ref}
        >
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();

      expect(measureCount).toBe(1);
      expect(container.querySelector('p')?.textContent).toBe(shortText);

      fireEvent.click(container.querySelector('.ant-typography-copy')!);
      await sleep(0);
      expect(container.querySelector('.big-icon')).toBeTruthy();

      triggerActionResize(container.querySelector('.ant-typography-copy')!, 110, 22);
      await waitFakeTimer();

      expect(measureCount).toBe(2);
      expect(container.querySelector('p')?.textContent).toBe('...');
      expect(onEllipsis).toHaveBeenCalledWith(true);

      await waitFakeTimer();
      expect(container.querySelector('.small-icon')).toBeTruthy();
      triggerActionResize(container.querySelector('.ant-typography-copy')!, 12, 22);
      await waitFakeTimer();

      expect(measureCount).toBe(3);
      expect(container.querySelector('p')?.textContent).toBe(shortText);
      expect(onEllipsis).toHaveBeenLastCalledWith(false);
    });

    it('should keep copy action focused while its icon size changes', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();
      const onCopy = jest.fn();
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

      const { container } = render(
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          copyable={{
            icon: [
              <span key="copy" className="small-icon" style={{ width: 12 }} />,
              <span key="copied" className="big-icon" style={{ width: 110 }} />,
            ],
            onCopy,
          }}
          ref={ref}
        >
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();

      const copyButton = container.querySelector('.ant-typography-copy') as HTMLButtonElement;
      expect(copyButton).toBeTruthy();

      copyButton.focus();
      expect(document.activeElement).toBe(copyButton);

      await user.keyboard('{enter}');
      await sleep(0);

      expect(onCopy).toHaveBeenCalledTimes(1);
      expect(container.querySelector('.big-icon')).toBeTruthy();

      triggerActionResize(copyButton, 110, 22);
      await waitFakeTimer(1, 2);

      expect(container.querySelector('.ant-typography-copy')).toBe(copyButton);
      expect(document.activeElement).toBe(copyButton);
      expect(container.querySelector('p')?.textContent).toBe('...');
      expect(onEllipsis).toHaveBeenCalledWith(true);
    });

    it('should keep a stateful edit icon mounted while its size changes', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const StatefulIcon: React.FC = () => {
        const [ready, setReady] = React.useState(false);

        React.useEffect(() => {
          const timer = setTimeout(() => setReady(true), 0);
          return () => clearTimeout(timer);
        }, []);

        return (
          <span className={ready ? 'big-icon' : 'small-icon'} style={{ width: ready ? 110 : 12 }} />
        );
      };

      const { container } = render(
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          editable={{ icon: <StatefulIcon /> }}
          ref={ref}
        >
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();

      const editButton = container.querySelector('.ant-typography-edit') as HTMLButtonElement;
      const iconNode = editButton.querySelector('.big-icon');
      expect(iconNode).toBeTruthy();

      triggerActionResize(editButton, 110, 22);
      await waitFakeTimer();

      expect(container.querySelector('.ant-typography-edit')).toBe(editButton);
      expect(editButton.querySelector('.big-icon')).toBe(iconNode);
      expect(container.querySelector('p')?.textContent).toBe('...');
      expect(onEllipsis).toHaveBeenCalledWith(true);
    });

    it('should observe live actions with border-box geometry', () => {
      const { container } = render(
        <Base component="p" ellipsis={{ rows: 2 }} editable copyable>
          {shortText}
        </Base>,
      );

      const editButton = container.querySelector('.ant-typography-edit')!;
      const copyButton = container.querySelector('.ant-typography-copy')!;
      expect(MockResizeObserver.targets.get(editButton)?.options).toEqual({ box: 'border-box' });
      expect(MockResizeObserver.targets.get(copyButton)?.options).toEqual({ box: 'border-box' });
    });

    it('should fall back to offset size when the entry has no border box', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();
      buttonOffsetWidth = 28;

      const { container } = render(
        <Base component="p" ellipsis={{ rows: 1, onEllipsis }} editable ref={ref}>
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();

      triggerActionResize(container.querySelector('.ant-typography-edit')!, 0, 0, false);
      await waitFakeTimer();

      expect(onEllipsis).toHaveBeenLastCalledWith(true);
      expect(container.querySelector('p')?.textContent).not.toBe(shortText);
    });

    it('should measure a vertical-writing action by its physical border box', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      computeSpy.mockImplementation((element: Element) =>
        (element as HTMLElement).tagName === 'BUTTON'
          ? ({ writingMode: 'vertical-rl', fontSize: 12 } as unknown as CSSStyleDeclaration)
          : ({ fontSize: 12 } as unknown as CSSStyleDeclaration),
      );

      const { container } = render(
        <Base component="p" ellipsis={{ rows: 1, onEllipsis }} editable ref={ref}>
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();
      expect(container.querySelector('p')?.textContent).toBe(shortText);

      triggerActionResize(container.querySelector('.ant-typography-edit')!, 12, 110);
      await waitFakeTimer();

      expect(onEllipsis).toHaveBeenLastCalledWith(true);
      expect(container.querySelector('p')?.textContent).toBe('...');
    });

    it('should render actions when ResizeObserver is unavailable', async () => {
      global.ResizeObserver = undefined as unknown as typeof ResizeObserver;
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const { container } = render(
        <Base component="p" ellipsis={{ rows: 1, onEllipsis }} editable copyable ref={ref}>
          {shortText}
        </Base>,
      );

      resizeParent(ref.current!);
      await waitFakeTimer();

      expect(container.querySelector('.ant-typography-edit')).toBeTruthy();
      expect(container.querySelector('.ant-typography-copy')).toBeTruthy();
      expect(container.querySelector('p')?.textContent).toBe(shortText);
    });

    it('should clear a stored action size after the action is disabled', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const renderDemo = (copyable: boolean, iconWidth: number) => (
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          copyable={copyable ? { icon: <span style={{ width: iconWidth }} /> } : false}
          ref={ref}
        >
          {shortText}
        </Base>
      );

      const { container, rerender } = render(renderDemo(true, 12));
      resizeParent(ref.current!);
      await waitFakeTimer();
      expect(container.querySelector('p')?.textContent).toBe(shortText);

      triggerActionResize(container.querySelector('.ant-typography-copy')!, 110, 22);
      await waitFakeTimer();
      expect(container.querySelector('p')?.textContent).toBe('...');

      rerender(renderDemo(false, 0));
      await waitFakeTimer();
      rerender(renderDemo(true, 0));
      resizeParent(ref.current!);
      await waitFakeTimer();
      triggerActionResize(container.querySelector('.ant-typography-copy')!, 0, 0);
      await waitFakeTimer();

      expect(onEllipsis).toHaveBeenLastCalledWith(false);
      expect(container.querySelector('p')?.textContent).toBe(shortText);
    });

    it('should clear a stored action size when the editor hides the action', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const renderDemo = (editing: boolean, iconWidth: number) => (
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          editable={{ editing, icon: <span style={{ width: iconWidth }} /> }}
          ref={ref}
        >
          {shortText}
        </Base>
      );

      buttonOffsetWidth = 28;
      const { container, rerender } = render(renderDemo(false, 28));
      resizeParent(ref.current!);
      await waitFakeTimer();

      expect(container.querySelector('p')?.textContent).toContain('...');
      expect(onEllipsis).toHaveBeenLastCalledWith(true);

      computeSpy.mockImplementation(
        () => ({ fontSize: 12, getPropertyValue: () => '' }) as unknown as CSSStyleDeclaration,
      );
      rerender(renderDemo(true, 0));
      await waitFakeTimer();
      buttonOffsetWidth = 0;
      rerender(renderDemo(false, 0));
      await waitFakeTimer();
      triggerActionResize(container.querySelector('.ant-typography-edit')!, 0, 0);
      await waitFakeTimer();

      expect(onEllipsis).toHaveBeenLastCalledWith(false);
      expect(container.querySelector('p')?.textContent).toBe(shortText);
    });

    it('should clear a stored action size when ellipsis is disabled', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();

      const renderDemo = (enabled: boolean, iconWidth: number) => (
        <Base
          component="p"
          ellipsis={enabled ? { rows: 1, onEllipsis } : false}
          copyable={{ icon: <span style={{ width: iconWidth }} /> }}
          ref={ref}
        >
          {shortText}
        </Base>
      );

      buttonOffsetWidth = 28;
      const { container, rerender } = render(renderDemo(true, 28));
      resizeParent(ref.current!);
      await waitFakeTimer();

      expect(container.querySelector('p')?.textContent).toContain('...');
      expect(onEllipsis).toHaveBeenLastCalledWith(true);

      rerender(renderDemo(false, 0));
      await waitFakeTimer();
      buttonOffsetWidth = 0;
      rerender(renderDemo(true, 0));
      await waitFakeTimer();
      triggerActionResize(container.querySelector('.ant-typography-copy')!, 0, 0);
      await waitFakeTimer();

      expect(onEllipsis).toHaveBeenLastCalledWith(false);
      expect(container.querySelector('p')?.textContent).toBe(shortText);
    });

    const mockContentBoxAction = (getPadding: () => number) => {
      computeSpy.mockImplementation((element: Element) =>
        (element as HTMLElement).tagName === 'BUTTON'
          ? ({
              width: '12px',
              height: '22px',
              boxSizing: 'content-box',
              paddingLeft: `${getPadding()}px`,
              paddingRight: `${getPadding()}px`,
              paddingTop: '0px',
              paddingBottom: '0px',
              borderLeftWidth: '0px',
              borderRightWidth: '0px',
              borderTopWidth: '0px',
              borderBottomWidth: '0px',
              writingMode: 'horizontal-tb',
              fontSize: 12,
            } as unknown as CSSStyleDeclaration)
          : ({ fontSize: 12 } as unknown as CSSStyleDeclaration),
      );
    };

    it('should keep ellipsis off when text grows and the edit action shrinks together', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();
      let padding = 8;
      mockContentBoxAction(() => padding);

      const renderDemo = (text: string) => (
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          editable={{ icon: <span style={{ width: 12 }} /> }}
          ref={ref}
        >
          {text}
        </Base>
      );

      const { container, rerender } = render(renderDemo('0123456789ab'));
      resizeParent(ref.current!);
      await waitFakeTimer();
      triggerActionResize(container.querySelector('.ant-typography-edit')!, 28, 22);
      await waitFakeTimer();
      expect(container.querySelector('p')?.textContent).toBe('0123456789ab');
      expect(onEllipsis).not.toHaveBeenCalled();

      padding = 0;
      rerender(renderDemo(shortText));
      await waitFakeTimer();

      expect(container.querySelector('p')?.textContent).toBe(shortText);
      expect(onEllipsis).not.toHaveBeenCalled();
    });

    it('should keep ellipsis off when text grows and the copy action shrinks together', async () => {
      const ref = React.createRef<HTMLElement>();
      const onEllipsis = jest.fn();
      let padding = 8;
      mockContentBoxAction(() => padding);

      const renderDemo = (text: string) => (
        <Base
          component="p"
          ellipsis={{ rows: 1, onEllipsis }}
          copyable={{
            icon: [
              <span key="copy" style={{ width: 12 }} />,
              <span key="copied" style={{ width: 12 }} />,
            ],
          }}
          ref={ref}
        >
          {text}
        </Base>
      );

      const { container, rerender } = render(renderDemo('0123456789ab'));
      resizeParent(ref.current!);
      await waitFakeTimer();
      triggerActionResize(container.querySelector('.ant-typography-copy')!, 28, 22);
      await waitFakeTimer();
      expect(container.querySelector('p')?.textContent).toBe('0123456789ab');
      expect(onEllipsis).not.toHaveBeenCalled();

      padding = 0;
      rerender(renderDemo(shortText));
      await waitFakeTimer();

      expect(container.querySelector('p')?.textContent).toBe(shortText);
      expect(onEllipsis).not.toHaveBeenCalled();
    });
  });
});
