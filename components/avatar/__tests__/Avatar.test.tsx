import React, { useState } from 'react';

import Avatar from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import useBreakpoint from '../../grid/hooks/useBreakpoint';

jest.mock('../../grid/hooks/useBreakpoint');

describe('Avatar Render', () => {
  mountTest(Avatar);
  rtlTest(Avatar);

  const sizes = { xs: 24, sm: 32, md: 40, lg: 64, xl: 80, xxl: 100 };
  let originOffsetWidth: PropertyDescriptor['get'];
  beforeAll(() => {
    // Mock offsetHeight
    originOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')?.get;
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      get() {
        if (this.className === 'ant-avatar-string') {
          return 100;
        }
        return this.style.width ? Number.parseFloat(this.style.width) : 80;
      },
    });
  });

  afterAll(() => {
    // Restore Mock offsetHeight
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      get: originOffsetWidth,
    });
  });

  it('should support Avatar.Group nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Avatar.Group>>();
    const { container } = render(
      <Avatar.Group ref={ref}>
        <Avatar />
      </Avatar.Group>,
    );

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-avatar-group'));
  });

  it('Render long string correctly', () => {
    const { container } = render(<Avatar>TestString</Avatar>);
    expect(container.querySelectorAll('.ant-avatar-string').length).toBe(1);
  });

  it('should render fallback string correctly', () => {
    const div = global.document.createElement('div');
    global.document.body.appendChild(div);
    const { container } = render(<Avatar src="http://error.url">Fallback</Avatar>);
    fireEvent.error(container.querySelector('img')!);
    const children = container.querySelectorAll('.ant-avatar-string');
    expect(children.length).toBe(1);
    expect(children[0].innerHTML).toBe('Fallback');
    global.document.body.removeChild(div);
  });

  it('should handle onError correctly', () => {
    const LOAD_FAILURE_SRC = 'http://error.url/';
    const LOAD_SUCCESS_SRC = 'https://api.dicebear.com/10.x/pixel-art/svg';
    const Foo: React.FC = () => {
      const [avatarSrc, setAvatarSrc] = useState<typeof LOAD_FAILURE_SRC | typeof LOAD_SUCCESS_SRC>(
        LOAD_FAILURE_SRC,
      );
      const onError = (): boolean => {
        setAvatarSrc(LOAD_SUCCESS_SRC);
        return false;
      };
      return <Avatar src={avatarSrc} onError={onError} />;
    };
    const { container } = render(<Foo />);
    expect(container.querySelector('img')?.src).toBe(LOAD_FAILURE_SRC);
    // mock img load Error, since jsdom do not load resource by default
    // https://github.com/jsdom/jsdom/issues/1816
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')?.src).toBe(LOAD_SUCCESS_SRC);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should show image on success after a failure state', () => {
    const LOAD_FAILURE_SRC = 'http://error.url';
    const LOAD_SUCCESS_SRC = 'https://api.dicebear.com/10.x/pixel-art/svg';

    const div = global.document.createElement('div');
    global.document.body.appendChild(div);

    // simulate error src url
    const { container, rerender } = render(<Avatar src={LOAD_FAILURE_SRC}>Fallback</Avatar>);

    fireEvent.error(container.querySelector('img')!);

    expect(container.firstChild).toMatchSnapshot();
    expect(container.querySelectorAll('.ant-avatar-string').length).toBe(1);
    // children should show, when image load error without onError return false
    expect(container.querySelector<HTMLDivElement>('.ant-avatar-string')?.style).not.toHaveProperty(
      'opacity',
      0,
    );

    // simulate successful src url
    rerender(<Avatar src={LOAD_SUCCESS_SRC}>Fallback</Avatar>);

    expect(container.firstChild).toMatchSnapshot();
    expect(container.querySelectorAll('.ant-avatar-image').length).toBe(1);

    global.document.body.removeChild(div);
  });

  it('should retry image load when srcSet changes after a failure state', () => {
    const LOAD_FAILURE_SRC = 'http://error.url';
    const LOAD_SUCCESS_SRC = 'https://api.dicebear.com/10.x/pixel-art/svg';

    const { container, rerender } = render(
      <Avatar src={LOAD_SUCCESS_SRC} srcSet={`${LOAD_FAILURE_SRC} 1x`}>
        Fallback
      </Avatar>,
    );

    fireEvent.error(container.querySelector('img')!);

    expect(container.querySelectorAll('.ant-avatar-string').length).toBe(1);

    rerender(
      <Avatar src={LOAD_SUCCESS_SRC} srcSet={`${LOAD_SUCCESS_SRC} 1x`}>
        Fallback
      </Avatar>,
    );

    expect(container.querySelector('img')).toHaveAttribute('srcset', `${LOAD_SUCCESS_SRC} 1x`);
  });

  const getScaledTextWidth = (container: HTMLElement) => {
    const text = container.querySelector<HTMLElement>('.ant-avatar-string')!;
    const scale = Number(text.style.transform.match(/scale\(([^)]+)\)/)?.[1]);
    return text.offsetWidth * scale;
  };

  it('should rescale text when numeric size shrinks and is restored', () => {
    const { container, rerender } = render(<Avatar size={64}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(56);

    rerender(<Avatar size={24}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(16);

    rerender(<Avatar size={8}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(8);

    rerender(<Avatar size={64}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(56);
  });

  it('should rescale text with a fixed font size when the breakpoint changes', () => {
    const props = { size: { xs: 24, md: 64 }, style: { fontSize: 18 } };
    const mockUseBreakpoint = jest.mocked(useBreakpoint);
    mockUseBreakpoint.mockReturnValue({ md: true });
    const { container, rerender } = render(<Avatar {...props}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(56);

    mockUseBreakpoint.mockReturnValue({ xs: true });
    rerender(<Avatar {...props}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(16);

    mockUseBreakpoint.mockReturnValue({ md: true });
    rerender(<Avatar {...props}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(56);
  });

  it('should skip measurement when a new size object resolves to the same width', () => {
    jest.mocked(useBreakpoint).mockReturnValue({ md: true });
    const { container, rerender } = render(<Avatar size={{ md: 64 }}>Ant Design</Avatar>);
    const getWidth = jest.spyOn(container.firstChild as HTMLElement, 'offsetWidth', 'get');

    rerender(<Avatar size={{ md: 64 }}>Ant Design</Avatar>);
    expect(getWidth).not.toHaveBeenCalled();
    getWidth.mockRestore();

    rerender(<Avatar size={{ md: 24 }}>Ant Design</Avatar>);
    expect(getScaledTextWidth(container)).toBeCloseTo(16);
  });

  it('should rescale text when the gap leaves no room and is restored', () => {
    const avatarWithGap = (gap: number) => (
      <Avatar size={24} gap={gap}>
        Ant Design
      </Avatar>
    );
    const { container, rerender } = render(avatarWithGap(6));
    expect(getScaledTextWidth(container)).toBeCloseTo(12);

    rerender(avatarWithGap(12));
    expect(getScaledTextWidth(container)).toBeCloseTo(16);

    rerender(avatarWithGap(6));
    expect(getScaledTextWidth(container)).toBeCloseTo(12);
  });

  it('should keep short text at its natural width when the requested gap does not fit', () => {
    const { container, rerender } = render(<Avatar size={24}>A</Avatar>);
    const text = container.querySelector('.ant-avatar-string')!;
    Object.defineProperty(text, 'offsetWidth', { value: 12 });

    rerender(
      <Avatar size={24} gap={12}>
        A
      </Avatar>,
    );

    expect(getScaledTextWidth(container)).toBe(12);
  });

  it('should calculate scale of avatar children correctly', () => {
    const { container, rerender } = render(<Avatar>Avatar</Avatar>);
    expect(container.querySelector('.ant-avatar-string')).toMatchSnapshot();

    Object.defineProperty(container.firstChild!, 'offsetWidth', { value: 40 });

    rerender(<Avatar>xx</Avatar>);
    expect(container.querySelector('.ant-avatar-string')).toMatchSnapshot();
  });

  it('should calculate scale of avatar children correctly with gap', () => {
    const { container } = render(<Avatar gap={2}>Avatar</Avatar>);
    expect(container.querySelector('.ant-avatar-string')).toMatchSnapshot();
  });

  it('should warning when pass a string as icon props', () => {
    const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Avatar size={64} icon="aa" />);
    expect(warnSpy).not.toHaveBeenCalled();

    render(<Avatar size={64} icon="user" />);
    expect(warnSpy).toHaveBeenCalledWith(
      `Warning: [antd: Avatar] \`icon\` is using ReactNode instead of string naming in v4. Please check \`user\` at https://ant.design/components/icon`,
    );
    warnSpy.mockRestore();
  });

  it('support size is number', () => {
    const { container } = render(<Avatar size={100}>TestString</Avatar>);
    expect(container.firstChild).toMatchSnapshot();
  });

  Object.entries(sizes).forEach(([key, value]) => {
    it(`adjusts component size to ${value} when window size is ${key}`, () => {
      (useBreakpoint as any).mockReturnValue({ [key]: true });
      const { container } = render(<Avatar size={sizes} />);
      expect(container).toMatchSnapshot();
    });
  });

  it('only subscribes to breakpoints for responsive sizes', () => {
    const realHook = jest.requireActual('../../grid/hooks/useBreakpoint').default;
    jest.mocked(useBreakpoint).mockImplementation(realHook);
    const media = jest.mocked(window.matchMedia).mockClear();
    try {
      const { container, rerender } = render(<Avatar size={32} />);
      expect(media).not.toHaveBeenCalled();
      rerender(<Avatar size={{ xs: 48 }} />);
      expect(container.firstChild).toHaveStyle({ width: '48px' });
      media.mockClear();
      rerender(<Avatar size={{}} />);
      expect(media).not.toHaveBeenCalled();
    } finally {
      jest.mocked(useBreakpoint).mockReset();
    }
  });

  it('should retain the configured size when a larger breakpoint matches', () => {
    const screens = { sm: true, md: true, lg: true, xl: true, xxl: true, xxxl: false };
    const mockUseBreakpoint = jest.mocked(useBreakpoint);
    mockUseBreakpoint.mockReturnValue(screens);
    const { container, rerender } = render(<Avatar size={{ xxl: 100 }}>A</Avatar>);
    const avatar = container.firstChild;
    expect(avatar).toHaveStyle({ width: '100px', height: '100px', fontSize: '50px' });

    mockUseBreakpoint.mockReturnValue({ ...screens, xxxl: true });
    rerender(<Avatar size={{ xxl: 100 }}>A</Avatar>);
    expect(avatar).toHaveStyle({ width: '100px', height: '100px', fontSize: '50px' });

    rerender(<Avatar size={{ xxl: 100, xxxl: 120 }}>A</Avatar>);
    expect(avatar).toHaveStyle({ width: '120px', height: '120px', fontSize: '60px' });

    mockUseBreakpoint.mockReturnValue(screens);
    rerender(<Avatar size={{ xxl: 100, xxxl: 120 }}>A</Avatar>);
    expect(avatar).toHaveStyle({ width: '100px', height: '100px', fontSize: '50px' });
  });

  it('should only use sizes from matching breakpoints', () => {
    jest.mocked(useBreakpoint).mockReturnValue({ xs: false, sm: true, md: true, lg: true });
    const { container, rerender } = render(<Avatar size={{ md: 40, xxl: 100 }}>A</Avatar>);
    const avatar = container.firstChild as HTMLElement;
    expect(avatar).toHaveStyle({ width: '40px', height: '40px', fontSize: '20px' });

    jest.mocked(useBreakpoint).mockReturnValue({ xs: true, sm: false, md: false, lg: false });
    rerender(<Avatar size={{ md: 40, xxl: 100 }}>A</Avatar>);
    expect(avatar.style.width).toBe('');
    expect(avatar.style.height).toBe('');
    expect(avatar.style.fontSize).toBe('');
  });

  it('support onMouseEnter', () => {
    const onMouseEnter = jest.fn();
    const { container } = render(<Avatar {...{ onMouseEnter }}>TestString</Avatar>);
    fireEvent.mouseEnter(container.firstChild!);
    expect(onMouseEnter).toHaveBeenCalled();
  });

  it('fallback', () => {
    const div = global.document.createElement('div');
    global.document.body.appendChild(div);
    const { container } = render(
      <Avatar shape="circle" src="http://error.url">
        A
      </Avatar>,
    );
    fireEvent.error(container.querySelector('img')!);
    expect(container.firstChild).toMatchSnapshot();
    global.document.body.removeChild(div);
  });

  it('should exist crossorigin attribute', () => {
    const LOAD_SUCCESS_SRC = 'https://api.dicebear.com/10.x/pixel-art/svg';
    const crossOrigin = 'anonymous';
    const { container } = render(
      <Avatar src={LOAD_SUCCESS_SRC} crossOrigin={crossOrigin}>
        crossorigin
      </Avatar>,
    );
    expect(container.querySelector('img')?.crossOrigin).toBeTruthy();
    expect(container.querySelector('img')?.crossOrigin).toBe(crossOrigin);
  });

  it('should not exist crossorigin attribute', () => {
    const LOAD_SUCCESS_SRC = 'https://api.dicebear.com/10.x/pixel-art/svg';
    const { container } = render(<Avatar src={LOAD_SUCCESS_SRC}>crossorigin</Avatar>);
    expect(container.querySelector('img')?.crossOrigin).toBeFalsy();
    expect(container.querySelector('img')?.crossOrigin).toBeFalsy();
  });

  it('clickable', () => {
    const onClick = jest.fn();
    const { container } = render(<Avatar onClick={onClick}>TestString</Avatar>);
    fireEvent.click(container.querySelector('.ant-avatar-string')!);
    expect(onClick).toHaveBeenCalled();
  });

  it('Avatar.Group support shape props', () => {
    const { container } = render(
      <Avatar.Group shape="square">
        <Avatar>A</Avatar>
        <Avatar shape="circle">B</Avatar>
        <Avatar>C</Avatar>
        <Avatar shape="circle">D</Avatar>
      </Avatar.Group>,
    );
    const avatars = container?.querySelectorAll<HTMLSpanElement>('.ant-avatar-group .ant-avatar');
    expect(avatars?.[0]).toHaveClass('ant-avatar-square');
    expect(avatars?.[1]).toHaveClass('ant-avatar-circle');
    expect(avatars?.[2]).toHaveClass('ant-avatar-square');
    expect(avatars?.[3]).toHaveClass('ant-avatar-circle');
  });

  it('should apply the componentSize of CP', () => {
    const { container } = render(
      <>
        <ConfigProvider componentSize="small">
          <Avatar>test</Avatar>
        </ConfigProvider>
        <ConfigProvider componentSize="large">
          <Avatar>test</Avatar>
        </ConfigProvider>
      </>,
    );
    expect(container.querySelector('.ant-avatar-sm')).toBeTruthy();
    expect(container.querySelector('.ant-avatar-lg')).toBeTruthy();
  });

  it('Avatar.Group support max series props and prompt to deprecated', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.useFakeTimers();
    const { container } = render(
      <Avatar.Group maxCount={2} maxStyle={{ color: 'blue' }} maxPopoverPlacement="bottom">
        <Avatar>A</Avatar>
        <Avatar>B</Avatar>
        <Avatar>C</Avatar>
        <Avatar>D</Avatar>
      </Avatar.Group>,
    );

    const avatars = container?.querySelectorAll<HTMLSpanElement>('.ant-avatar-group .ant-avatar');
    fireEvent.mouseEnter(avatars?.[2]);
    await waitFakeTimer();

    /* check style */
    expect(container.querySelector('.ant-popover-open')).toBeTruthy();
    expect(container.querySelector('.ant-popover-open')).toHaveStyle('color: rgb(0, 0, 255)');

    /* check count */
    expect(avatars.length).toBe(3);

    /* check popover */
    const popover = container.querySelector('.ant-avatar-group-popover');
    expect(popover).toBeTruthy();
    expect(popover).toHaveClass('ant-popover-placement-bottom');

    expect(errSpy).toHaveBeenNthCalledWith(
      1,
      'Warning: [antd: Avatar.Group] `maxCount` is deprecated. Please use `max={{ count: number }}` instead.',
    );
    expect(errSpy).toHaveBeenNthCalledWith(
      2,
      'Warning: [antd: Avatar.Group] `maxStyle` is deprecated. Please use `max={{ style: CSSProperties }}` instead.',
    );
    expect(errSpy).toHaveBeenNthCalledWith(
      3,
      'Warning: [antd: Avatar.Group] `maxPopoverPlacement` is deprecated. Please use `max={{ popover: PopoverProps }}` instead.',
    );
    errSpy.mockRestore();
    jest.useRealTimers();
  });
  it('Avatar.Group support max object props', () => {
    const { container } = render(
      <Avatar.Group
        max={{
          count: 2,
          popover: {
            placement: 'bottomRight',
            classNames: { root: 'wanpan-111' },
            styles: { root: { background: 'red' } },
            content: 'Avatar.Group',
            open: true,
          },
          style: {
            color: 'blue',
          },
        }}
      >
        <Avatar>A</Avatar>
        <Avatar>B</Avatar>
        <Avatar>C</Avatar>
        <Avatar>D</Avatar>
      </Avatar.Group>,
    );

    /* check count */
    expect(container.querySelectorAll('.ant-avatar-group .ant-avatar')).toHaveLength(3);

    /* check popover */
    const popover = container.querySelector('.ant-avatar-group-popover');
    expect(popover).toBeTruthy();
    expect(popover).toHaveStyle('background: red');
    expect(popover).toHaveClass('wanpan-111 ant-popover-placement-bottomRight');
    expect(container.querySelector('.ant-popover-container')).toHaveTextContent('Avatar.Group');

    /* check style */
    expect(container.querySelector('.ant-popover-open')).toHaveStyle('color: rgb(0, 0, 255)');
  });

  it('should render numeric 0 custom icon', () => {
    const { container } = render(<Avatar icon={0} />);
    expect(container.querySelector('.ant-avatar-icon')?.textContent).toBe('0');
  });
});
