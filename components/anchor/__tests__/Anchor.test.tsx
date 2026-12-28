import React, { useState } from 'react';
import { warning } from '@rc-component/util';
import scrollIntoView from 'scroll-into-view-if-needed';

import Anchor from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import Button from '../../button';
import type { AnchorDirection } from '../Anchor';

const { resetWarned } = warning;

const { Link } = Anchor;

function createDiv() {
  const root = document.createElement('div');
  document.body.appendChild(root);
  return root;
}

let idCounter = 0;
const getHashUrl = () => `Anchor-API-${idCounter++}`;

jest.mock('scroll-into-view-if-needed', () => jest.fn());
describe('Anchor Render', () => {
  const originalMatchMedia = window.matchMedia;
  mountTest(Anchor);
  rtlTest(Anchor);
  const getBoundingClientRectMock = jest.spyOn(
    HTMLHeadingElement.prototype,
    'getBoundingClientRect',
  );
  const getClientRectsMock = jest.spyOn(HTMLHeadingElement.prototype, 'getClientRects');
  const scrollToSpy = jest.spyOn(window, 'scrollTo');

  beforeAll(() => {
    jest.useFakeTimers();
    getBoundingClientRectMock.mockReturnValue({
      width: 100,
      height: 100,
      top: 1000,
    } as DOMRect);
    getClientRectsMock.mockReturnValue([1] as unknown as DOMRectList);
  });

  beforeEach(() => {
    jest.useFakeTimers();
    scrollToSpy.mockClear();
    jest.mocked(scrollIntoView).mockClear();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  afterAll(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    getBoundingClientRectMock.mockRestore();
    getClientRectsMock.mockRestore();
    scrollToSpy.mockRestore();
  });

  it('renders items correctly', () => {
    const { container, asFragment } = render(
      <Anchor
        items={[
          {
            key: '1',
            href: '#anchor-demo-basic',
            title: 'Item Basic Demo',
          },
          {
            key: '2',
            href: '#anchor-demo-static',
            title: 'Static demo',
          },
          {
            key: '3',
            href: '#api',
            title: 'API',
            children: [
              {
                key: '4',
                href: '#anchor-props',
                title: 'Anchor Props',
                children: [
                  {
                    key: '5',
                    href: '#link-props',
                    title: 'Link Props',
                  },
                ],
              },
            ],
          },
        ]}
      />,
    );
    expect(container.querySelectorAll<HTMLElement>('.ant-anchor .ant-anchor-link').length).toBe(5);
    const linkTitles = Array.from(container.querySelector('.ant-anchor')?.childNodes ?? []).map(
      (n) => (n as HTMLElement).querySelector<HTMLAnchorElement>('.ant-anchor-link-title'),
    );
    expect(linkTitles[1]?.href).toContain('#anchor-demo-basic');
    expect(linkTitles[2]?.href).toContain('#anchor-demo-static');
    expect(linkTitles[3]?.href).toContain('#api');
    expect(
      container.querySelector<HTMLAnchorElement>(
        '.ant-anchor .ant-anchor-link .ant-anchor-link .ant-anchor-link-title',
      )?.href,
    ).toContain('#anchor-props');
    expect(
      container.querySelector<HTMLAnchorElement>(
        '.ant-anchor .ant-anchor-link .ant-anchor-link .ant-anchor-link .ant-anchor-link-title',
      )?.href,
    ).toContain('#link-props');
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('renders items correctly#horizontal', () => {
    const { container, asFragment } = render(
      <Anchor
        items={[
          { key: '1', href: '#anchor-demo-basic', title: 'Item Basic Demo' },
          { key: '2', href: '#anchor-demo-static', title: 'Static demo' },
          { key: '3', href: '#api', title: 'API' },
        ]}
      />,
    );
    expect(container.querySelectorAll<HTMLElement>('.ant-anchor .ant-anchor-link').length).toBe(3);
    const linkTitles = Array.from(container.querySelector('.ant-anchor')?.childNodes ?? []).map(
      (n) => (n as HTMLElement).querySelector<HTMLAnchorElement>('.ant-anchor-link-title'),
    );
    expect(linkTitles[1]?.href).toContain('#anchor-demo-basic');
    expect(linkTitles[2]?.href).toContain('#anchor-demo-static');
    expect(linkTitles[3]?.href).toContain('#api');
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('render items and ignore jsx children', () => {
    const { container, asFragment } = render(
      <Anchor
        items={[
          {
            key: '1',
            href: '#anchor-demo-basic',
            title: 'Item Basic Demo',
          },
        ]}
      >
        <Link href="#api" title="API" />
      </Anchor>,
    );
    expect(container.querySelectorAll('.ant-anchor .ant-anchor-link').length).toBe(1);
    expect(
      (container.querySelector('.ant-anchor .ant-anchor-link-title') as HTMLAnchorElement).href,
    ).toContain('#anchor-demo-basic');
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it('actives the target when clicking a link', async () => {
    const hash = getHashUrl();
    const { container } = render(
      <Anchor
        prefixCls="ant-anchor"
        direction="horizontal"
        items={[
          {
            key: hash,
            title: hash,
            href: `http://www.example.com/#${hash}`,
          },
        ]}
      />,
    );
    const link = container.querySelector(`a[href="http://www.example.com/#${hash}"]`)!;
    fireEvent.click(link);
    await waitFakeTimer();
    expect(link).toHaveClass('ant-anchor-link-title-active');
  });

  it.each(['items', 'children'])('scrolls to a hash route using %s', async (api) => {
    const href = '/#/faq?locale=en#Q1';
    const { getByRole } = render(
      <>
        <h1 id="/faq?locale=en#Q1">Section</h1>
        {api === 'items' ? (
          <Anchor items={[{ key: 'Q1', title: 'Q1', href }]} />
        ) : (
          <Anchor>
            <Link href={href} title="Q1" />
          </Anchor>
        )}
      </>,
    );
    fireEvent.click(getByRole('link', { name: 'Q1' }));
    await waitFakeTimer(500, 1);
    expect(scrollToSpy).toHaveBeenLastCalledWith(0, 1000);
  });

  it.each([true, false])(
    'respects reduced motion preference (%s) when scrolling to a link',
    async (reducedMotion) => {
      const mediaQuery = Object.assign(new EventTarget(), {
        media: '(prefers-reduced-motion: reduce)',
        matches: !reducedMotion,
      }) as MediaQueryList;
      window.matchMedia = jest.fn((query) =>
        query === mediaQuery.media ? mediaQuery : originalMatchMedia(query),
      );
      const hash = getHashUrl();
      const root = createDiv();
      render(<h1 id={hash}>Section</h1>, { container: root });
      const { container } = render(
        <Anchor
          affix={false}
          getContainer={() => root}
          targetOffset={100}
          items={[{ key: hash, href: `#${hash}`, title: hash }]}
        />,
      );
      act(() => {
        Object.assign(mediaQuery, { matches: reducedMotion });
        mediaQuery.dispatchEvent(Object.assign(new Event('change'), { matches: reducedMotion }));
      });

      fireEvent.click(container.querySelector<HTMLAnchorElement>(`a[href="#${hash}"]`)!);
      expect(root.scrollTop).toBe(reducedMotion ? 900 : 0);
      await waitFakeTimer();
      expect(root.scrollTop).toBe(900);
    },
  );

  it('handleScroll should not be triggered when scrolling caused by clicking a link', async () => {
    const hash1 = getHashUrl();
    const hash2 = getHashUrl();
    const root = createDiv();
    const onChange = jest.fn();
    render(
      <div>
        <div id={hash1}>Hello</div>
        <div id={hash2}>World</div>
      </div>,
      { container: root },
    );
    const { container } = render(
      <Anchor
        onChange={onChange}
        items={[
          { key: hash1, href: `#${hash1}`, title: hash1 },
          { key: hash2, href: `#${hash2}`, title: hash2 },
        ]}
      />,
    );
    onChange.mockClear();

    const link = container.querySelector(`a[href="#${hash2}"]`)!;
    // this will trigger 1 onChange
    fireEvent.click(link);
    // smooth scroll caused by clicking needs time to finish.
    // we scroll the window before it finish, the scroll listener should not be triggered,
    fireEvent.scroll(window);

    await waitFakeTimer();
    // if the scroll listener is triggered, we will get 2 onChange, now we expect only 1.
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('should update DOM when children are unmounted', () => {
    const hash = getHashUrl();
    const { container, rerender } = render(
      <Anchor items={[{ key: hash, href: `#${hash}`, title: hash }]} />,
    );

    expect(container.querySelectorAll('.ant-anchor-link-title')).toHaveLength(1);
    expect(container.querySelector('.ant-anchor-link-title')).toHaveAttribute('href', `#${hash}`);

    rerender(<Anchor />);
    expect(container.querySelector('.ant-anchor-link-title')).toBeFalsy();
  });

  it('should update DOM when link href is changed', async () => {
    const hash = getHashUrl();
    function AnchorUpdate({ href }: { href: string }) {
      return <Anchor items={[{ key: hash, href, title: hash }]} />;
    }
    const { container, rerender } = render(<AnchorUpdate href={`#${hash}`} />);

    expect(container.querySelector(`a[href="#${hash}"]`)).toBeTruthy();
    rerender(<AnchorUpdate href={`#${hash}_1`} />);
    expect(container.querySelector(`a[href="#${hash}_1"]`)).toBeTruthy();
  });

  it('scrolls without updating history when the click is prevented', async () => {
    const hash = getHashUrl();
    const pushStateSpy = jest.spyOn(window.history, 'pushState').mockClear();
    const replaceStateSpy = jest.spyOn(window.history, 'replaceState').mockClear();
    try {
      const { getByText } = render(
        <>
          <h1 id={hash}>Section</h1>
          <Anchor
            items={[{ key: hash, href: `#${hash}`, title: hash }]}
            onClick={(event) => event.preventDefault()}
          />
        </>,
      );
      fireEvent.click(getByText(hash));
      await waitFakeTimer();

      expect(scrollToSpy).toHaveBeenLastCalledWith(0, 1000);
      expect(pushStateSpy).not.toHaveBeenCalled();
      expect(replaceStateSpy).not.toHaveBeenCalled();
    } finally {
      pushStateSpy.mockRestore();
      replaceStateSpy.mockRestore();
    }
  });

  it.each([
    ['vertical', 'standard'],
    // https://github.com/ant-design/ant-design/issues/31941
    ['vertical', 'spaces in hash'],
    ['vertical', 'zero size'],
    ['horizontal', 'standard'],
  ] as const)('applies scroll offsets in %s mode with %s', async (direction, scenario) => {
    const hash = getHashUrl() + (scenario === 'spaces in hash' ? ' s p a c e s' : '');
    const { getByText } = render(<h1 id={hash}>Section</h1>);
    if (scenario === 'zero size') {
      getByText('Section').getBoundingClientRect = () => new DOMRect(0, 1000, 0, 0);
    }
    const items = [{ key: hash, href: `#${hash}`, title: hash }];
    const { getByRole, rerender } = render(<Anchor direction={direction} items={items} />);
    const clickLink = async (expectedTop: number) => {
      const link = getByRole('link');
      scrollToSpy.mockClear();
      fireEvent.click(link);
      await waitFakeTimer(500, 1);
      expect(scrollToSpy).toHaveBeenLastCalledWith(0, expectedTop);
    };

    await clickLink(1000);
    if (direction === 'horizontal') {
      expect(scrollIntoView).toHaveBeenCalledWith(getByRole('link'), expect.any(Object));
    }
    rerender(<Anchor direction={direction} items={items} offsetTop={100} />);
    await clickLink(900);
    rerender(<Anchor direction={direction} items={items} offsetTop={100} targetOffset={200} />);
    await clickLink(800);
  });

  // https://github.com/ant-design/ant-design/issues/45634
  it('targetOffset can be set per Anchor.Link and fallback to global', async () => {
    const hash = getHashUrl();

    const root = createDiv();
    render(<h1 id={hash}>Hello</h1>, { container: root });
    const { container } = render(
      <Anchor
        targetOffset={100}
        items={[
          { key: 'link1', href: `#${hash}`, title: 'Link 1', targetOffset: 50 },
          { key: 'link2', href: `#${hash}`, title: 'Link 2' },
        ]}
      />,
    );

    fireEvent.click(container.querySelector('a[title="Link 1"]')!);
    await waitFakeTimer(500, 1);
    expect(scrollToSpy).toHaveBeenLastCalledWith(0, 950);

    fireEvent.click(container.querySelector('a[title="Link 2"]')!);
    await waitFakeTimer(500, 1);
    expect(scrollToSpy).toHaveBeenLastCalledWith(0, 900);

    const { container: container3 } = render(
      <Anchor items={[{ key: 'link3', href: `#${hash}`, title: 'Link 3' }]} />,
    );
    fireEvent.click(container3.querySelector('a[title="Link 3"]')!);
    await waitFakeTimer(500, 1);
    expect(scrollToSpy).toHaveBeenLastCalledWith(0, 1000);
  });

  it('uses the link offset before the global offset when detecting the active link', () => {
    const hash1 = getHashUrl();
    const hash2 = getHashUrl();
    const { getByText } = render(
      <>
        <h1 id={hash1}>Section 1</h1>
        <h1 id={hash2}>Section 2</h1>
      </>,
    );
    let scrollTop = 0;
    getByText('Section 1').getBoundingClientRect = () => new DOMRect(0, 60 - scrollTop, 100, 100);
    getByText('Section 2').getBoundingClientRect = () => new DOMRect(0, 160 - scrollTop, 100, 100);

    const onChange = jest.fn();
    render(
      <Anchor
        targetOffset={100}
        onChange={onChange}
        items={[
          { key: hash1, href: `#${hash1}`, title: hash1, targetOffset: 50 },
          { key: hash2, href: `#${hash2}`, title: hash2 },
        ]}
      />,
    );

    // The first heading is within the global offset, but outside its own offset.
    expect(onChange).toHaveBeenLastCalledWith('');
    onChange.mockClear();

    scrollTop = 10;
    fireEvent.scroll(window);
    expect(onChange).toHaveBeenLastCalledWith(`#${hash1}`);

    scrollTop = 60;
    fireEvent.scroll(window);
    expect(onChange).toHaveBeenLastCalledWith(`#${hash2}`);
  });

  describe('same-href item registrations', () => {
    let headingTop = 0;

    const navigation = (
      hash: string,
      entries: { key: string; targetOffset?: number }[],
      onChange?: (href: string) => void,
      targetOffset = 0,
    ) => (
      <>
        <h1 id={hash}>Shared section</h1>
        <Anchor
          affix={false}
          targetOffset={targetOffset}
          onChange={onChange}
          items={entries.map((entry) => ({ ...entry, href: `#${hash}`, title: entry.key }))}
        />
      </>
    );

    beforeEach(() => {
      headingTop = 0;
      getBoundingClientRectMock.mockImplementation(() => new DOMRect(0, headingTop, 100, 20));
    });

    afterEach(() => {
      getBoundingClientRectMock.mockReturnValue(new DOMRect(0, 1000, 100, 100));
    });

    it('keeps a remaining item active after its matching item unmounts', () => {
      const hash = getHashUrl();
      const onChange = jest.fn();
      const view = render(navigation(hash, [{ key: 'First' }, { key: 'Second' }], onChange));
      expect(view.getByRole('link', { name: 'Second' })).toHaveClass(
        'ant-anchor-link-title-active',
      );
      onChange.mockClear();

      view.rerender(navigation(hash, [{ key: 'Second' }], onChange));
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Second' })).toHaveClass(
        'ant-anchor-link-title-active',
      );
      expect(onChange).not.toHaveBeenCalled();
    });

    it('keeps the last defined offset supplied by a remaining item', () => {
      const hash = getHashUrl();
      headingTop = 100;
      const view = render(
        navigation(hash, [
          { key: 'First', targetOffset: 120 },
          { key: 'Second', targetOffset: 150 },
          { key: 'Default' },
        ]),
      );

      view.rerender(navigation(hash, [{ key: 'First', targetOffset: 120 }, { key: 'Default' }]));
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'First' })).toHaveClass('ant-anchor-link-title-active');
    });

    it('removes the owning registration when other items share its offset', () => {
      const hash = getHashUrl();
      headingTop = 130;
      const view = render(
        navigation(hash, [
          { key: 'First', targetOffset: 120 },
          { key: 'Second', targetOffset: 150 },
          { key: 'Third', targetOffset: 120 },
        ]),
      );

      view.rerender(
        navigation(hash, [
          { key: 'Second', targetOffset: 150 },
          { key: 'Third', targetOffset: 120 },
        ]),
      );
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Third' })).not.toHaveClass(
        'ant-anchor-link-title-active',
      );
      headingTop = 120;
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Third' })).toHaveClass('ant-anchor-link-title-active');
    });

    it('uses the global offset when only a default-offset item remains', () => {
      const hash = getHashUrl();
      headingTop = 100;
      const view = render(
        navigation(hash, [{ key: 'First', targetOffset: 150 }, { key: 'Default' }], undefined, 20),
      );
      expect(view.getByRole('link', { name: 'Default' })).toHaveClass(
        'ant-anchor-link-title-active',
      );

      view.rerender(navigation(hash, [{ key: 'Default' }], undefined, 20));
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Default' })).not.toHaveClass(
        'ant-anchor-link-title-active',
      );
      headingTop = 20;
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Default' })).toHaveClass(
        'ant-anchor-link-title-active',
      );
    });

    it('uses a default-offset item after an owning offset changes', () => {
      const hash = getHashUrl();
      headingTop = 100;
      const view = render(
        navigation(hash, [{ key: 'First', targetOffset: 150 }, { key: 'Default' }]),
      );

      view.rerender(navigation(hash, [{ key: 'First', targetOffset: 120 }, { key: 'Default' }]));
      fireEvent.scroll(window);
      expect(view.getByRole('link', { name: 'Default' })).toHaveClass(
        'ant-anchor-link-title-active',
      );
    });

    it('unregisters a target when its last item unmounts', () => {
      const hash = getHashUrl();
      const onChange = jest.fn();
      const view = render(navigation(hash, [{ key: 'First' }, { key: 'Second' }], onChange));
      onChange.mockClear();

      view.rerender(navigation(hash, [], onChange));
      fireEvent.scroll(window);
      expect(view.queryAllByRole('link')).toHaveLength(0);
      expect(onChange).toHaveBeenLastCalledWith('');
    });
  });

  describe('same-href registration feedback', () => {
    let headingTop = 0;
    const getContainer = () => window;

    beforeEach(() => {
      headingTop = 0;
      getBoundingClientRectMock.mockImplementation(() => new DOMRect(0, headingTop, 100, 20));
    });

    afterEach(() => {
      getBoundingClientRectMock.mockReturnValue(new DOMRect(0, 1000, 100, 100));
    });

    it('remeasures the ink for a remaining horizontal item with the same href', () => {
      const clientWidthMock = jest
        .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
        .mockImplementation(function (this: HTMLElement) {
          return this.textContent === 'Long first title' ? 160 : 40;
        });
      const addEventListenerMock = jest.spyOn(window, 'addEventListener');
      const removeEventListenerMock = jest.spyOn(window, 'removeEventListener');
      const activeScrollListeners = () =>
        addEventListenerMock.mock.calls.filter(([event]) => event === 'scroll').length -
        removeEventListenerMock.mock.calls.filter(([event]) => event === 'scroll').length;
      try {
        const hash = getHashUrl();
        const onChange = jest.fn();
        const navigation = (first: boolean) => (
          <>
            <h1 id={hash}>Shared section</h1>
            <Anchor
              affix={false}
              direction="horizontal"
              getContainer={getContainer}
              onChange={onChange}
              items={[
                ...(first ? [{ key: 'first', href: `#${hash}`, title: 'Long first title' }] : []),
                { key: 'remaining', href: `#${hash}`, title: 'Short' },
              ]}
            />
          </>
        );
        const view = render(navigation(true));
        const indicator = view.container.querySelector<HTMLElement>('.ant-anchor-ink')!;
        expect(indicator.style.width).toBe('160px');
        expect(activeScrollListeners()).toBe(1);
        onChange.mockClear();

        view.rerender(navigation(false));
        expect(view.getByRole('link', { name: 'Short' })).toHaveClass(
          'ant-anchor-link-title-active',
        );
        expect(indicator.style.width).toBe('40px');
        expect(onChange).not.toHaveBeenCalled();
        expect(activeScrollListeners()).toBe(1);

        view.unmount();
        expect(activeScrollListeners()).toBe(0);
      } finally {
        clientWidthMock.mockRestore();
        addEventListenerMock.mockRestore();
        removeEventListenerMock.mockRestore();
      }
    });

    it.each([undefined, 40])(
      'recalculates the active item after shared cleanup with remaining offset %s',
      (remainingOffset) => {
        const hash = getHashUrl();
        headingTop = 100;
        const onChange = jest.fn();
        const navigation = (first: boolean) => (
          <>
            <h1 id={hash}>Shared section</h1>
            <Anchor
              affix={false}
              targetOffset={20}
              getContainer={getContainer}
              onChange={onChange}
              items={[
                {
                  key: 'remaining',
                  href: `#${hash}`,
                  title: 'Remaining',
                  targetOffset: remainingOffset,
                },
                ...(first
                  ? [{ key: 'first', href: `#${hash}`, title: 'Offset owner', targetOffset: 150 }]
                  : []),
              ]}
            />
          </>
        );
        const view = render(navigation(true));
        expect(view.getByRole('link', { name: 'Remaining' })).toHaveClass(
          'ant-anchor-link-title-active',
        );
        onChange.mockClear();

        view.rerender(navigation(false));
        expect(view.getByRole('link', { name: 'Remaining' })).not.toHaveClass(
          'ant-anchor-link-title-active',
        );
        expect(onChange).toHaveBeenLastCalledWith('');

        headingTop = remainingOffset ?? 20;
        fireEvent.scroll(window);
        expect(view.getByRole('link', { name: 'Remaining' })).toHaveClass(
          'ant-anchor-link-title-active',
        );
        expect(onChange).toHaveBeenLastCalledWith(`#${hash}`);
      },
    );
  });

  it('onClick event', () => {
    const hash = getHashUrl();
    let event;
    let link;
    const handleClick = (
      e: React.MouseEvent<HTMLElement>,
      _link: { title: React.ReactNode; href: string },
    ) => {
      event = e;
      link = _link;
    };

    const href = `#${hash}`;
    const title = hash;
    const { container } = render(
      <Anchor onClick={handleClick} items={[{ key: hash, href, title }]} />,
    );

    fireEvent.click(container.querySelector(`a[href="${href}"]`)!);
    expect(event).not.toBe(undefined);
    expect(link).toEqual({ href, title });
  });

  it('replaces item href in browser history (hash href)', () => {
    const hash = getHashUrl();

    const href = `#${hash}`;
    const title = hash;
    const { container } = render(<Anchor replace items={[{ key: hash, href, title }]} />);

    const replaceStateSpy = jest.spyOn(window.history, 'replaceState').mockImplementation(() => {});
    fireEvent.click(container.querySelector(`a[href="${href}"]`)!);
    expect(window.history.replaceState).toHaveBeenCalledWith(null, '', href);
    replaceStateSpy.mockRestore();
  });

  it('replaces item href in browser history (external href)', () => {
    const replaceStateSpy = jest.spyOn(window.history, 'replaceState').mockImplementation(() => {});
    const pushStateSpy = jest.spyOn(window.history, 'pushState').mockImplementation(() => {});
    const hash = getHashUrl();
    const href = `http://www.example.com/#${hash}`;
    const title = hash;
    const { container } = render(<Anchor replace items={[{ key: hash, href, title }]} />);
    fireEvent.click(container.querySelector(`a[href="${href}"]`)!);
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(pushStateSpy).not.toHaveBeenCalled();
    replaceStateSpy.mockRestore();
    pushStateSpy.mockRestore();
  });

  it('onChange event', () => {
    const hash1 = getHashUrl();
    const hash2 = getHashUrl();
    const onChange = jest.fn();
    const { container } = render(
      <Anchor
        onChange={onChange}
        items={[
          {
            key: hash1,
            href: `#${hash1}`,
            title: hash1,
          },
          {
            key: hash2,
            href: `#${hash2}`,
            title: hash2,
          },
        ]}
      />,
    );

    expect(onChange).toHaveBeenCalledTimes(1);
    fireEvent.click(container.querySelector(`a[href="#${hash2}"]`)!);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(`#${hash2}`);
  });

  it('should be used the latest onChange method', () => {
    const hash1 = getHashUrl();
    const hash2 = getHashUrl();

    const beforeFn = jest.fn();
    const afterFn = jest.fn();

    const Demo: React.FC = () => {
      const [trigger, setTrigger] = useState(false);
      const onChange = trigger ? afterFn : beforeFn;

      return (
        <>
          <Button className="test-button" onClick={() => setTrigger(true)} />
          <Anchor
            onChange={onChange}
            items={[
              {
                key: hash1,
                href: `#${hash1}`,
                title: hash1,
              },
              {
                key: hash2,
                href: `#${hash2}`,
                title: hash2,
              },
            ]}
          />
        </>
      );
    };

    const { container } = render(<Demo />);
    expect(beforeFn).toHaveBeenCalled();
    expect(afterFn).not.toHaveBeenCalled();

    beforeFn.mockClear();
    afterFn.mockClear();

    fireEvent.click(container.querySelector('.test-button')!);
    fireEvent.click(container.querySelector(`a[href="#${hash2}"]`)!);

    expect(beforeFn).not.toHaveBeenCalled();
    expect(afterFn).toHaveBeenCalled();
  });

  it('handles invalid hash correctly', () => {
    const { container } = render(
      <Anchor items={[{ key: 'title', href: 'nonexistent', title: 'title' }]} />,
    );

    const link = container.querySelector(`a[href="nonexistent"]`)!;
    fireEvent.click(link);
    expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe('title');
  });

  it('scrolls the configured container relative to its own position', async () => {
    const hash = getHashUrl();
    const { container: root } = render(<h1 id={hash}>Hello</h1>);
    root.getBoundingClientRect = () => new DOMRect(0, 100, 400, 300);
    const getContainer = () => root;
    const anchor = (offsetTop?: number, targetOffset?: number) => (
      <Anchor getContainer={getContainer} offsetTop={offsetTop} targetOffset={targetOffset}>
        <Link href={`#${hash}`} title={hash} />
      </Anchor>
    );
    const { getByRole, rerender } = render(anchor());
    const clickLink = async (expectedTop: number) => {
      root.scrollTop = 50;
      fireEvent.click(getByRole('link'));
      await waitFakeTimer(500, 1);
      expect(root.scrollTop).toBe(expectedTop);
    };

    // The heading is 900px below the container top before applying offsets.
    await clickLink(950);
    rerender(anchor(100));
    await clickLink(850);
    rerender(anchor(100, 200));
    await clickLink(750);
    expect(scrollToSpy).not.toHaveBeenCalled();
  });

  describe('getCurrentAnchor', () => {
    it('getCurrentAnchor prop', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const getCurrentAnchor = () => `#${hash2}`;
      const { container } = render(
        <Anchor
          getCurrentAnchor={getCurrentAnchor}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />,
      );

      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash2);
    });

    // https://github.com/ant-design/ant-design/issues/30584
    it('should trigger onChange when have getCurrentAnchor', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const onChange = jest.fn();
      const { container } = render(
        <Anchor
          onChange={onChange}
          getCurrentAnchor={() => hash1}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />,
      );

      // Should be 2 times:
      // 1. ''
      // 2. hash1 (Since `getCurrentAnchor` still return same hash)
      const calledTimes = onChange.mock.calls.length;
      fireEvent.click(container.querySelector(`a[href="#${hash2}"]`)!);
      expect(onChange).toHaveBeenCalledTimes(calledTimes + 1);
      expect(onChange).toHaveBeenLastCalledWith(`#${hash2}`);
    });

    it('should trigger onChange when a raw link matches the mapped active link', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const onChange = jest.fn();
      const { container } = render(
        <Anchor
          onChange={onChange}
          getCurrentAnchor={(link) => (link === `#${hash1}` ? `#${hash2}` : link)}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />,
      );

      fireEvent.click(container.querySelector(`a[href="#${hash1}"]`)!);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash2);
      expect(onChange).toHaveBeenLastCalledWith(`#${hash1}`);
      onChange.mockClear();
      fireEvent.click(container.querySelector(`a[href="#${hash2}"]`)!);
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(`#${hash2}`);
    });

    it('should not trigger onChange repeatedly when scrolling with getCurrentAnchor', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const onChange = jest.fn();
      const getCurrentAnchor = jest.fn(() => `#${hash2}`);
      render(
        <Anchor
          onChange={onChange}
          getCurrentAnchor={getCurrentAnchor}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />,
      );

      onChange.mockClear();
      getCurrentAnchor.mockClear();
      fireEvent.scroll(window);
      fireEvent.scroll(window);
      expect(getCurrentAnchor).toHaveBeenCalledTimes(2);
      expect(onChange).not.toHaveBeenCalled();
    });

    // https://github.com/ant-design/ant-design/issues/34784
    it('getCurrentAnchor have default link as argument', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const getCurrentAnchor = jest.fn();
      const { container } = render(
        <Anchor
          getCurrentAnchor={getCurrentAnchor}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />,
      );

      fireEvent.click(container.querySelector(`a[href="#${hash1}"]`)!);
      expect(getCurrentAnchor).toHaveBeenCalledWith(`#${hash1}`);
      fireEvent.click(container.querySelector(`a[href="#${hash2}"]`)!);
      expect(getCurrentAnchor).toHaveBeenCalledWith(`#${hash2}`);
    });

    // https://github.com/ant-design/ant-design/issues/37627
    it('should update active link when getCurrentAnchor changes', async () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const Demo: React.FC<{ current: string }> = ({ current }) => (
        <Anchor
          getCurrentAnchor={() => `#${current}`}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
          ]}
        />
      );
      const { container, rerender } = render(<Demo current={hash1} />);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash1);
      rerender(<Demo current={hash2} />);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash2);
    });

    it('should apply getCurrentAnchor once when it changes', () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const hash3 = getHashUrl();
      interface DemoProps {
        mappedLink: string;
      }

      const Demo: React.FC<DemoProps> = ({ mappedLink }) => (
        <Anchor
          getCurrentAnchor={(link) => {
            if (link === `#${hash1}`) {
              return `#${hash2}`;
            }
            if (link === `#${hash2}`) {
              return `#${mappedLink}`;
            }
            return link;
          }}
          items={[
            { key: hash1, href: `#${hash1}`, title: hash1 },
            { key: hash2, href: `#${hash2}`, title: hash2 },
            { key: hash3, href: `#${hash3}`, title: hash3 },
          ]}
        />
      );
      const { container, rerender } = render(<Demo mappedLink={hash2} />);
      fireEvent.click(container.querySelector(`a[href="#${hash1}"]`)!);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash2);

      rerender(<Demo mappedLink={hash3} />);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe(hash2);
    });

    it('should render correctly when href is null', () => {
      expect(() => {
        render(
          <Anchor items={[{ key: 'test', href: null as unknown as string, title: 'test' }]} />,
        );
        fireEvent.scroll(window || document);
      }).not.toThrow();
    });

    it('should repeat trigger when scrolling', () => {
      const getCurrentAnchor = jest.fn();
      render(
        <Anchor
          getCurrentAnchor={getCurrentAnchor}
          items={[{ key: 'test', href: null as unknown as string, title: 'test' }]}
        />,
      );

      for (let i = 0; i < 100; i += 1) {
        getCurrentAnchor.mockReset();
        fireEvent.scroll(window || document);
        expect(getCurrentAnchor).toHaveBeenCalled();
      }
    });
  });

  describe('horizontal anchor', () => {
    it('test direction prop', () => {
      const { container } = render(
        <Anchor
          direction="horizontal"
          items={[
            {
              key: '1',
              href: '#anchor-demo-basic',
              title: 'Item Basic Demo',
            },
            {
              key: '2',
              href: '#anchor-demo-static',
              title: 'Static demo',
            },
            {
              key: '3',
              href: '#api',
              title: 'API',
            },
          ]}
        />,
      );
      expect(container.querySelectorAll('.ant-anchor-ink').length).toBe(1);
      expect(container.querySelector('.ant-anchor-wrapper')).toHaveClass(
        'ant-anchor-wrapper-horizontal',
      );
    });

    it('nested children via items should be filtered out when direction is horizontal', () => {
      const { container } = render(
        <Anchor
          direction="horizontal"
          items={[
            {
              key: '1',
              href: '#anchor-demo-basic',
              title: 'Item Basic Demo',
            },
            {
              key: '2',
              href: '#anchor-demo-static',
              title: 'Static demo',
            },
            {
              key: '3',
              href: '#api',
              title: 'API',
              children: [
                {
                  key: '4',
                  href: '#anchor-props',
                  title: 'Anchor Props',
                },
                {
                  key: '5',
                  href: '#link-props',
                  title: 'Link Props',
                },
              ],
            },
          ]}
        />,
      );
      expect(container.querySelectorAll('.ant-anchor-link').length).toBe(3);
    });

    it('nested children via jsx should be filtered out when direction is horizontal', () => {
      const { container } = render(
        <Anchor direction="horizontal">
          <Link href="#anchor-demo-basic" title="Basic demo" />
          <Link href="#anchor-demo-static" title="Static demo" />
          <Link href="#api" title="API">
            <Link href="#anchor-props" title="Anchor Props" />
            <Link href="#link-props" title="Link Props" />
          </Link>
        </Anchor>,
      );
      expect(container.querySelectorAll('.ant-anchor-link').length).toBe(3);
    });
  });

  describe('deprecated/legacy jsx syntax', () => {
    it('renders jsx correctly', () => {
      const hash = getHashUrl();
      const { container } = render(
        <Anchor>
          <Link href={`#${hash}`} title={hash} />
        </Anchor>,
      );
      expect(container.querySelector(`a[href="#${hash}"]`)).not.toBe(null);
    });

    it('actives the target when clicking a link', async () => {
      const hash = getHashUrl();
      const { container } = render(
        <Anchor prefixCls="ant-anchor">
          <Link href={`http://www.example.com/#${hash}`} title={hash} />
        </Anchor>,
      );
      const link = container.querySelector(`a[href="http://www.example.com/#${hash}"]`)!;
      fireEvent.click(link);
      await waitFakeTimer();
      expect(link).toHaveClass('ant-anchor-link-title-active');
    });

    it('handleScroll should not be triggered when scrolling caused by clicking a link', async () => {
      const hash1 = getHashUrl();
      const hash2 = getHashUrl();
      const root = createDiv();
      const onChange = jest.fn();
      render(
        <div>
          <div id={hash1}>Hello</div>
          <div id={hash2}>World</div>
        </div>,
        { container: root },
      );
      const { container } = render(
        <Anchor onChange={onChange}>
          <Link href={`#${hash1}`} title={hash1} />
          <Link href={`#${hash2}`} title={hash2} />
        </Anchor>,
      );
      onChange.mockClear();

      const link = container.querySelector(`a[href="#${hash2}"]`)!;
      // this will trigger 1 onChange
      fireEvent.click(link);
      // smooth scroll caused by clicking needs time to finish.
      // we scroll the window before it finish, the scroll listener should not be triggered,
      fireEvent.scroll(window);

      await waitFakeTimer();
      // if the scroll listener is triggered, we will get 2 onChange, now we expect only 1.
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('should update DOM when children are unmounted', () => {
      const hash = getHashUrl();
      const { container, rerender } = render(
        <Anchor>
          <Link href={`#${hash}`} title={hash} />
        </Anchor>,
      );

      expect(container.querySelectorAll('.ant-anchor-link-title')).toHaveLength(1);
      expect(container.querySelector('.ant-anchor-link-title')).toHaveAttribute('href', `#${hash}`);

      rerender(<Anchor />);
      expect(container.querySelector('.ant-anchor-link-title')).toBeFalsy();
    });

    it('should update DOM when link href is changed', async () => {
      const hash = getHashUrl();
      function AnchorUpdate({ href }: { href: string }) {
        return (
          <Anchor>
            <Link href={href} title={hash} />
          </Anchor>
        );
      }
      const { container, rerender } = render(<AnchorUpdate href={`#${hash}`} />);

      expect(container.querySelector(`a[href="#${hash}"]`)).toBeTruthy();
      rerender(<AnchorUpdate href={`#${hash}_1`} />);
      expect(container.querySelector(`a[href="#${hash}_1"]`)).toBeTruthy();
    });

    it('handles invalid hash correctly', () => {
      const { container } = render(
        <Anchor>
          <Link href="nonexistent" title="title" />
        </Anchor>,
      );

      const link = container.querySelector(`a[href="nonexistent"]`)!;
      fireEvent.click(link);
      expect(container.querySelector(`.ant-anchor-link-title-active`)?.textContent).toBe('title');
    });
  });

  describe('scroll animation', () => {
    const renderLinks = (getCurrentAnchor?: () => string) => {
      const first = getHashUrl();
      const second = getHashUrl();
      return render(
        <>
          <h1 id={first}>Section 1</h1>
          <h1 id={second}>Section 2</h1>
          <Anchor
            affix={false}
            getCurrentAnchor={getCurrentAnchor}
            items={[
              { key: first, href: `#${first}`, title: 'First' },
              { key: second, href: `#${second}`, title: 'Second', targetOffset: 800 },
            ]}
          />
        </>,
      );
    };

    it('cancels the previous animation when switching targets', async () => {
      const { getByText } = renderLinks();
      fireEvent.click(getByText('First'));
      await waitFakeTimer(100, 1);
      expect(scrollToSpy).toHaveBeenCalled();
      scrollToSpy.mockClear();

      fireEvent.click(getByText('Second'));
      await waitFakeTimer();
      // The first animation would keep scrolling past the new destination.
      expect(scrollToSpy).toHaveBeenLastCalledWith(0, 200);
      expect(Math.max(...scrollToSpy.mock.calls.map(([, top]) => top))).toBe(200);
    });

    it('does not restart the animation when clicking the active link again', async () => {
      const { getByText } = renderLinks();
      const link = getByText('First');
      fireEvent.click(link);
      await waitFakeTimer(250, 1);
      expect(scrollToSpy).toHaveBeenCalled();
      expect(scrollToSpy).not.toHaveBeenLastCalledWith(0, 1000);

      fireEvent.click(link);
      // The original 450 ms animation should finish before a restarted one could.
      await waitFakeTimer(250, 1);
      expect(scrollToSpy).toHaveBeenLastCalledWith(0, 1000);
      scrollToSpy.mockClear();
      await waitFakeTimer();
      expect(scrollToSpy).not.toHaveBeenCalled();
    });

    it('removes the scroll listener when unmounted during an animation', async () => {
      const getCurrentAnchor = jest.fn(() => '');
      const { getByText, unmount } = renderLinks(getCurrentAnchor);
      getCurrentAnchor.mockClear();
      fireEvent.scroll(window);
      expect(getCurrentAnchor).toHaveBeenCalled();

      fireEvent.click(getByText('First'));
      await waitFakeTimer(100, 1);
      unmount();
      await waitFakeTimer();
      getCurrentAnchor.mockClear();
      fireEvent.scroll(window);
      expect(getCurrentAnchor).not.toHaveBeenCalled();
    });
  });

  describe('warning', () => {
    let errSpy: jest.SpyInstance;
    beforeEach(() => {
      resetWarned();
      errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      errSpy.mockRestore();
    });

    it('warning nested children when direction is horizontal ', () => {
      render(
        <Anchor
          direction="horizontal"
          items={[
            {
              key: '1',
              href: '#anchor-demo-basic',
              title: 'Item Basic Demo',
            },
            {
              key: '2',
              href: '#anchor-demo-static',
              title: 'Static demo',
            },
            {
              key: '3',
              href: '#api',
              title: 'API',
              children: [
                {
                  key: '4',
                  href: '#anchor-props',
                  title: 'Anchor Props',
                },
              ],
            },
          ]}
        />,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Anchor] `Anchor items#children` is not supported when `Anchor` direction is horizontal.',
      );
    });

    it('deprecated jsx style', () => {
      render(
        <Anchor direction="horizontal">
          <Link href="#anchor-demo-basic" title="Basic demo" />
          <Link href="#anchor-demo-static" title="Static demo" />
        </Anchor>,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Anchor] `Anchor children` is deprecated. Please use `items` instead.',
      );
    });

    it('deprecated jsx style for direction#vertical', () => {
      render(
        <Anchor>
          <Link href="#anchor-demo-basic" title="Basic demo" />
          <Link href="#anchor-demo-static" title="Static demo" />
        </Anchor>,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Anchor] `Anchor children` is deprecated. Please use `items` instead.',
      );
    });

    it('deprecated jsx style for direction#vertical 1: with nested children', () => {
      render(
        <Anchor direction="horizontal">
          <Link href="#api" title="API">
            <Link href="#anchor-props" title="Anchor Props" />
          </Link>
        </Anchor>,
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Anchor] `Anchor children` is deprecated. Please use `items` instead.',
      );
      expect(errSpy).toHaveBeenCalledWith(
        'Warning: [antd: Anchor.Link] `Anchor.Link children` is not supported when `Anchor` direction is horizontal',
      );
    });
    it('switch direction', async () => {
      const Foo: React.FC = () => {
        const [direction, setDirection] = useState<AnchorDirection>('vertical');
        const toggle = () => {
          setDirection(direction === 'vertical' ? 'horizontal' : 'vertical');
        };
        return (
          <div>
            <button onClick={toggle} type="button">
              toggle
            </button>
            <Anchor
              direction={direction}
              items={[
                { title: 'part-1', href: 'part-1', key: 'part-1' },
                { title: 'part-2', href: 'part-2', key: 'part-2' },
              ]}
            />
          </div>
        );
      };
      const { container, findByText } = await render(<Foo />);
      (await findByText('part-1')).click();
      await waitFakeTimer();
      const inkElement = container.querySelector<HTMLSpanElement>('.ant-anchor-ink');
      const toggleButton = container.querySelector<HTMLElement>('button');

      expect(toggleButton).toBeInTheDocument();

      fireEvent.click(toggleButton!);
      act(() => jest.runAllTimers());

      expect(inkElement).toHaveStyle({
        left: '0px',
        width: '0px',
      });

      fireEvent.click(toggleButton!);
      act(() => jest.runAllTimers());

      expect(inkElement).toHaveStyle({
        top: '0px',
        height: '0px',
      });
    });
  });
});
