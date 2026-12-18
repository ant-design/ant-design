import scrollInFrame from '../hooks/scrollInFrame';
import type { ScrollOptions } from '../interface';

// https://github.com/ant-design/ant-design/issues/30048
describe('Form.scrollInFrame', () => {
  let iframe: HTMLIFrameElement;
  let doc: Document;
  let win: Window;

  beforeEach(() => {
    iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    doc = iframe.contentDocument!;
    win = iframe.contentWindow!;
  });

  afterEach(() => {
    iframe.remove();
  });

  /** Same defaults as `form.scrollToField`. */
  const scroll = (node: Element, options: ScrollOptions = {}) =>
    scrollInFrame(node, win, { scrollMode: 'if-needed', block: 'nearest', ...options });

  const createField = (parent: Element = doc.body) => {
    const field = doc.createElement('input');
    parent.appendChild(field);
    return field;
  };

  const createScroller = (style: Partial<CSSStyleDeclaration> = {}, parent: Element = doc.body) => {
    const scroller = doc.createElement('div');
    Object.assign(scroller.style, { overflow: 'auto' }, style);
    parent.appendChild(scroller);
    return scroller;
  };

  const mockBox = (element: Element, metrics: Record<string, number>, rect: DOMRect) => {
    Object.defineProperties(
      element,
      Object.fromEntries(Object.entries(metrics).map(([key, value]) => [key, { value }])),
    );
    return jest.spyOn(element, 'getBoundingClientRect').mockReturnValue(rect);
  };

  const measure = (field: Element, rect: DOMRect) =>
    jest.spyOn(field, 'getBoundingClientRect').mockReturnValue(rect);

  it('should scroll the iframe viewport', () => {
    const viewportScroll = jest.fn();
    doc.documentElement.scroll = viewportScroll;
    const field = createField();
    measure(field, new DOMRect(10, 900, 80, 20));

    scroll(field, { block: 'start', behavior: 'smooth' });
    expect(viewportScroll).toHaveBeenCalledWith({ top: 900, left: 0, behavior: 'smooth' });
  });

  it('should honor a scroll boundary and custom behavior', () => {
    const viewportScroll = jest.fn();
    doc.documentElement.scroll = viewportScroll;
    const boundary = createScroller();
    const field = createField(boundary);
    const boundaryScroll = jest.fn();
    boundary.scroll = boundaryScroll;
    mockBox(
      boundary,
      {
        clientHeight: 100,
        clientWidth: 100,
        offsetHeight: 100,
        offsetWidth: 100,
        scrollHeight: 500,
        scrollWidth: 100,
      },
      new DOMRect(0, 0, 100, 100),
    );
    const measureField = measure(field, new DOMRect(0, 200, 50, 20));
    const behavior = jest.fn();
    const shouldContinue = jest.fn((element: Element) => element !== boundary);

    scroll(field, { block: 'start', boundary, behavior });
    expect(behavior).toHaveBeenLastCalledWith([{ el: boundary, top: 200, left: 0 }]);
    scroll(field, { block: 'start', boundary: shouldContinue, behavior });
    expect(shouldContinue).toHaveBeenLastCalledWith(boundary);
    expect(behavior).toHaveBeenCalledTimes(2);
    expect(behavior).toHaveBeenLastCalledWith([{ el: boundary, top: 200, left: 0 }]);
    expect(boundaryScroll).not.toHaveBeenCalled();
    expect(viewportScroll).not.toHaveBeenCalled();

    scroll(field, { block: 'start', boundary });
    expect(boundaryScroll).toHaveBeenCalledWith({ top: 200, left: 0, behavior: undefined });
    expect(viewportScroll).not.toHaveBeenCalled();

    measureField.mockReturnValue(new DOMRect(0, 25, 50, 20));
    scroll(field, { block: 'start', boundary, behavior });
    expect(behavior).toHaveBeenLastCalledWith([]);
    scroll(field, { block: 'start', boundary, behavior, scrollMode: 'always' });
    expect(behavior).toHaveBeenLastCalledWith([{ el: boundary, top: 25, left: 0 }]);
  });

  it.each(['container', 'viewport'])('should scroll left in an RTL %s', (target) => {
    const isViewport = target === 'viewport';
    const root = doc.documentElement;
    if (isViewport) {
      root.style.direction = 'rtl';
      Object.defineProperty(win, 'innerWidth', { value: 100 });
    }
    const container = createScroller({ direction: 'rtl' });
    const field = createField(container);
    const scroller = isViewport ? root : container;
    const scrollerScroll = jest.fn();
    scroller.scroll = scrollerScroll;
    mockBox(
      scroller,
      { clientHeight: 100, clientWidth: 100, scrollWidth: 300 },
      new DOMRect(0, 0, 100, 100),
    );
    const measureField = measure(field, new DOMRect(-150, 20, 50, 20));
    const behavior = jest.fn();

    scroll(field, { boundary: scroller, behavior });
    expect(behavior).toHaveBeenCalledWith([{ el: scroller, top: 0, left: -150 }]);

    measureField.mockReturnValue(new DOMRect(-250, 20, 50, 20));
    scroll(field, { boundary: scroller });
    expect(scrollerScroll).toHaveBeenCalledWith({ top: 0, left: -200, behavior: undefined });
  });

  it.each([
    {
      name: 'inline start in RTL',
      style: { direction: 'rtl' },
      options: { inline: 'start' },
      left: -170,
    },
    {
      name: 'inline end in RTL',
      style: { direction: 'rtl' },
      options: { inline: 'end' },
      left: -120,
    },
    {
      name: 'block start in vertical-rl',
      style: { writingMode: 'vertical-rl' },
      options: { block: 'start', inline: 'nearest' },
      left: -170,
    },
    {
      name: 'block end in vertical-rl',
      style: { writingMode: 'vertical-rl' },
      options: { block: 'end', inline: 'nearest' },
      left: -120,
    },
  ] as const)('should align logical edges for $name', ({ style, options, left }) => {
    const scroller = createScroller(style);
    const field = createField(scroller);
    mockBox(
      scroller,
      { clientHeight: 100, clientWidth: 100, scrollWidth: 300 },
      new DOMRect(0, 0, 100, 100),
    );
    // Field spans x -120..-70, left of the scrollport
    measure(field, new DOMRect(-120, 20, 50, 20));
    const behavior = jest.fn();

    scroll(field, { ...options, boundary: scroller, behavior });
    expect(behavior).toHaveBeenCalledWith([{ el: scroller, top: 0, left }]);
  });

  it('should read the viewport direction from body', () => {
    const root = doc.documentElement;
    // <html> stays LTR; RTL on <body> propagates to the viewport
    doc.body.style.direction = 'rtl';
    Object.defineProperty(win, 'innerWidth', { value: 100 });
    const field = createField();
    mockBox(root, { clientHeight: 100, clientWidth: 100, scrollWidth: 300 }, new DOMRect());
    measure(field, new DOMRect(-120, 20, 50, 20));
    const behavior = jest.fn();

    scroll(field, { inline: 'start', behavior });
    expect(behavior).toHaveBeenCalledWith([{ el: root, top: 0, left: -170 }]);
  });

  it.each([
    {
      scenario: 'an outer container clips a field visible in an inner container',
      innerTop: 120,
      fieldTop: 130,
      outerScrollable: true,
      expected: [{ container: 'outer', top: 50 }],
    },
    {
      scenario: 'an inner scroll moves the field outside the viewport',
      innerTop: 581,
      fieldTop: 580,
      outerScrollable: false,
      expected: [
        { container: 'inner', top: 399 },
        { container: 'viewport', top: 1 },
      ],
    },
    {
      scenario: 'an inner scroll brings the field inside the viewport',
      innerTop: 480,
      fieldTop: 590,
      outerScrollable: false,
      expected: [{ container: 'inner', top: 430 }],
    },
  ])(
    'should scroll only as needed when $scenario',
    ({ innerTop, fieldTop, outerScrollable, expected }) => {
      Object.defineProperty(win, 'innerHeight', { value: 600 });
      const outer = createScroller({ overflow: outerScrollable ? 'auto' : 'visible' });
      outer.id = 'outer';
      const inner = createScroller({}, outer);
      inner.id = 'inner';
      const field = createField(inner);
      for (const [container, top] of [
        [outer, 0],
        [inner, innerTop],
      ] as const) {
        mockBox(
          container,
          { clientHeight: 100, clientWidth: 100, scrollHeight: 800 },
          new DOMRect(0, top, 100, 100),
        );
      }
      inner.scrollTop = 400;
      measure(field, new DOMRect(0, fieldTop, 50, 20));
      const behavior = jest.fn((actions: { el: Element; top: number }[]) =>
        actions.map(({ el, top }) => ({ container: el.id || 'viewport', top })),
      );

      scroll(field, { behavior });

      expect(behavior).toHaveReturnedWith(expected);
    },
  );
});
