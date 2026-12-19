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

  it.each([
    ['left', 0],
    ['start', 0],
    ['center', 60],
    ['right', 120],
    ['end', 120],
  ] as const)('should draw %s aligned text inside the watermark', async (textAlign, x) => {
    const fillText = jest.spyOn(CanvasRenderingContext2D.prototype, 'fillText');

    try {
      render(<Watermark width={120} content="Ant Design" font={{ textAlign }} />);
      await waitFakeTimer();

      expect(fillText).toHaveBeenLastCalledWith('Ant Design', x, 0);
    } finally {
      fillText.mockRestore();
    }
  });

  it('should pad left aligned text when glyph ink exceeds the advance width', async () => {
    const fillText = jest.spyOn(CanvasRenderingContext2D.prototype, 'fillText');
    const measureText = jest
      .spyOn(CanvasRenderingContext2D.prototype, 'measureText')
      .mockReturnValue({
        width: 40,
        actualBoundingBoxLeft: 8,
        actualBoundingBoxRight: 42,
        fontBoundingBoxAscent: 10,
        fontBoundingBoxDescent: 2,
      } as TextMetrics);

    try {
      render(
        <Watermark
          width={120}
          content="Italic"
          font={{ fontStyle: 'italic', textAlign: 'left' }}
        />,
      );
      await waitFakeTimer();

      expect(fillText).toHaveBeenLastCalledWith('Italic', 8, 0);
    } finally {
      fillText.mockRestore();
      measureText.mockRestore();
    }
  });

  it('should keep rotated left aligned text inside the rotation canvas', async () => {
    const rotationSizes: Array<[number, number, number]> = [];
    const drawImage = jest
      .spyOn(CanvasRenderingContext2D.prototype, 'drawImage')
      .mockImplementation(function (this: CanvasRenderingContext2D, ...args: any[]) {
        if (args.length === 3 && args[0] instanceof HTMLCanvasElement) {
          rotationSizes.push([args[0].width, args[0].height, this.canvas.width]);
        }
      });

    try {
      render(
        <Watermark
          width={120}
          height={120}
          rotate={45}
          content="Ant Design"
          font={{ textAlign: 'left' }}
        />,
      );
      await waitFakeTimer();

      const [sourceWidth, sourceHeight, canvasWidth] = rotationSizes[0];
      expect(canvasWidth).toBeGreaterThanOrEqual(Math.ceil(Math.hypot(sourceWidth, sourceHeight)));
    } finally {
      drawImage.mockRestore();
    }
  });

  it('should pad left aligned text when ink exceeds the advance width on the right', async () => {
    const sourceSizes: Array<[number, number]> = [];
    const drawImage = jest
      .spyOn(CanvasRenderingContext2D.prototype, 'drawImage')
      .mockImplementation((...args: any[]) => {
        if (args.length === 3 && args[0] instanceof HTMLCanvasElement) {
          sourceSizes.push([args[0].width, args[0].height]);
        }
      });
    const measureText = jest
      .spyOn(CanvasRenderingContext2D.prototype, 'measureText')
      .mockReturnValue({
        width: 100,
        actualBoundingBoxLeft: -5,
        actualBoundingBoxRight: 105,
        fontBoundingBoxAscent: 10,
        fontBoundingBoxDescent: 2,
      } as TextMetrics);

    try {
      render(<Watermark width={100} content="Ant Design" font={{ textAlign: 'left' }} />);
      await waitFakeTimer();

      expect(sourceSizes[0][0]).toBe(105);
    } finally {
      drawImage.mockRestore();
      measureText.mockRestore();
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
