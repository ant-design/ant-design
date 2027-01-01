import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';

import Typography from '..';
import {
  act,
  fireEvent,
  render,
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
  let textOverflowSpy: ReturnType<typeof spyElementPrototypes> | undefined;

  // Native css ellipsis: only the text wrapper overflows, the actions sit beside it
  const mockTextWrapperOverflow = () => {
    textOverflowSpy = spyElementPrototypes(HTMLElement, {
      getBoundingClientRect() {
        const ele = this as unknown as HTMLElement;
        if (ele.classList.contains('ant-typography-css-ellipsis-content-measure')) {
          const left = ele.parentElement?.classList.contains('ant-typography-ellipsis-content')
            ? 200
            : 50;
          return { left, right: left, top: 0, bottom: 22 };
        }
        return { left: 0, right: 100, top: 0, bottom: 22 };
      },
    });
  };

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
    textOverflowSpy?.mockRestore();
    textOverflowSpy = undefined;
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
      // `onEllipsis` keeps it on the JS ellipsis path
      <Base ellipsis={{ onEllipsis: () => {} }} component="p" ref={ref}>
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

    // https://github.com/ant-design/ant-design/issues/54411
    it('keeps single line edit and copy beside css ellipsis', () => {
      const { container } = render(
        <Base ellipsis component="p" copyable editable>
          {fullStr}
        </Base>,
      );

      const typography = container.querySelector('.ant-typography')!;
      // The root keeps the JS-path layout, with a marker that lets it shrink in a parent flex
      expect(typography).not.toHaveClass('ant-typography-ellipsis-single-line');
      expect(typography).toHaveClass('ant-typography-ellipsis-with-actions');

      // CSS keeps the full text instead of slicing it
      const content = typography.querySelector('.ant-typography-ellipsis-content')!;
      expect(content.textContent).toBe(fullStr);
      expect(content.nextElementSibling).toHaveClass('ant-typography-actions');
      expect(content.parentElement).toHaveClass('ant-typography-ellipsis-wrap');
      expect(content.parentElement!.parentElement).toBe(typography);
    });

    it('keeps start placement actions before the css ellipsis text', () => {
      const { container } = render(
        <Base ellipsis component="p" copyable actions={{ placement: 'start' }}>
          {fullStr}
        </Base>,
      );

      const content = container.querySelector('.ant-typography-ellipsis-content')!;
      expect(content.previousElementSibling).toHaveClass('ant-typography-actions');
      expect(content.nextElementSibling).toBeNull();
    });

    it('still measures multiple lines with actions in JS', () => {
      const { container } = render(
        <Base ellipsis={{ rows: 2 }} component="p" copyable>
          {fullStr}
        </Base>,
      );

      expect(container.querySelector('.ant-typography-ellipsis-wrap')).toBeFalsy();
      expect(container.querySelector('.ant-typography-ellipsis-multiple-line')).toBeFalsy();
    });

    it('still uses JS ellipsis for a single line with suffix and copy', () => {
      const suffix = 'suffix';
      const { container } = render(
        <Base ellipsis={{ suffix }} component="p" copyable>
          {fullStr}
        </Base>,
      );

      expect(container.querySelector('.ant-typography-ellipsis-wrap')).toBeFalsy();
      expect(container.textContent).toContain(suffix);
    });

    it('still uses JS ellipsis for a single line with expandable and copy', () => {
      const { container } = render(
        <Base ellipsis={{ expandable: true }} component="p" copyable>
          {fullStr}
        </Base>,
      );

      expect(container.querySelector('.ant-typography-ellipsis-wrap')).toBeFalsy();
    });

    it('still uses JS ellipsis for decorations with actions', () => {
      const decorations = ['strong', 'underline', 'delete', 'code', 'mark', 'keyboard', 'italic'];
      const { container } = render(
        <>
          {decorations.map((key) => (
            <Base key={key} ellipsis component="p" copyable {...{ [key]: true }}>
              {fullStr}
            </Base>
          ))}
        </>,
      );

      // Decorations keep the same DOM and styles as before
      container.querySelectorAll('.ant-typography').forEach((typography) => {
        expect(typography).not.toHaveClass('ant-typography-ellipsis-with-actions');
        expect(typography.querySelector('.ant-typography-ellipsis-wrap')).toBeFalsy();
      });
    });

    it('leaves the root layout to the user', () => {
      const { container } = render(
        <Base
          ellipsis
          component="p"
          copyable
          style={{ textAlign: 'right' }}
          styles={{ root: { display: 'block', justifyContent: 'center' } }}
        >
          {fullStr}
        </Base>,
      );

      const typography = container.querySelector<HTMLElement>('.ant-typography')!;
      expect(typography.querySelector('.ant-typography-ellipsis-wrap')).toBeTruthy();
      // User styles stay untouched
      expect(typography.style.display).toBe('block');
      expect(typography.style.textAlign).toBe('right');
      expect(typography.style.justifyContent).toBe('center');
    });

    it('measures the multiple line layout after switching from a single line', async () => {
      const ref = React.createRef<HTMLElement>();
      const { container, rerender } = render(
        <Base ellipsis component="p" copyable ref={ref}>
          {fullStr}
        </Base>,
      );
      expect(container.querySelector('.ant-typography-ellipsis-wrap')).toBeTruthy();

      // Only the layout change refreshes the measured content
      rerender(
        <Base ellipsis={{ rows: 2 }} component="p" copyable ref={ref}>
          {fullStr}
        </Base>,
      );
      triggerResize(ref.current!);
      await waitFakeTimer();

      expect(container.querySelector('.ant-typography-ellipsis-wrap')).toBeFalsy();
      expect(container.querySelector('p')?.textContent).toBe('Bamboo is Little Light Bamboo is Litt...');
    });

    it('keeps forced line breaks inside the clipped text', () => {
      const { container } = render(
        <Base ellipsis component="p" copyable>
          first
          <br />
          second
        </Base>,
      );

      // Clamp `<br />` to one line too
      const content = container.querySelector('.ant-typography-ellipsis-content')!;
      expect(content.querySelector('br')).toBeTruthy();
      expect(content.nextElementSibling).toHaveClass('ant-typography-actions');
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
    mockTextWrapperOverflow();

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
    mockTextWrapperOverflow();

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
});
