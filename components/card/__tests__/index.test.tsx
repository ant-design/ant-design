import '@testing-library/jest-dom';

import React from 'react';
import type { TabBarExtraContent } from '@rc-component/tabs';
import userEvent from '@testing-library/user-event';

import type { CardMetaProps, CardProps } from '..';
import Card from '..';
import type { GetProp } from '../../_util/type';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { fireEvent, render, screen } from '../../../tests/utils';
import Button from '../../button/index';
import ConfigProvider from '../../config-provider';
import Typography from '../../typography';

describe('Card', () => {
  mountTest(Card);
  rtlTest(Card);

  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('should still have padding when card which set padding to 0 is loading', () => {
    const { container } = render(
      <Card loading bodyStyle={{ padding: 0 }}>
        xxx
      </Card>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('title should be vertically aligned', () => {
    const { container } = render(
      <Card title="Card title" extra={<Button>Button</Button>} style={{ width: 300 }}>
        <p>Card content</p>
      </Card>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  describe.each(['ant', 'custom'])('Typography title with %s prefix', (prefixCls) => {
    it.each([
      ['medium', false],
      ['small', false],
      ['medium', true],
      ['small', true],
    ] as const)('should reset margins for size=%s and tabs=%s', (size, withTabs) => {
      render(
        <ConfigProvider prefixCls={prefixCls} theme={{ hashed: true }}>
          <Card
            size={size}
            title={<Typography.Title level={4}>Card title</Typography.Title>}
            tabList={withTabs ? [{ key: 'tab', label: 'Tab' }] : undefined}
          />
        </ConfigProvider>,
      );

      expect(screen.getByRole('heading', { name: 'Card title' })).toHaveStyle({
        marginTop: '0px',
        marginBottom: '0px',
      });
    });
  });

  it('onTabChange should work', async () => {
    const tabList = [
      {
        key: 'tab1',
        tab: 'tab1',
      },
      {
        key: 'tab2',
        tab: 'tab2',
      },
    ];
    const onTabChange = jest.fn();
    render(
      <Card onTabChange={onTabChange} tabList={tabList}>
        xxx
      </Card>,
    );
    await userEvent.setup({ delay: null }).click(screen.getByRole('tab', { name: /tab2/i }));
    expect(onTabChange).toHaveBeenCalledWith('tab2');
  });

  it('should not render when actions is number', () => {
    const numberStub = 11;
    render(
      // @ts-ignore ignore for the wrong action value
      <Card title="Card title" actions={numberStub}>
        <p>Card content</p>
      </Card>,
    );
    expect(screen.queryByText(numberStub)).not.toBeInTheDocument();
  });

  it('with tab props', () => {
    const { container } = render(
      <Card
        title="Card title"
        tabList={[
          {
            key: 'key',
            tab: 'tab',
          },
        ]}
        tabProps={{ size: 'small' }}
      >
        <p>Card content</p>
      </Card>,
    );
    expect(container.querySelectorAll('.ant-tabs-small').length === 0).toBeFalsy();
  });

  it('should use tabProps.defaultActiveKey and allow switching tabs', async () => {
    const onTabChange = jest.fn();
    render(
      <Card
        tabList={[
          { key: 'tab1', label: 'Tab 1' },
          { key: 'tab2', label: 'Tab 2' },
        ]}
        tabProps={{ defaultActiveKey: 'tab2' }}
        onTabChange={onTabChange}
      />,
    );

    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.setup({ delay: null }).click(screen.getByRole('tab', { name: 'Tab 1' }));
    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveAttribute('aria-selected', 'true');
    expect(onTabChange).toHaveBeenCalledWith('tab1');
  });

  it.each(['tab2', ''])(
    'should prioritize defaultActiveTabKey %j over tabProps.defaultActiveKey',
    (defaultActiveTabKey) => {
      render(
        <Card
          tabList={[
            { key: 'tab1', label: 'Tab 1' },
            { key: defaultActiveTabKey, label: 'Tab 2' },
          ]}
          defaultActiveTabKey={defaultActiveTabKey}
          tabProps={{ defaultActiveKey: 'tab1' }}
        />,
      );

      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
    },
  );

  it('should trigger tabProps.onChange when switching tabs', async () => {
    const onTabPropsChange = jest.fn();
    const onTabChange = jest.fn();
    render(
      <Card
        tabList={[
          { key: 'tab1', label: 'Tab 1' },
          { key: 'tab2', label: 'Tab 2' },
        ]}
        tabProps={{ onChange: onTabPropsChange }}
        onTabChange={onTabChange}
      />,
    );

    await userEvent.setup({ delay: null }).click(screen.getByRole('tab', { name: 'Tab 2' }));

    expect(onTabPropsChange).toHaveBeenCalledWith('tab2');
    expect(onTabChange).toHaveBeenCalledWith('tab2');
  });

  // https://github.com/ant-design/ant-design/issues/59687
  it('should merge tabProps.className into the tabs className', () => {
    const { container } = render(
      <Card tabList={[{ key: 'tab1', label: 'Tab 1' }]} tabProps={{ className: 'custom-tabs' }} />,
    );

    expect(container.querySelector('.ant-tabs')).toHaveClass('ant-card-head-tabs', 'custom-tabs');
  });

  it('should render tabProps.tabBarExtraContent', () => {
    render(
      <Card
        tabList={[{ key: 'tab1', label: 'Tab 1' }]}
        tabProps={{ tabBarExtraContent: 'Tab extra' }}
      />,
    );

    expect(screen.getByText('Tab extra')).toBeInTheDocument();
  });

  it('should prioritize tabBarExtraContent over tabProps.tabBarExtraContent', () => {
    const renderCard = (tabBarExtraContent?: React.ReactNode) => (
      <Card
        tabList={[{ key: 'tab1', label: 'Tab 1' }]}
        tabBarExtraContent={tabBarExtraContent}
        tabProps={{ tabBarExtraContent: 'Tab extra' }}
      />
    );
    const { rerender } = render(renderCard('Card extra'));

    expect(screen.getByText('Card extra')).toBeInTheDocument();
    expect(screen.queryByText('Tab extra')).not.toBeInTheDocument();

    // Only `undefined` falls back to tabProps
    [null, false, 0].forEach((tabBarExtraContent) => {
      rerender(renderCard(tabBarExtraContent));
      expect(screen.queryByText('Tab extra')).not.toBeInTheDocument();
    });

    rerender(renderCard(undefined));
    expect(screen.getByText('Tab extra')).toBeInTheDocument();
  });

  it('tab size extend card size', () => {
    const { container: largeContainer } = render(
      <Card
        title="Card title"
        tabList={[
          {
            key: 'key',
            tab: 'tab',
          },
        ]}
      >
        <p>Card content</p>
      </Card>,
    );
    expect(largeContainer.querySelectorAll('.ant-tabs-large').length === 0).toBeFalsy();

    const { container } = render(
      <Card
        title="Card title"
        tabList={[
          {
            key: 'key',
            tab: 'tab',
          },
        ]}
        size="small"
      >
        <p>Card content</p>
      </Card>,
    );
    expect(container.querySelectorAll('.ant-tabs-small').length === 0).toBeFalsy();
  });

  it('get ref of card', () => {
    const cardRef = React.createRef<HTMLDivElement>();

    render(
      <Card ref={cardRef} title="Card title">
        <p>Card content</p>
      </Card>,
    );

    expect(cardRef.current).toHaveClass('ant-card');
  });

  it('should support Card.Grid nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Card.Grid>>();
    const { container } = render(<Card.Grid ref={ref}>Grid</Card.Grid>);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-card-grid'));
  });

  it('should show tab when tabList is empty', () => {
    const { container } = render(
      <Card title="Card title" tabList={[]} tabProps={{ type: 'editable-card' }}>
        <p>Card content</p>
      </Card>,
    );

    expect(container.querySelector('.ant-tabs')).toBeTruthy();
    expect(container.querySelector('.ant-tabs-nav-add')).toBeTruthy();
  });

  it('should support Card.Meta nativeElement ref', () => {
    const ref = React.createRef<React.ComponentRef<typeof Card.Meta>>();
    const { container } = render(<Card.Meta ref={ref} title="Title" />);

    expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-card-meta'));
  });

  it('correct pass tabList props', () => {
    const { container } = render(
      <Card
        tabList={[
          {
            label: 'Basic',
            key: 'basic',
          },
          {
            tab: 'Deprecated',
            key: 'deprecated',
          },
          {
            tab: 'Disabled',
            key: 'disabled',
            disabled: true,
          },
          {
            tab: 'NotClosable',
            key: 'notClosable',
            closable: false,
          },
        ]}
        tabProps={{
          type: 'editable-card',
        }}
      />,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('should support custom styles', () => {
    const customClassNames: Required<GetProp<CardProps, 'classNames', 'Return'>> = {
      root: 'custom-root',
      header: 'custom-header',
      body: 'custom-body',
      extra: 'custom-extra',
      title: 'custom-title',
      actions: 'custom-actions',
      cover: 'custom-cover',
    };

    const customStyles: Required<GetProp<CardProps, 'styles', 'Return'>> = {
      root: { backgroundColor: 'rgb(255, 0, 0)' },
      header: { backgroundColor: 'rgb(0, 0, 0)' },
      body: { backgroundColor: 'rgb(128, 128, 128)' },
      extra: { backgroundColor: 'rgb(128, 0, 128)' },
      title: { backgroundColor: 'rgb(255, 255, 0)' },
      actions: { backgroundColor: 'rgb(0, 0, 255)' },
      cover: { backgroundColor: 'rgb(0, 128, 0)' },
    };

    const { container } = render(
      <Card
        title="Card title"
        cover="https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png"
        extra="More"
        classNames={customClassNames}
        styles={customStyles}
        actions={[<div key="btn"> button</div>]}
      >
        <p>Card content</p>
      </Card>,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-card');
    const headerElement = container.querySelector<HTMLElement>('.ant-card-head');
    const bodyElement = container.querySelector<HTMLElement>('.ant-card-body');
    const extraElement = container.querySelector<HTMLElement>('.ant-card-extra');
    const titleElement = container.querySelector<HTMLElement>('.ant-card-head-title');
    const actionsElement = container.querySelector<HTMLElement>('.ant-card-actions');
    const coverElement = container.querySelector<HTMLElement>('.ant-card-cover');

    // check classNames
    expect(rootElement).toHaveClass(customClassNames.root);
    expect(headerElement).toHaveClass(customClassNames.header);
    expect(bodyElement).toHaveClass(customClassNames.body);
    expect(extraElement).toHaveClass(customClassNames.extra);
    expect(titleElement).toHaveClass(customClassNames.title);
    expect(actionsElement).toHaveClass(customClassNames.actions);
    expect(coverElement).toHaveClass(customClassNames.cover);

    // check styles
    expect(rootElement).toHaveStyle({ backgroundColor: customStyles.root.backgroundColor });
    expect(headerElement).toHaveStyle({ backgroundColor: customStyles.header.backgroundColor });
    expect(bodyElement).toHaveStyle({ backgroundColor: customStyles.body.backgroundColor });
    expect(extraElement).toHaveStyle({ backgroundColor: customStyles.extra.backgroundColor });
    expect(titleElement).toHaveStyle({ backgroundColor: customStyles.title.backgroundColor });
    expect(actionsElement).toHaveStyle({ backgroundColor: customStyles.actions.backgroundColor });
    expect(coverElement).toHaveStyle({ backgroundColor: customStyles.cover.backgroundColor });
  });

  it('should support custom styles for Card.Meta', () => {
    const { Meta } = Card;
    const customClassNames: Required<GetProp<CardMetaProps, 'classNames', 'Return'>> = {
      root: 'custom-root',
      section: 'custom-section',
      avatar: 'custom-avatar',
      title: 'custom-title',
      description: 'custom-description',
    };

    const customStyles: Required<GetProp<CardMetaProps, 'styles', 'Return'>> = {
      root: { backgroundColor: 'rgb(255, 0, 0)' },
      section: { backgroundColor: 'rgb(0, 0, 0)' },
      avatar: { backgroundColor: 'rgb(128, 128, 128)' },
      title: { backgroundColor: 'rgb(255, 0, 255)' },
      description: { backgroundColor: 'rgb(255, 255, 0)' },
    };

    const { container } = render(
      <Card
        title="Card title"
        cover="https://api.dicebear.com/10.x/lorelei/svg?seed=8"
        extra="More"
        classNames={customClassNames}
        styles={customStyles}
        actions={[<div key="testbtn">button</div>]}
      >
        <Meta
          classNames={customClassNames}
          styles={customStyles}
          avatar={<img alt="testimg" src="https://api.dicebear.com/10.x/lorelei/svg?seed=8" />}
          title="Card Meta title"
          description="This is the description"
        />
      </Card>,
    );

    const rootElement = container.querySelector<HTMLElement>('.ant-card-meta');
    const sectionElement = container.querySelector<HTMLElement>('.ant-card-meta-section');
    const avatarElement = container.querySelector<HTMLElement>('.ant-card-meta-avatar');
    const titleElement = container.querySelector<HTMLElement>('.ant-card-meta-title');
    const descElement = container.querySelector<HTMLElement>('.ant-card-meta-description');

    expect(rootElement).toHaveClass(customClassNames.root);
    expect(sectionElement).toHaveClass(customClassNames.section);
    expect(avatarElement).toHaveClass(customClassNames.avatar);
    expect(titleElement).toHaveClass(customClassNames.title);
    expect(descElement).toHaveClass(customClassNames.description);
    expect(rootElement).toHaveStyle({ backgroundColor: customStyles.root.backgroundColor });
    expect(sectionElement).toHaveStyle({ backgroundColor: customStyles.section.backgroundColor });
    expect(avatarElement).toHaveStyle({ backgroundColor: customStyles.avatar.backgroundColor });
    expect(descElement).toHaveStyle({ backgroundColor: customStyles.description.backgroundColor });
  });

  it('ConfigProvider support variant for card', () => {
    const TestComponent: React.FC = () => {
      const [variant, setVariant] = React.useState<'borderless' | 'outlined'>('outlined');
      const [cardVariant, setCardVariant] = React.useState<'borderless' | 'outlined' | undefined>(
        undefined,
      );

      return (
        <div>
          <button type="button" onClick={() => setVariant('borderless')}>
            Set borderless
          </button>
          <button type="button" onClick={() => setCardVariant('outlined')}>
            Set outlined
          </button>
          <ConfigProvider variant={variant}>
            <Card title="Card title" variant={cardVariant}>
              <p>Card content</p>
            </Card>
          </ConfigProvider>
        </div>
      );
    };

    const { container, getByText } = render(<TestComponent />);

    // Check if the default `ant-card-bordered` exists
    expect(container.querySelector('.ant-card-bordered')).toBeTruthy();

    fireEvent.click(getByText('Set borderless'));
    expect(container.querySelector('.ant-card-bordered')).toBeFalsy();

    fireEvent.click(getByText('Set outlined'));
    expect(container.querySelector('.ant-card-bordered')).toBeTruthy();
  });

  it('should support left and right properties for tabBarExtraContent props', () => {
    const tabBarExtraContent: TabBarExtraContent = {
      left: <span>Left</span>,
      right: <span>Right</span>,
    };

    const { container } = render(
      <Card title="Card title" tabBarExtraContent={tabBarExtraContent}>
        <p>Card content</p>
      </Card>,
    );

    expect(container).toMatchSnapshot();
  });

  it('should render numeric 0 for title, extra, and Card.Meta', () => {
    const { container } = render(
      <Card title={0} extra={0} cover={0}>
        <Card.Meta avatar={0} title={0} description={0} />
      </Card>,
    );

    expect(container.querySelector('.ant-card-head-title')?.textContent).toBe('0');
    expect(container.querySelector('.ant-card-extra')?.textContent).toBe('0');
    expect(container.querySelector('.ant-card-cover')?.textContent).toBe('0');
    expect(container.querySelector('.ant-card-meta-avatar')?.textContent).toBe('0');
    expect(container.querySelector('.ant-card-meta-title')?.textContent).toBe('0');
    expect(container.querySelector('.ant-card-meta-description')?.textContent).toBe('0');
  });
});
