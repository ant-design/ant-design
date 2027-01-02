import React from 'react';

import Steps from '..';
import type { StepsProps } from '..';
import type { GetProp } from '../../_util/type';
import { resetWarned } from '../../_util/warning';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, screen, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { ConfigProviderProps } from '../../config-provider';
import Form from '../../form';
import zhTW from '../../locale/zh_TW';
import Timeline from '../../timeline';

describe('Steps', () => {
  mountTest(Steps);
  rtlTest(Steps);

  beforeEach(() => {
    resetWarned();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it.each<[StepsProps['variant'], StepsProps['variant'], string]>([
    [undefined, undefined, 'filled'],
    ['outlined', undefined, 'outlined'],
    [undefined, 'outlined', 'outlined'],
    ['outlined', 'filled', 'filled'],
    ['filled', 'outlined', 'outlined'],
  ])('config variant %s and prop variant %s render %s', (configVariant, variant, expected) => {
    const { container } = render(
      <ConfigProvider steps={{ variant: configVariant }}>
        <Steps variant={variant} items={[{ title: 'Create a services site' }]} />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-steps')).toHaveClass(`ant-steps-${expected}`);
  });

  it('passes the configured variant to semantic functions', () => {
    const { container } = render(
      <ConfigProvider steps={{ variant: 'outlined' }}>
        <Steps
          items={[{ title: 'Create a services site' }]}
          classNames={({ props }) => ({ root: `custom-${props.variant}` })}
          styles={({ props }) => ({ root: { opacity: props.variant === 'outlined' ? 0.5 : 1 } })}
        />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-steps')).toHaveClass('custom-outlined');
    expect(container.querySelector('.ant-steps')).toHaveStyle({ opacity: 0.5 });
  });

  it.each<
    [ConfigProviderProps['variant'], StepsProps['variant'], NonNullable<StepsProps['variant']>]
  >([
    ['filled', undefined, 'filled'],
    ['outlined', undefined, 'outlined'],
    ['borderless', undefined, 'filled'],
    ['underlined', undefined, 'filled'],
    ['filled', 'outlined', 'outlined'],
    ['outlined', 'filled', 'filled'],
    ['borderless', 'outlined', 'outlined'],
  ])('global variant %s and prop variant %s render %s', (globalVariant, variant, expected) => {
    const { container } = render(
      <ConfigProvider variant={globalVariant}>
        <Steps
          variant={variant}
          items={[{ title: 'Create a services site' }]}
          classNames={({ props }) => ({ root: `custom-${props.variant}` })}
          styles={({ props }) => ({ root: { opacity: props.variant === 'filled' ? 0.5 : 1 } })}
        />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-steps')).toHaveClass(
      `ant-steps-${expected}`,
      `custom-${expected}`,
    );
    expect(container.querySelector('.ant-steps')).toHaveStyle({
      opacity: expected === 'filled' ? 0.5 : 1,
    });
  });

  it('prioritizes the component config over the global variant', () => {
    const { container } = render(
      <ConfigProvider variant="outlined" steps={{ variant: 'filled' }}>
        <Steps items={[{ title: 'Create a services site' }]} />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-filled');
  });

  it.each<
    [
      ConfigProviderProps['variant'],
      StepsProps['variant'],
      StepsProps['variant'],
      NonNullable<StepsProps['variant']>,
    ]
  >([
    ['filled', 'outlined', undefined, 'filled'],
    ['outlined', 'filled', undefined, 'outlined'],
    ['borderless', 'outlined', undefined, 'filled'],
    ['underlined', 'outlined', undefined, 'filled'],
    ['filled', 'filled', 'outlined', 'outlined'],
    ['outlined', 'outlined', 'filled', 'filled'],
  ])(
    'Form variant %s, config variant %s and prop variant %s render %s',
    (formVariant, configVariant, variant, expected) => {
      const { container } = render(
        <ConfigProvider variant="outlined" steps={{ variant: configVariant }}>
          <Form variant={formVariant}>
            <Steps variant={variant} items={[{ title: 'Create a services site' }]} />
          </Form>
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-steps')).toHaveClass(`ant-steps-${expected}`);
    },
  );

  it('does not change the variant of Timeline', () => {
    const { container } = render(
      <ConfigProvider steps={{ variant: 'filled' }}>
        <Timeline items={[{ content: 'Create a services site' }]} />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-timeline')).toHaveClass('ant-steps-outlined');
  });

  it('should hide decorative panel arrows from assistive technology', () => {
    const { container } = render(
      <Steps
        type="panel"
        items={[{ title: 'Account' }, { title: 'Verification' }, { title: 'Done' }]}
      />,
    );
    const arrows = container.querySelectorAll('.ant-steps-panel-arrow');

    expect(arrows).toHaveLength(3);
    arrows.forEach((arrow) => {
      expect(arrow).not.toHaveAccessibleName();
      expect(arrow).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('should expose the progress icon as a progressbar', () => {
    const { container } = render(
      <Steps
        current={1}
        percent={60}
        items={[{ title: 'Finished' }, { title: 'In Progress' }, { title: 'Waiting' }]}
      />,
    );
    const svg = container.querySelector<SVGSVGElement>('.ant-steps-item-progress-icon-svg')!;
    expect(svg).toBeTruthy();
    // `aria-valuenow` and friends are only allowed on a widget role.
    expect(svg.getAttribute('role')).toBe('progressbar');
    expect(svg.getAttribute('aria-valuenow')).toBe('60');
  });

  it('should clamp the progress ring and aria-valuenow while preserving fractional values', () => {
    const getRing = (percent: number, expected = percent) => {
      const { container, unmount } = render(
        <Steps percent={percent} items={[{ title: 'In Progress' }]} />,
      );
      const svg = container.querySelector('[role="progressbar"]')!;
      expect(svg).toHaveAttribute('aria-valuenow', String(expected));
      const ring = svg.querySelector('circle[stroke-dasharray]')?.getAttribute('stroke-dasharray');
      expect(ring).toBeTruthy();
      unmount();
      return ring;
    };

    const empty = getRing(0);
    const full = getRing(100);
    expect(empty).not.toBe(full);
    expect(getRing(-20, 0)).toBe(empty);
    expect(getRing(150, 100)).toBe(full);
    expect([empty, full]).not.toContain(getRing(33.5));
  });

  it('should not give the progressbar a hardcoded English name', () => {
    const { container } = render(
      <ConfigProvider locale={zhTW}>
        <Steps
          current={1}
          percent={60}
          items={[{ title: '已完成' }, { title: '進行中' }, { title: '待處理' }]}
        />
      </ConfigProvider>,
    );
    const svg = container.querySelector<SVGSVGElement>('.ant-steps-item-progress-icon-svg')!;
    expect(svg.getAttribute('role')).toBe('progressbar');
    // The circle is decorative: no untranslatable string may become its accessible name.
    expect(svg.querySelector('title')).toBeNull();
    expect(svg).not.toHaveAccessibleName();
  });

  const description = 'This is a description.';
  it('should render correct', () => {
    const { container } = render(
      <Steps
        items={[
          {
            title: 'Finished',
            description,
          },
          {
            title: 'In Progress',
            description,
            subTitle: 'Left 00:00:08',
          },
          {
            title: 'Waiting',
            description,
          },
        ]}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('items out of render function', () => {
    const items = [
      {
        title: '已完成',
      },
      {
        title: '进行中',
      },
      {
        title: '待运行',
        description: 'Hello World!',
      },
      {
        title: '待运行',
      },
    ];
    const ControlSteps = () => {
      const [current, setCurrent] = React.useState(0);
      return (
        <Steps
          current={current}
          onChange={(val: number) => {
            setCurrent(val);
          }}
          items={items}
        />
      );
    };
    const { container } = render(<ControlSteps />);
    const ele = container.querySelectorAll<HTMLElement>('.ant-steps-item')[1];
    expect(ele).not.toHaveClass('ant-steps-item-process');
    fireEvent.click(screen.getByText(/进行中/));
    expect(ele).toHaveClass('ant-steps-item-process');
  });

  it('deprecated warning', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(
      <Steps
        progressDot
        direction="vertical"
        labelPlacement="horizontal"
        items={[
          {
            title: 'In Progress',
            description,
          },
        ]}
      />,
    );

    expect(container.querySelectorAll('.ant-steps-item')).toHaveLength(1);

    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Steps] `direction` is deprecated. Please use `orientation` instead.',
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Steps] `items.description` is deprecated. Please use `items.content` instead.',
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Steps] `progressDot` is deprecated. Please use `type="dot"` instead.',
    );
    expect(errorSpy).toHaveBeenCalledWith(
      'Warning: [antd: Steps] `labelPlacement` is deprecated. Please use `titlePlacement` instead.',
    );
    errorSpy.mockRestore();
  });

  it('Steps should inherit the size from ConfigProvider if the componentSize is set ', () => {
    const { container } = render(
      <ConfigProvider componentSize="small">
        <Steps items={[{ title: 'In Progress' }, { title: 'Finished' }]} />
      </ConfigProvider>,
    );
    expect(container.querySelectorAll('.ant-steps-small')).toHaveLength(1);
  });

  it('no tooltip if inline item not have content', async () => {
    const { container } = render(
      <Steps
        type="inline"
        items={[
          {
            title: 'Step1',
          },
          {
            title: 'Step2',
            content: 'has',
          },
        ]}
      />,
    );

    // First
    fireEvent.mouseEnter(container.querySelectorAll('.ant-steps-item')[0]);
    await waitFakeTimer();
    expect(document.querySelector('.ant-tooltip')).toBeFalsy();

    // Second
    fireEvent.mouseEnter(container.querySelectorAll('.ant-steps-item')[1]);
    await waitFakeTimer();
    expect(document.querySelector('.ant-tooltip')).toBeTruthy();
  });

  it.each(['wait', 'process', 'finish', 'error'] as const)(
    'preserves a zero icon for status %s',
    (status) => {
      const { container } = render(<Steps items={[{ title: 'Step', icon: 0, status }]} />);

      expect(container.querySelector('.ant-steps-item')).toHaveClass('ant-steps-item-custom');
      expect(container.querySelector('.ant-steps-item-icon')).toHaveTextContent('0');
      expect(container.querySelector('.ant-steps-item-icon-number')).toBeNull();
    },
  );

  it('iconRender', () => {
    let renderInfo: Parameters<GetProp<StepsProps, 'iconRender'>>[1];

    const iconRender = jest.fn((node, info) => {
      renderInfo = info;
      return <div className="bamboo">{node}</div>;
    });

    const item = {
      title: 'bamboo',
      subTitle: 'little',
      description: 'light',
    };

    const { container } = render(<Steps iconRender={iconRender} items={[item]} />);

    expect(container.querySelector('.bamboo')).toBeTruthy();
    expect(container.querySelector('.ant-steps-item-icon')).toBeTruthy();

    expect(renderInfo!).toEqual({
      index: 0,
      active: true,
      item: {
        ...item,
        content: 'light',
        status: 'process',
      },
      components: {
        Icon: expect.anything(),
      },
    });
  });

  it('only subscribes to breakpoints when orientation depends on responsive xs', () => {
    const media = jest.mocked(window.matchMedia).mockClear();
    const items = [{ title: 'Step 1' }, { title: 'Step 2' }];

    const { container, rerender, unmount } = render(<Steps responsive={false} items={items} />);
    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-horizontal');
    expect(media).not.toHaveBeenCalled();

    rerender(<Steps orientation="vertical" items={items} />);
    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-vertical');
    expect(media).not.toHaveBeenCalled();

    rerender(<Steps type="panel" items={items} />);
    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-horizontal');
    expect(media).not.toHaveBeenCalled();

    rerender(<Steps items={items} />);
    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-vertical');
    const subscribed = media.mock.results
      .map((result) => result.value as MediaQueryList)
      .filter((mql) => jest.mocked(mql.addEventListener).mock.calls.length > 0);
    expect(subscribed.length).toBeGreaterThan(0);

    rerender(<Steps responsive={false} items={items} />);
    expect(container.querySelector('.ant-steps')).toHaveClass('ant-steps-horizontal');
    subscribed.forEach((mql) => {
      expect(mql.removeEventListener).toHaveBeenCalledTimes(
        jest.mocked(mql.addEventListener).mock.calls.length,
      );
    });
    unmount();

    media.mockClear();
    render(<Timeline items={[{ content: 'Event 1' }]} />);
    expect(media).not.toHaveBeenCalled();
  });
});
