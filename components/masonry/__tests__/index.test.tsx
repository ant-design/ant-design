import React from 'react';
import { Provider as MotionProvider } from '@rc-component/motion';
import { spyElementPrototypes } from '@rc-component/util';
import { renderToString } from 'react-dom/server';

import Masonry from '..';
import type { MasonryProps } from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, triggerResize, waitFakeTimer } from '../../../tests/utils';
import { defaultPrefixCls } from '../../config-provider';
import { genCssVar } from '../../theme/util/genStyleUtils';

const resizeMasonry = async () => {
  triggerResize(document.body.querySelector('.ant-masonry')!);
  await waitFakeTimer();
};

// Mock for `responsiveObserve` to test `unsubscribe` call
jest.mock('../../_util/responsiveObserver', () => {
  const modules = jest.requireActual('../../_util/responsiveObserver');
  const originHook = modules.default;

  const useMockResponsiveObserver = (...args: any[]) => {
    const entity = originHook(...args);
    if (!entity.unsubscribe.mocked) {
      const originUnsubscribe = entity.unsubscribe;
      entity.unsubscribe = (...uArgs: any[]) => {
        const inst = global as any;
        inst.unsubscribeCnt = (inst.unsubscribeCnt || 0) + 1;

        originUnsubscribe.call(entity, ...uArgs);
      };
      entity.unsubscribe.mocked = true;
    }

    return entity;
  };

  return {
    ...modules,
    __esModule: true,
    default: useMockResponsiveObserver,
  };
});

