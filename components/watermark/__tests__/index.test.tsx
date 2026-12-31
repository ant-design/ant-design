import React from 'react';
import { spyElementPrototypes } from '@rc-component/util';

import Watermark from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { render, waitFakeTimer } from '../../../tests/utils';
import Drawer from '../../drawer';
import Modal from '../../modal';

describe('Watermark', () => {
  mountTest(Watermark);
  rtlTest(Watermark);

  const mockSrcSet = jest.spyOn(Image.prototype, 'src', 'set');

  beforeAll(() => {
    mockSrcSet.mockImplementation(function fn() {
      // @ts-ignore
      this.onload?.();
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  afterAll(() => {
    mockSrcSet.mockRestore();
  });

  it('should support nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Watermark>>();
    const { container } = render(
      <Watermark ref={ref} className="watermark-ref" content="Ant Design" />,
    );

    expect(ref.current?.nativeElement).toBe(container.querySelector('.watermark-ref'));
  });

  it('The watermark should render successfully', () => {
    const { container } = render(<Watermark className="watermark" content="Ant Design" />);
    expect(container.querySelector('.watermark div')).toBeTruthy();
    expect(container).toMatchSnapshot();
  });

  it('The offset should be correct', () => {
    const { container } = render(
      <Watermark
        className="watermark"
        offset={[200, 200]}
        content={['Ant Design', 'Ant Design Pro']}
      />,
    );
    const target = container.querySelector<HTMLDivElement>('.watermark div');
    expect(target).toHaveStyle({
      left: '150px',
      top: '150px',
      width: 'calc(100% - 150px)',
      height: 'calc(100% - 150px)',
    });
    expect(container).toMatchSnapshot();
  });

  it('should use a valid canvas font when fontStyle is none', async () => {
    const fonts: string[] = [];
    const spyCanvas = spyElementPrototypes(CanvasRenderingContext2D, {
      font: {
        set(this: CanvasRenderingContext2D, ...args: any[]) {
          const [originDescriptor, value] = args as [PropertyDescriptor, string];
          fonts.push(value);
          return originDescriptor.set?.call(this, value);
        },
      },
    });

    try {
      render(<Watermark content="Ant Design" font={{ fontStyle: 'none', fontSize: 20 }} />);
      await waitFakeTimer();

      expect(fonts.length).toBeGreaterThan(0);
      fonts.forEach((font) => {
        expect(font).toMatch(/^normal normal 400 20px/);
      });
    } finally {
      spyCanvas.mockRestore();
    }
  });

  it('supports custom font for each content line', async () => {
    const fillText = jest.spyOn(CanvasRenderingContext2D.prototype, 'fillText');
    const fonts: string[] = [];
    const spyCanvas = spyElementPrototypes(CanvasRenderingContext2D, {
      font: {
        set(this: CanvasRenderingContext2D, ...args: any[]) {
          const [originDescriptor, value] = args as [PropertyDescriptor, string];
          fonts.push(value);
          return originDescriptor.set?.call(this, value);
        },
      },
    });

    try {
      render(
        <Watermark
          content={[
            { text: 'Ant Design', font: { fontSize: 20, fontWeight: 700 } },
            {
              text: 'Happy Working',
              font: { fontFamily: 'serif', fontSize: 12, fontStyle: 'italic' },
            },
            {
              text: 'Fallback',
              font: { fontFamily: 'monospace', fontSize: undefined },
            },
          ]}
        />,
      );
      await waitFakeTimer();

      expect(fonts).toEqual(
        expect.arrayContaining([
          'normal normal 700 20px sans-serif',
          'italic normal 400 12px serif',
          'normal normal 400 16px monospace',
        ]),
      );
      const textCalls = fillText.mock.calls.filter(([text]) =>
        ['Ant Design', 'Happy Working', 'Fallback'].includes(text as string),
      );
      expect(textCalls.map(([text]) => text)).toEqual(['Ant Design', 'Happy Working', 'Fallback']);
      textCalls.forEach(([, x, y]) => {
        expect(Number.isFinite(x)).toBeTruthy();
        expect(Number.isFinite(y)).toBeTruthy();
      });
    } finally {
      fillText.mockRestore();
      spyCanvas.mockRestore();
    }
  });

  it('Interleaved watermark backgroundSize is correct', () => {
    const { container } = render(
      <Watermark
        className="watermark"
        width={200}
        height={200}
        content="Ant Design"
        gap={[100, 100]}
      />,
    );
    const target = container.querySelector<HTMLDivElement>('.watermark div');
    expect(target).toHaveStyle({ backgroundSize: '720px' });
    expect(container).toMatchSnapshot();
  });

  it('Image watermark snapshot', () => {
    const { container } = render(
      <Watermark image="https://gw.alipayobjects.com/zos/bmw-prod/59a18171-ae17-4fc5-93a0-2645f64a3aca.svg" />,
    );
    expect(container).toMatchSnapshot();
  });

  it('Invalid image watermark', () => {
    mockSrcSet.mockImplementation(function fn() {
      // @ts-ignore
      this.onerror?.();
    });
    const { container } = render(
      <Watermark className="watermark" content="Ant Design" image="https://test.svg" />,
    );
    expect(container.querySelector('.watermark div')).toBeTruthy();
    expect(container).toMatchSnapshot();
  });

  it('MutationObserver should work properly', async () => {
    let counter = 0;
    const spyCanvas = spyElementPrototypes(HTMLCanvasElement, {
      toDataURL(originDescriptor: any) {
        counter += 1;
        return originDescriptor.value.call(this);
      },
    });
    const { container } = render(<Watermark className="watermark" content="MutationObserver" />);
    const target = container.querySelector<HTMLDivElement>('.watermark div');
    await waitFakeTimer();
    expect(counter).toBe(1);

    target?.remove();
    await waitFakeTimer();
    expect(counter).toBe(1);

    expect(container).toMatchSnapshot();

    spyCanvas.mockRestore();
  });

  describe('Observe the modification of style', () => {
    it('watermark', async () => {
      const { container } = render(
        <Watermark offset={[-200, -200]} className="watermark" content="MutationObserver" />,
      );
      const target = container.querySelector<HTMLDivElement>('.watermark div');
      await waitFakeTimer();
      target?.setAttribute('style', '');
      await waitFakeTimer();
      expect(container).toMatchSnapshot();
    });

    it('container', async () => {
      const { container } = render(
        <Watermark offset={[-200, -200]} className="watermark" content="MutationObserver" />,
      );

      const target = container.querySelector<HTMLDivElement>('.watermark');
      await waitFakeTimer();
      target?.setAttribute('style', '');
      await waitFakeTimer();

      expect(target).toHaveStyle({
        overflow: 'hidden',
      });
    });
  });

  describe('nest component', () => {
    function test(name: string, children: React.ReactNode, getWatermarkElement: () => Node) {
      it(name, async () => {
        const { rerender } = render(<Watermark className="test">{children}</Watermark>);
        await waitFakeTimer();

        const watermark = getWatermarkElement();

        expect(watermark).toHaveStyle({ zIndex: '999' });

        // Not crash when children removed
        rerender(<Watermark className="test" />);
      });
    }

    test(
      'Modal',
      <Modal open />,
      () => document.body.querySelector('.ant-modal-container')!.lastChild!,
    );

    // https://github.com/ant-design/ant-design/issues/55381
    test(
      'Modal with custom content via modalRender',
      <Modal open modalRender={() => <div className="custom-modal">Content</div>} />,
      () => document.body.querySelector('.custom-modal')!.nextElementSibling!,
    );

    test(
      'Drawer',
      <Drawer open />,
      () => document.body.querySelector('.ant-drawer-section')!.lastChild!,
    );

    it('inherit = false', async () => {
      render(
        <Watermark inherit={false}>
          <Drawer open />
        </Watermark>,
      );
      await waitFakeTimer();

      expect(document.body.querySelector('.ant-drawer-section')!.lastChild).toHaveClass(
        'ant-drawer-body',
      );
    });
  });

  it('should not crash if content is empty string', async () => {
    const spy = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage');
    render(<Watermark content="" className="watermark" />);
    await waitFakeTimer();
    expect(spy).not.toHaveBeenCalledWith(expect.anything(), 0, 0);
    expect(spy).not.toHaveBeenCalledWith(expect.anything(), -0, 0);
    expect(spy).not.toHaveBeenCalledWith(expect.anything(), -0, -0);
    expect(spy).not.toHaveBeenCalledWith(expect.anything(), 0, -0);
    spy.mockRestore();
  });

  it('should not draw a zero-sized canvas if content is undefined', async () => {
    const spy = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage');
    render(<Watermark className="watermark" />);
    await waitFakeTimer();

    expect(
      spy.mock.calls.some(
        ([image]) => image instanceof HTMLCanvasElement && (!image.width || !image.height),
      ),
    ).toBe(false);
    spy.mockRestore();
  });

  it.each([
    [100, 100, 45, 1],
    [100, 100, undefined, 1],
    [64, 120, 200, 1],
    [139, 139, 45, 1.25],
  ])(
    'should not cut the corners of a %sx%s watermark rotated by %s at ratio %s',
    async (width, height, rotate, ratio) => {
      const devicePixelRatio = jest.replaceProperty(window, 'devicePixelRatio', ratio);
      const drawImage = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage');
      render(<Watermark content="Ant Design" width={width} height={height} rotate={rotate} />);
      await waitFakeTimer();

      // Copy the rotated content from its canvas: `drawImage(canvas, x, y, width, height, ...)`
      const copyCalls = drawImage.mock.calls.filter((args) => args.length === 9);
      drawImage.mockRestore();
      devicePixelRatio.restore();

      expect(copyCalls.length).toBeGreaterThan(0);
      copyCalls.forEach(([canvas, x, y, copyWidth, copyHeight]: any[]) => {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(x + copyWidth).toBeLessThanOrEqual(canvas.width);
        expect(y + copyHeight).toBeLessThanOrEqual(canvas.height);
      });
    },
  );

  it('should copy the content as it is when not rotated', async () => {
    const devicePixelRatio = jest.replaceProperty(window, 'devicePixelRatio', 2);
    const drawImage = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage');
    render(<Watermark content="Ant Design" width={48} height={21} rotate={0} />);
    await waitFakeTimer();

    const { calls } = drawImage.mock;
    drawImage.mockRestore();
    devicePixelRatio.restore();

    expect(calls.length).toBeGreaterThan(0);
    calls.forEach(([canvas, ...source]: any[]) => {
      expect([canvas.width, canvas.height]).toEqual([96, 42]);
      expect(source.slice(0, 4)).toEqual([0, 0, 96, 42]);
    });
  });

  it.each([
    [48, 21, 90, 2],
    [48, 21, 180, 2],
    [48, 21, 270, 2],
    [48, 21, 360, 2],
    [48, 21, -90, 2],
    [49, 21, 90, 1],
    [49, 21, 180, 1],
  ])(
    'should keep a %sx%s watermark rotated by %s at ratio %s on whole pixels',
    async (width, height, rotate, ratio) => {
      const devicePixelRatio = jest.replaceProperty(window, 'devicePixelRatio', ratio);
      const translate = jest.spyOn(CanvasRenderingContext2D.prototype, 'translate');
      const drawImage = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage');
      render(<Watermark content="Ant Design" width={width} height={height} rotate={rotate} />);
      await waitFakeTimer();

      const [centerX, centerY] = translate.mock.calls[0];
      // Draw the content around the center: `drawImage(canvas, x, y)`
      const [canvas, x, y] = drawImage.mock.calls.find(
        (args: any[]) => args.length === 3,
      )! as any[];
      translate.mockRestore();
      drawImage.mockRestore();
      devicePixelRatio.restore();

      expect([canvas.width, canvas.height]).toEqual([width * ratio, height * ratio]);
      expect(Number.isInteger(centerX + x)).toBe(true);
      expect(Number.isInteger(centerY + y)).toBe(true);
    },
  );

  it('should call onRemove when watermark is hard removed', async () => {
    const onRemove = jest.fn();
    const { container } = render(<Watermark content="Ant" onRemove={onRemove} />);
    await waitFakeTimer();

    const watermarkEle = container.querySelector<HTMLDivElement>('[style*="background-image"]');
    watermarkEle?.remove();
    await waitFakeTimer();

    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('should not call onRemove when unmount', async () => {
    const onRemove = jest.fn();
    const { unmount } = render(<Watermark content="Ant" onRemove={onRemove} />);
    await waitFakeTimer();
    unmount();
    await waitFakeTimer();
    expect(onRemove).not.toHaveBeenCalled();
  });
});
