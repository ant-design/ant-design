import React from 'react';

import type { CarouselProps, CarouselRef, DotPlacement } from '..';
import Carousel from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import zhCN from '../../locale/zh_CN';

describe('Carousel', () => {
  mountTest(Carousel);
  rtlTest(Carousel);

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should has innerSlider', () => {
    const ref = React.createRef<CarouselRef>();
    render(
      <Carousel ref={ref}>
        <div />
      </Carousel>,
    );
    const { innerSlider } = ref.current || {};
    expect(typeof innerSlider.slickNext).toBe('function');
  });

  it('should support nativeElement ref', () => {
    const ref = React.createRef<CarouselRef>();
    const { container } = render(
      <Carousel ref={ref}>
        <div />
      </Carousel>,
    );
    expect(ref.current?.nativeElement).toBe(
      container.querySelector<HTMLDivElement>('.ant-carousel'),
    );
  });

  it('should support id property', () => {
    const { container } = render(
      <Carousel id="my-carousel">
        <div />
      </Carousel>,
    );
    expect(container.querySelector('.ant-carousel')?.getAttribute('id')).toBe('my-carousel');
  });

  it('should has prev, next and go function', async () => {
    const ref = React.createRef<CarouselRef>();
    render(
      <Carousel ref={ref}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>,
    );
    const { prev, next, goTo } = ref.current || {};
    expect(typeof prev).toBe('function');
    expect(typeof next).toBe('function');
    expect(typeof goTo).toBe('function');
    expect(ref.current?.innerSlider.state.currentSlide).toBe(0);
    ref.current?.goTo(2);
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(2);
    // wait for animation to be finished
    await waitFakeTimer();
    ref.current?.prev();
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(1);
    await waitFakeTimer();
    ref.current?.next();
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(2);
  });

  it('should trigger autoPlay after window resize', async () => {
    const ref = React.createRef<CarouselRef>();
    render(
      <Carousel autoplay ref={ref}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>,
    );
    const spy = jest.spyOn(ref.current?.innerSlider, 'autoPlay');
    window.resizeTo(1000, window.outerHeight);
    expect(spy).not.toHaveBeenCalled();
    await waitFakeTimer();
    expect(spy).toHaveBeenCalled();
  });

  it('cancel resize listener when unmount', async () => {
    const { unmount } = render(
      <Carousel autoplay>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>,
    );
    const spy = jest.spyOn(window, 'removeEventListener');
    unmount();
    expect(spy).toHaveBeenCalled();
  });

  describe('should works for dotPosition', () => {
    (['left', 'right', 'top', 'bottom'] as const).forEach((dotPosition) => {
      it(dotPosition, () => {
        const { container } = render(
          <Carousel dotPosition={dotPosition}>
            <div />
          </Carousel>,
        );
        container.normalize();
        expect(container.firstChild).toMatchSnapshot();
      });
    });
  });

  describe('should active when children change', () => {
    it('should active', () => {
      const { rerender, container } = render(<Carousel />);
      expect(container.querySelector('.slick-active')).toBeFalsy();

      // Update children
      rerender(
        <Carousel>
          <div />
        </Carousel>,
      );
      expect(container.querySelector('.slick-active')).toBeTruthy();
    });

    it('should keep initialSlide', () => {
      const { rerender, container } = render(<Carousel initialSlide={1} />);
      rerender(
        <Carousel initialSlide={1}>
          <div key="1" />
          <div key="2" />
          <div key="3" />
        </Carousel>,
      );
      expect(container.querySelectorAll('.slick-dots li')[1]).toHaveClass('slick-active');
    });

    it('should keep current slide when children are added', async () => {
      const ref = React.createRef<CarouselRef>();
      const { rerender } = render(
        <Carousel ref={ref}>
          <div>1</div>
          <div>2</div>
        </Carousel>,
      );

      // Wait for initial render
      await waitFakeTimer();

      // Go to second slide (index 1)
      ref.current?.goTo(1);
      await waitFakeTimer();

      // Verify we are on slide 1
      expect(ref.current?.innerSlider.state.currentSlide).toBe(1);

      // Add new child
      rerender(
        <Carousel ref={ref}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
        </Carousel>,
      );

      // Should stay on second slide instead of jumping to first
      expect(ref.current?.innerSlider.state.currentSlide).toBe(1);
    });

    it('should not override slide changes when LTR slides render asynchronously', async () => {
      const Wrapper = ({ children }: { children?: React.ReactNode }) => {
        const ref = React.useRef<CarouselRef>(null);

        React.useLayoutEffect(() => {
          if (children) {
            ref.current?.goTo(2, true);
          }
        }, [children]);

        return <Carousel ref={ref}>{children}</Carousel>;
      };

      const { rerender, container } = render(<Wrapper />);

      rerender(
        <Wrapper>
          <div>Slide 1</div>
          <div>Slide 2</div>
          <div>Slide 3</div>
        </Wrapper>,
      );

      await waitFakeTimer();

      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 3');
    });

    it('should not overflow when children are removed', async () => {
      const ref = React.createRef<CarouselRef>();
      const { container, rerender } = render(
        <Carousel ref={ref}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
          <div>4</div>
          <div>5</div>
        </Carousel>,
      );

      // Wait for initial render
      await waitFakeTimer();

      // Go to fifth slide (index 4)
      ref.current?.goTo(4);
      await waitFakeTimer();

      // Verify we are on slide 5
      expect(ref.current?.innerSlider.state.currentSlide).toBe(4);

      // Reduce to 2 children - should not overflow, should stay at valid index
      rerender(
        <Carousel ref={ref}>
          <div>1</div>
          <div>2</div>
        </Carousel>,
      );

      await waitFakeTimer();

      // Should clamp to valid index (1), not overflow to non-existent slide
      expect(ref.current?.innerSlider.state.currentSlide).toBe(1);
      expect(container.querySelector('.slick-active')).toHaveTextContent('2');
    });
  });

  describe('dots precise control by plain object', () => {
    it('use dots to provide dotsClass', () => {
      const { container } = render(
        <Carousel dots={{ className: 'customDots' }}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
        </Carousel>,
      );
      expect(container.querySelector('.slick-dots')).toHaveClass('customDots');
    });
  });

  it('should not wait for the animation', async () => {
    const ref = React.createRef<CarouselRef>();
    render(
      <Carousel ref={ref}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>,
    );
    const { prev, next, goTo } = ref.current || {};
    expect(typeof prev).toBe('function');
    expect(typeof next).toBe('function');
    expect(typeof goTo).toBe('function');
    expect(ref.current?.innerSlider.state.currentSlide).toBe(0);
    ref.current?.goTo(1);
    ref.current?.goTo(2);
    ref.current?.goTo(1);
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(1);
    ref.current?.prev();
    ref.current?.next();
    ref.current?.next();
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(2);
    ref.current?.prev();
    await waitFakeTimer();
    expect(ref.current?.innerSlider.state.currentSlide).toBe(1);
  });

  it('no dom recognize warning', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <Carousel arrows>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>,
    );
    await waitFakeTimer();
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('should use localized aria-labels for arrows by default', async () => {
    const { container } = render(
      <Carousel arrows>
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </Carousel>,
    );
    await waitFakeTimer();

    const prevArrow = container.querySelector<HTMLDivElement>('.slick-prev');
    const nextArrow = container.querySelector<HTMLDivElement>('.slick-next');
    expect(prevArrow).toHaveAttribute('aria-label', 'Previous slide');
    expect(nextArrow).toHaveAttribute('aria-label', 'Next slide');
  });

  it('should use localized aria-labels when a custom locale is provided', async () => {
    const { container } = render(
      <ConfigProvider locale={zhCN}>
        <Carousel arrows>
          <div>Slide 1</div>
          <div>Slide 2</div>
          <div>Slide 3</div>
        </Carousel>
      </ConfigProvider>,
    );
    await waitFakeTimer();

    const prevArrow = container.querySelector<HTMLDivElement>('.slick-prev');
    const nextArrow = container.querySelector<HTMLDivElement>('.slick-next');
    expect(prevArrow).toHaveAttribute('aria-label', '上一张幻灯片');
    expect(nextArrow).toHaveAttribute('aria-label', '下一张幻灯片');
  });

  describe('should works for dotDuration', () => {
    it('should not show dot duration', () => {
      const { container } = render(
        <Carousel autoplay>
          <div>1</div>
          <div>2</div>
          <div>3</div>
        </Carousel>,
      );
      const ele = container.querySelector<HTMLElement>('.ant-carousel')!;
      expect(getComputedStyle(ele).getPropertyValue('--dot-duration')).toBeFalsy();
    });

    it('should show dot duration with default autoplaySpeed', () => {
      const { container } = render(
        <Carousel autoplay={{ dotDuration: true }}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
        </Carousel>,
      );
      const ele = container.querySelector<HTMLElement>('.ant-carousel')!;
      expect(getComputedStyle(ele).getPropertyValue('--dot-duration')).toBe('3000ms');
    });

    it('should show dot duration with custom autoplaySpeed', () => {
      const { container } = render(
        <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
        </Carousel>,
      );
      const ele = container.querySelector<HTMLElement>('.ant-carousel')!;
      expect(getComputedStyle(ele).getPropertyValue('--dot-duration')).toBe('5000ms');
    });
  });

  describe('Carousel dot placement', () => {
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      consoleSpy.mockRestore();
    });

    const Demo: React.FC<CarouselProps> = (props) => (
      <Carousel {...props}>
        <div>1</div>
        <div>2</div>
        <div>3</div>
      </Carousel>
    );

    const warningStr =
      'Warning: [antd: Carousel] `dotPosition` is deprecated. Please use `dotPlacement` instead.';

    it.each<{
      props: {
        dotPosition?: DotPlacement | 'left' | 'right';
        dotPlacement?: DotPlacement;
      };
      expectedClass: string;
      shouldWarn: boolean;
    }>([
      { props: { dotPosition: 'left' }, expectedClass: 'slick-dots-start', shouldWarn: true },
      { props: { dotPosition: 'right' }, expectedClass: 'slick-dots-end', shouldWarn: true },
      { props: { dotPlacement: 'start' }, expectedClass: 'slick-dots-start', shouldWarn: false },
      { props: { dotPlacement: 'end' }, expectedClass: 'slick-dots-end', shouldWarn: false },
      {
        props: { dotPosition: 'left', dotPlacement: 'end' },
        expectedClass: 'slick-dots-end',
        shouldWarn: true,
      },
    ])('placement combinations', ({ props, expectedClass, shouldWarn }) => {
      const { container } = render(<Demo {...props} />);
      const carousel = container.querySelector('.slick-dots');
      expect(carousel).toHaveClass(expectedClass);

      if (shouldWarn) {
        expect(consoleSpy).toHaveBeenCalledWith(warningStr);
      } else {
        expect(consoleSpy).not.toHaveBeenCalled();
      }
    });

    describe('vertical calculation', () => {
      it.each<{
        placement?: DotPlacement;
        expectedVertical: boolean;
      }>([
        { placement: 'start', expectedVertical: true },
        { placement: 'end', expectedVertical: true },
        { placement: 'top', expectedVertical: false },
        { placement: 'bottom', expectedVertical: false },
      ])(
        'should set vertical=$expectedVertical for $placement',
        ({ placement, expectedVertical }) => {
          const { container } = render(<Demo dotPlacement={placement} />);
          const carousel = container.querySelector('.ant-carousel-vertical');

          if (expectedVertical) {
            expect(carousel).toBeTruthy();
          } else {
            expect(carousel).toBeFalsy();
          }
        },
      );
    });
  });
  describe('RTL Direction', () => {
    it('should trigger correct slide change when clicking arrows in RTL', async () => {
      const { container } = render(
        <ConfigProvider direction="rtl">
          <Carousel rtl arrows initialSlide={1}>
            <div>Slide 1</div>
            <div>Slide 2</div>
            <div>Slide 3</div>
          </Carousel>
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-carousel-rtl')).toBeTruthy();

      const prevArrow = container.querySelector<HTMLDivElement>('.slick-prev');
      const nextArrow = container.querySelector<HTMLDivElement>('.slick-next');

      expect(prevArrow).toHaveAttribute('aria-label', 'Next slide');
      expect(nextArrow).toHaveAttribute('aria-label', 'Previous slide');

      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 2');
      fireEvent.click(prevArrow!);
      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 3');
      fireEvent.click(nextArrow!);
      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 2');
    });

    it('should apply initialSlide in RTL when slides render asynchronously', async () => {
      const { container, rerender } = render(
        <ConfigProvider direction="rtl">
          <Carousel rtl initialSlide={1} />
        </ConfigProvider>,
      );

      rerender(
        <ConfigProvider direction="rtl">
          <Carousel rtl initialSlide={1}>
            <div>Slide 1</div>
            <div>Slide 2</div>
            <div>Slide 3</div>
            <div>Slide 4</div>
          </Carousel>
        </ConfigProvider>,
      );

      await waitFakeTimer();

      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 2');
      expect(container.querySelectorAll('.slick-dots li')[2]).toHaveClass('slick-active');
    });

    it('should not override explicit navigation when RTL slides render asynchronously', async () => {
      const Wrapper = ({ children }: { children?: React.ReactNode }) => {
        const ref = React.useRef<CarouselRef>(null);

        React.useLayoutEffect(() => {
          if (children) {
            ref.current?.goTo(1, true);
          }
        }, [children]);

        return (
          <ConfigProvider direction="rtl">
            <Carousel rtl ref={ref}>
              {children}
            </Carousel>
          </ConfigProvider>
        );
      };

      const { container, rerender } = render(<Wrapper />);

      rerender(
        <Wrapper>
          <div>Slide 1</div>
          <div>Slide 2</div>
          <div>Slide 3</div>
        </Wrapper>,
      );

      await waitFakeTimer();

      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 2');
    });

    it.each([
      ['next', 0, 'Slide 4'],
      ['prev', 1, 'Slide 3'],
    ] as const)(
      'should not override explicit %s when RTL slides render asynchronously',
      async (action, initialSlide, activeSlide) => {
        const Wrapper = ({ children }: { children?: React.ReactNode }) => {
          const ref = React.useRef<CarouselRef>(null);

          React.useLayoutEffect(() => {
            if (children) {
              ref.current?.[action]();
            }
          }, [children]);

          return (
            <ConfigProvider direction="rtl">
              <Carousel rtl initialSlide={initialSlide} ref={ref}>
                {children}
              </Carousel>
            </ConfigProvider>
          );
        };

        const { container, rerender } = render(<Wrapper />);

        rerender(
          <Wrapper>
            <div>Slide 1</div>
            <div>Slide 2</div>
            <div>Slide 3</div>
            <div>Slide 4</div>
          </Wrapper>,
        );

        await waitFakeTimer();

        expect(container.querySelector('.slick-active')?.textContent).toBe(activeSlide);
      },
    );

    it('should not override explicit navigation requested before RTL slides render', async () => {
      const ref = React.createRef<CarouselRef>();
      const { container, rerender } = render(
        <ConfigProvider direction="rtl">
          <Carousel rtl ref={ref} />
        </ConfigProvider>,
      );

      ref.current?.goTo(1, true);

      rerender(
        <ConfigProvider direction="rtl">
          <Carousel rtl ref={ref}>
            <div>Slide 1</div>
            <div>Slide 2</div>
            <div>Slide 3</div>
            <div>Slide 4</div>
          </Carousel>
        </ConfigProvider>,
      );

      await waitFakeTimer();

      expect(container.querySelector('.slick-active')?.textContent).toBe('Slide 3');
    });

    it('should not throw when RTL slides render asynchronously in responsive unslick mode', () => {
      const originalMatchMedia = window.matchMedia;
      const listeners: Array<{
        query: string;
        listener: (event: { matches: boolean }) => void;
      }> = [];

      window.matchMedia = jest.fn((query: string) => ({
        matches: false,
        query,
        addListener: (listener: (event: { matches: boolean }) => void) => {
          listeners.push({ query, listener });
        },
        removeListener: jest.fn(),
      })) as unknown as typeof window.matchMedia;

      try {
        const responsive = [{ breakpoint: 768, settings: 'unslick' as const }];
        const { container, rerender } = render(
          <ConfigProvider direction="rtl">
            <Carousel rtl responsive={responsive} />
          </ConfigProvider>,
        );

        act(() => {
          listeners
            .filter(({ query }) => query.includes('max-width'))
            .forEach(({ listener }) => {
              listener({ matches: true });
            });
        });

        expect(container.querySelector('.slick-slider')).toBeFalsy();

        rerender(
          <ConfigProvider direction="rtl">
            <Carousel rtl responsive={responsive}>
              <div>Slide 1</div>
              <div>Slide 2</div>
            </Carousel>
          </ConfigProvider>,
        );

        expect(container.querySelector('.regular')).toBeTruthy();
      } finally {
        window.matchMedia = originalMatchMedia;
      }
    });

    it('should not mirror vertical carousel from dotPlacement in RTL', () => {
      const { container } = render(
        <ConfigProvider direction="rtl">
          <Carousel dotPlacement="start">
            <div>Slide 1</div>
            <div>Slide 2</div>
            <div>Slide 3</div>
          </Carousel>
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-carousel-vertical')).toBeTruthy();
      expect(container.querySelector('.ant-carousel-rtl')).toBeFalsy();
      expect(container.querySelectorAll('.slick-dots li')[0]).toHaveClass('slick-active');
    });
  });
});