describe('Masonry', () => {
  mountTest(Masonry);
  rtlTest(Masonry);

  let minWidth = '';

  beforeAll(() => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          addEventListener: (type: string, cb: (e: { matches: boolean }) => void) => {
            if (type === 'change') {
              cb({ matches: query === `(min-width: ${minWidth})` });
            }
          },
          removeEventListener: jest.fn(),
          matches: query === `(min-width: ${minWidth})`,
        }) as any,
    );

    spyElementPrototypes(HTMLElement, {
      getBoundingClientRect() {
        const recordElement = (this as unknown as HTMLElement).querySelector<HTMLElement>(
          '.bamboo',
        );
        return {
          height: recordElement?.hasAttribute('data-height')
            ? Number(recordElement.getAttribute('data-height'))
            : 100,
          width: 100,
        };
      },
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
    minWidth = '1200px';
    (global as any).unsubscribeCnt = 0;
  });

  afterEach(async () => {
    await waitFakeTimer();

    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
    document.body.innerHTML = '';
  });

  const heights = [150, 30, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 30, 50, 80];

  const DemoMasonry = (props: Partial<MasonryProps>) => {
    const items = heights.map((height, index) => ({
      key: `item-${index}`,
      data: height,
    }));

    return (
      <div
        style={{
          width: '820px',
        }}
      >
        <Masonry
          columns={3}
          itemRender={({ data, index, column }) => (
            <div
              style={{ height: data }}
              data-height={data}
              className="bamboo"
              data-column={column}
            >
              {index + 1}
            </div>
          )}
          items={items}
          {...props}
        />
      </div>
    );
  };

  it('should render correctly', async () => {
    const onLayoutChange = jest.fn();
    const { container } = render(<DemoMasonry columns={3} onLayoutChange={onLayoutChange} />);
    await resizeMasonry();

    expect(container.querySelector('.ant-masonry')).toHaveStyle({
      height: '480px',
    });

    const columns = Array.from(container.querySelectorAll('.bamboo')).map((ele) =>
      Number(ele.getAttribute('data-column')),
    );

    expect(onLayoutChange).toHaveBeenCalledWith(
      heights.map((height, index) =>
        expect.objectContaining({
          column: columns[index],
          data: height,
          key: `item-${index}`,
        }),
      ),
    );
  });

  it('should hydrate server-rendered items and arrange their layout', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onLayoutChange = jest.fn();
    const demo = <DemoMasonry columns={3} onLayoutChange={onLayoutChange} />;
    const container = document.createElement('div');
    // Match Node.js rendering, where CSS transitions are unavailable.
    container.innerHTML = renderToString(<MotionProvider motion={false}>{demo}</MotionProvider>);
    document.body.appendChild(container);

    const serverItems = Array.from(container.querySelectorAll('.ant-masonry-item'));
    expect(serverItems).toHaveLength(heights.length);

    render(demo, { container, hydrate: true });
    await resizeMasonry();

    const hydratedItems = Array.from(container.querySelectorAll('.ant-masonry-item'));
    expect(hydratedItems).toHaveLength(serverItems.length);
    hydratedItems.forEach((item, index) => {
      expect(item).toBe(serverItems[index]);
    });
    expect(container.querySelector('.ant-masonry')).toHaveStyle({ height: '480px' });
    expect(container.querySelector('.ant-masonry')).not.toHaveStyle({ display: 'grid' });
    hydratedItems.forEach((item) => {
      expect(item).toHaveStyle({ position: 'absolute' });
    });
    expect(onLayoutChange).toHaveBeenCalled();
    // React 18 warns about layout effects in `renderToString`, React 19 no longer does
    const errors = errorSpy.mock.calls.filter(
      ([message]) => !String(message).includes('useLayoutEffect does nothing on the server'),
    );
    expect(errors).toEqual([]);
  });

  it('should animate items added and removed after mounting', async () => {
    const items = [{ key: '1', data: 'Item 1' }];
    const renderMasonry = (nextItems: typeof items) => (
      <Masonry items={nextItems} itemRender={({ data }) => <div>{data}</div>} />
    );
    const { container, rerender } = render(renderMasonry(items));
    await resizeMasonry();

    expect(container.querySelector('.ant-masonry-item')).not.toHaveClass(
      'ant-masonry-item-fade-appear',
    );

    rerender(renderMasonry([...items, { key: '2', data: 'Item 2' }]));
    await resizeMasonry();

    const addedItem = container.querySelectorAll('.ant-masonry-item')[1];
    expect(addedItem).toHaveTextContent('Item 2');
    expect(addedItem).toHaveClass('ant-masonry-item-fade-appear');
    fireEvent.transitionEnd(addedItem);

    rerender(renderMasonry(items));
    await resizeMasonry();

    expect(addedItem).toHaveClass('ant-masonry-item-fade-leave');
    fireEvent.transitionEnd(addedItem);
    expect(container.querySelectorAll('.ant-masonry-item')).toHaveLength(1);
  });

  it('should handle responsive columns', async () => {
    minWidth = '576px';

    const { container } = render(<DemoMasonry columns={{ xs: 1, sm: 2, md: 3 }} />);

    await resizeMasonry();

    const elements = container.querySelectorAll('.bamboo');
    const columnOrders = Array.from(elements).map((element) => element.getAttribute('data-column'));

    expect(columnOrders[0]).toBe('0');
    expect(columnOrders[1]).toBe('1');
    expect(columnOrders[2]).toBe('1');
  });

  it('should rearrange after item update', async () => {
    const items = [20, 10, 30, 40, 10].map((height, index) => ({
      key: index,
      data: { height, id: index },
    }));

    const renderDemo = (nextItems: typeof items) => (
      <DemoMasonry
        items={nextItems}
        itemRender={({ data: { height, id }, column }: any) => (
          <div className="bamboo" style={{ height }} data-height={height} data-column={column}>
            {id}
          </div>
        )}
      />
    );

    const { container, rerender } = render(renderDemo(items));
    await resizeMasonry();

    const getColumns = () =>
      Array.from(container.querySelectorAll('.bamboo')).map((ele) =>
        [ele.textContent, ele.getAttribute('data-column')].join('-'),
      );

    // Origin
    expect(getColumns()).toEqual(['0-0', '1-1', '2-2', '3-1', '4-0']);

    // remove one
    items[1].data.height = 50;
    rerender(renderDemo([...items]));
    await resizeMasonry();
    expect(getColumns()).toEqual(['0-0', '1-1', '2-2', '3-0', '4-2']);
  });

  it('not crash for empty items', async () => {
    render(<Masonry />);
    await resizeMasonry();
  });

  it('should pass native attributes to root element', () => {
    const onClick = jest.fn();
    const props: MasonryProps = {
      id: 'masonry',
      'data-testid': 'masonry',
      'aria-label': 'masonry',
      onClick,
    };
    const { container } = render(<Masonry {...props} />);

    const root = container.querySelector('.ant-masonry')!;
    expect(root).toHaveAttribute('id', 'masonry');
    expect(root).toHaveAttribute('data-testid', 'masonry');
    expect(root).toHaveAttribute('aria-label', 'masonry');

    fireEvent.click(root);
    expect(onClick).toHaveBeenCalled();
  });

  it('should not pass dangerouslySetInnerHTML to root element', () => {
    const props = { dangerouslySetInnerHTML: { __html: 'test' } } as MasonryProps;
    const { container } = render(<Masonry {...props} />);

    expect(container.querySelector('.ant-masonry')).not.toHaveTextContent('test');
  });

  it.each(['load', 'error'] as const)(
    'should relayout and call user handler on image %s',
    async (type) => {
      const onLoad = jest.fn();
      const onError = jest.fn();
      const { container } = render(
        <Masonry
          columns={1}
          items={[{ key: 0, data: 100 }]}
          itemRender={({ data }) => (
            <div className="bamboo" data-height={data}>
              <img alt="" />
            </div>
          )}
          onLoad={onLoad}
          onError={onError}
        />,
      );
      await resizeMasonry();

      const root = container.querySelector('.ant-masonry')!;
      expect(root).toHaveStyle({ height: '100px' });

      container.querySelector('.bamboo')!.setAttribute('data-height', '200');
      fireEvent[type](container.querySelector('img')!);
      await waitFakeTimer();

      expect(root).toHaveStyle({ height: '200px' });
      expect(type === 'load' ? onLoad : onError).toHaveBeenCalledTimes(1);
      expect(type === 'load' ? onError : onLoad).not.toHaveBeenCalled();
    },
  );

  describe('gutter', () => {
    const [varName] = genCssVar(defaultPrefixCls, 'masonry');
    const getGutter = () => {
      const itemElements = document.body.querySelectorAll<HTMLElement>('.ant-masonry-item');
      const horizontalGutter = itemElements[0].style
        .getPropertyValue(varName('item-width'))
        .match(/\d+px/)?.[0];
      const verticalGutter = itemElements[2].style.top.match(/\d+px/)?.[0];
      return [Number.parseInt(horizontalGutter!, 10), Number.parseInt(verticalGutter!, 10)];
    };

    const renderGutter = (gutter: MasonryProps['gutter']) => (
      <DemoMasonry
        columns={2}
        items={[
          {
            key: 0,
            data: 0,
          },
          {
            key: 1,
            data: 23,
          },
          {
            key: 2,
            data: 33,
          },
        ]}
        gutter={gutter}
      />
    );

    it('should handle array gutter', async () => {
      render(renderGutter([8, 16]));
      await resizeMasonry();

      expect(getGutter()).toEqual([8, 16]);
    });

    it('should handle responsive gutter', async () => {
      minWidth = '576px';

      render(renderGutter({ sm: 8, md: 16 }));
      await resizeMasonry();

      expect(getGutter()).toEqual([8, 8]);
    });

    it('should handle responsive gutter with array', async () => {
      const mockMatchMedia = jest.spyOn(window, 'matchMedia').mockImplementation(
        (query) =>
          ({
            addEventListener: (type: string, cb: (e: { matches: boolean }) => void) => {
              if (type === 'change') {
                cb({ matches: query === '(min-width: 576px)' });
              }
            },
            removeEventListener: jest.fn(),
            matches: query === '(min-width: 576px)',
          }) as any,
      );

      render(renderGutter([{ sm: 8, md: 32 }, 23]));
      await resizeMasonry();

      expect(getGutter()).toEqual([8, 23]);

      mockMatchMedia.mockRestore();
    });
  });
});
