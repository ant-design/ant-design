import React from 'react';

import Badge from '..';
import type { GetRef } from '../../_util/type';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { act, fireEvent, render, waitFakeTimer19 } from '../../../tests/utils';
import Tooltip from '../../tooltip';

describe('Badge', () => {
  mountTest(Badge);
  rtlTest(Badge);
  rtlTest(() => (
    <Badge count={5} offset={[10, 10]}>
      <a href="#" className="head-example">
        head
      </a>
    </Badge>
  ));

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('no strict warning', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Comp = () => {
      const [count, setCount] = React.useState<number | null>(9999);

      return (
        <>
          <Badge count={count}>
            <span>Badge</span>
          </Badge>

          <br />
          <br />
          <br />

          <button type="button" onClick={() => setCount(null)}>
            click
          </button>
        </>
      );
    };
    const { container } = render(<Comp />);

    fireEvent.click(container.querySelector('button')!);
    await waitFakeTimer19();

    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('badge dot not scaling count > 9', () => {
    const { container } = render(<Badge count={10} dot />);
    expect(container.querySelectorAll('.ant-card-multiple-words').length).toBe(0);
  });

  it('badge should support float number', () => {
    const { container } = render(<Badge count={3.5} />);
    expect(container.querySelectorAll('.ant-badge-multiple-words')[0].textContent).toBe('3.5');

    const { container: anotherContainer, unmount } = render(<Badge count="3.5" />);
    expect(anotherContainer.querySelectorAll('.ant-badge-multiple-words')[0].textContent).toBe(
      '3.5',
    );

    expect(() => unmount()).not.toThrow();
  });

  it('badge dot not showing count == 0', () => {
    const { container } = render(<Badge count={0} dot />);
    expect(container.querySelectorAll('.ant-badge-dot').length).toBe(0);
  });

  it('should have an overridden title attribute', () => {
    const { container } = render(<Badge count={10} title="Custom title" />);
    expect(container.querySelector<HTMLElement>('.ant-scroll-number')?.title).toBe('Custom title');
  });

  it('should not render title attribute when title is null or false', () => {
    const { container } = render(
      <>
        <Badge count={10} title={null} />
        <Badge count={11} title={false} />
      </>,
    );

    const badgeNodes = container.querySelectorAll<HTMLElement>('.ant-scroll-number');
    expect(badgeNodes[0]).not.toHaveAttribute('title');
    expect(badgeNodes[1]).not.toHaveAttribute('title');
  });

  // https://github.com/ant-design/ant-design/issues/10626
  it('should be composable with Tooltip', () => {
    const ref = React.createRef<GetRef<typeof Tooltip>>();
    const { container } = render(
      <Tooltip title="Fix the error" ref={ref}>
        <Badge status="error" />
      </Tooltip>,
    );

    act(() => {
      fireEvent.mouseEnter(container.querySelector('.ant-badge')!);
      jest.runAllTimers();
    });
    expect(container.querySelector('.ant-tooltip-open')).toBeTruthy();
  });

  it('should render when count is changed', () => {
    const { asFragment, rerender } = render(<Badge count={9} />);

    function updateMatch(count: number) {
      rerender(<Badge count={count} />);

      act(() => {
        jest.runAllTimers();
        expect(asFragment().firstChild).toMatchSnapshot();
      });
    }

    updateMatch(10);
    updateMatch(11);
    updateMatch(11);
    updateMatch(111);
    updateMatch(10);
    updateMatch(9);
  });

  it('should be compatible with borderColor style', () => {
    const { asFragment } = render(
      <Badge
        count={4}
        style={{ backgroundColor: '#fff', color: '#999', borderColor: '#d9d9d9' }}
      />,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/13694
  it('should support offset when count is a ReactNode', () => {
    const { asFragment } = render(
      <Badge count={<span className="custom" style={{ color: '#f5222d' }} />} offset={[10, 20]}>
        <a href="#" className="head-example">
          head
        </a>
      </Badge>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  it.each([
    ['1.5em', 'calc(-1 * 1.5em)'],
    ['-10%', 'calc(-1 * -10%)'],
    ['var(--badge-gap)', 'calc(-1 * var(--badge-gap))'],
    ['2.5', '-2.5px'],
  ])('should preserve the horizontal offset unit for %s', (offset, expected) => {
    const { container } = render(<Badge count={1} offset={[offset, '2rem']} />);
    const badge = container.querySelector<HTMLElement>('.ant-badge-count')!;

    // DOM implementations serialize calc() differently.
    const reference = document.createElement('span');
    reference.style.insetInlineEnd = expected;
    expect(badge.style.insetInlineEnd).toBe(reference.style.insetInlineEnd);
    expect(badge.style.marginTop).toBe('2rem');
  });

  it.each(['', '   '])('leaves the inline inset unset for a blank offset %j', (horizontal) => {
    const { container } = render(<Badge count={1} offset={[horizontal, 4]} />);
    const badge = container.querySelector<HTMLElement>('.ant-badge-count')!;

    expect(badge.style.insetInlineEnd).toBe('');
    expect(badge.style.marginTop).toBe('4px');
  });

  it('should preserve fractional offset values', () => {
    const { container } = render(<Badge count={1} offset={[10.5, 20.5]} />);
    const badge = container.querySelector<HTMLElement>('.ant-badge-count')!;

    expect(badge.style.insetInlineEnd).toBe('-10.5px');
    expect(badge.style.marginTop).toBe('20.5px');
  });

  // https://github.com/ant-design/ant-design/issues/15349
  it('should color style  works on Badge', () => {
    const { container } = render(
      <Badge style={{ color: 'rgb(255, 0, 0)' }} status="success" text="Success" />,
    );
    expect(container.querySelector<HTMLElement>('.ant-badge-status-text')).toHaveStyle({
      color: 'rgb(255, 0, 0)',
    });
  });

  // https://github.com/ant-design/ant-design/issues/15799
  it('render correct with negative number', () => {
    const { asFragment } = render(
      <div>
        <Badge count="-10" />
        <Badge count={-10} />
      </div>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
  });

  // https://github.com/ant-design/ant-design/issues/21331
  // https://github.com/ant-design/ant-design/issues/31590
  it('render Badge status/color when contains children', () => {
    const { container, asFragment } = render(
      <div>
        <Badge count={5} status="success">
          <a />
        </Badge>
        <Badge count={5} color="blue">
          <a />
        </Badge>
        <Badge count={5} color="#08c">
          <a />
        </Badge>
      </div>,
    );
    expect(asFragment().firstChild).toMatchSnapshot();
    expect(container.querySelectorAll('.ant-scroll-number-only-unit')[0].textContent).toBe('5');
    expect(container.querySelectorAll('.ant-scroll-number-only-unit')[1].textContent).toBe('5');
    expect(container.querySelectorAll('.ant-scroll-number-only-unit')[2].textContent).toBe('5');
  });

  it('Badge should work when status/color is empty string', () => {
    const { container } = render(
      <>
        <Badge color="" text="text" />
        <Badge status={'' as any} text="text" />
      </>,
    );

    expect(container.querySelectorAll('.ant-badge')).toHaveLength(2);
  });

  it('Badge should display count when color and count are both exist', () => {
    const { container } = render(
      <>
        <Badge className="badge1" text="badge" color="pink" count={44} />
        <Badge className="badge2" text="badge" color="pink" count={0} />
        <Badge className="badge3" text="badge" color="pink" />
      </>,
    );

    expect(container.querySelectorAll('.ant-badge-count')).toHaveLength(1);
    expect(container.querySelectorAll('[title="44"]')).toHaveLength(1);
    expect(container.querySelectorAll('.ant-badge-status-dot')).toHaveLength(2);
  });

  it('Badge not render status-text when text is empty string', () => {
    const { container } = render(<Badge status="default" text={undefined} />);

    expect(container.querySelectorAll('.ant-badge > .ant-badge-status-text')).toHaveLength(0);
  });

  // https://github.com/ant-design/ant-design/issues/38965
  it('should display custom color and number is 0', () => {
    const { container } = render(
      <>
        <Badge count={0} showZero color="#ff0" />
        <Badge count={0} showZero color="blue" />
        <Badge count={0} showZero />
        <Badge count={0} showZero color="green">
          <div />
        </Badge>
      </>,
    );

    expect(container).toMatchSnapshot();
    expect(container.querySelectorAll('.ant-badge-count')).toHaveLength(4);
    expect(container.querySelectorAll('[title="0"]')).toHaveLength(4);
  });

  // https://github.com/ant-design/ant-design/issues/49149
  it('should display custom color and number is 0 when showZero is false visibility', () => {
    const { container, rerender } = render(<Badge count={0} color="#ff0" />);
    expect(container.querySelectorAll('.ant-badge-status-dot')).toHaveLength(0);
    rerender(<Badge count={0} showZero color="#ff0" />);
    expect(container.querySelectorAll('[title="0"]')).toHaveLength(1);
  });

  it('should support ref when exist status & text', () => {
    const badgeRef = React.createRef<HTMLSpanElement>();
    const { container } = render(<Badge ref={badgeRef} status="success" text="Success" />);
    expect(badgeRef.current).toBe(container.querySelector('.ant-badge'));
  });

  it('should scroll down when count decreases after an unchanged digit update', () => {
    const { container, rerender } = render(<Badge count={5} />);

    rerender(<Badge count={15} />);
    rerender(<Badge count={14} />);

    const digits = container.querySelectorAll<HTMLElement>('.ant-scroll-number-only');
    const onesDigit = digits[1];
    expect(onesDigit.style.transform).toBe('translateY(100%)');
    expect(onesDigit.querySelectorAll('.ant-scroll-number-only-unit')).toHaveLength(2);

    fireEvent.transitionEnd(onesDigit);
    expect(onesDigit.style.transition).toBe('none');
    expect(onesDigit.textContent).toBe('4');
  });

  it('should scroll up when count increases after an unchanged digit update', () => {
    const { container, rerender } = render(<Badge count={25} />);

    rerender(<Badge count={15} />);
    rerender(<Badge count={16} />);

    const digits = container.querySelectorAll<HTMLElement>('.ant-scroll-number-only');
    const onesDigit = digits[1];
    expect(onesDigit.style.transform).toBe('translateY(-100%)');
    expect(onesDigit.querySelectorAll('.ant-scroll-number-only-unit')).toHaveLength(2);
  });

  it('should use latest count when count updates mid-transition with the same digit', () => {
    const { container, rerender } = render(<Badge count={15} />);

    rerender(<Badge count={16} />);
    act(() => {
      jest.advanceTimersByTime(200);
    });
    rerender(<Badge count={26} />);
    act(() => {
      jest.runAllTimers();
    });
    rerender(<Badge count={25} />);

    const digits = container.querySelectorAll<HTMLElement>('.ant-scroll-number-only');
    const onesDigit = digits[1];
    expect(onesDigit.style.transform).toBe('translateY(100%)');
    expect(onesDigit.querySelectorAll('.ant-scroll-number-only-unit')).toHaveLength(2);
  });

  it('should sync previous value after transitioning from negative sign to digit', () => {
    const { container, rerender } = render(<Badge count={-10} overflowCount={999} />);

    rerender(<Badge count={100} overflowCount={999} />);
    rerender(<Badge count={200} overflowCount={999} />);

    const digits = container.querySelectorAll<HTMLElement>('.ant-scroll-number-only');
    const hundredsDigit = digits[0];
    expect(hundredsDigit.style.transform).toBe('translateY(-100%)');
    expect(hundredsDigit.querySelectorAll('.ant-scroll-number-only-unit')).toHaveLength(2);
  });

  it('should show the title of a status badge', () => {
    const { container } = render(<Badge status="success" text="Online" title="Last seen" />);
    expect(container.querySelector('.ant-badge')).toHaveAttribute('title', 'Last seen');
  });

  it('should keep an empty title on a status badge', () => {
    const { container } = render(<Badge status="success" text="Online" title="" />);
    expect(container.querySelector('.ant-badge')).toHaveAttribute('title', '');
  });
});
