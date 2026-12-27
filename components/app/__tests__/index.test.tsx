import type { FragmentInstance } from 'react';
import React, { useEffect } from 'react';
import { SmileOutlined } from '@ant-design/icons';

import App from '..';
import mountTest from '../../../tests/shared/mountTest';
import rtlTest from '../../../tests/shared/rtlTest';
import { pureRender, render, waitFakeTimer } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { NotificationConfig } from '../../notification/interface';
import type { AppConfig } from '../context';
import { AppConfigContext } from '../context';

describe('App', () => {
  mountTest(App);
  rtlTest(App);

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('single', () => {
    // Sub page
    const MyPage: React.FC = () => {
      const { message } = App.useApp();
      React.useEffect(() => {
        message.success('Good!');
      }, [message]);

      return <div>Hello World</div>;
    };

    // Entry component
    const MyApp: React.FC = () => (
      <App>
        <MyPage />
      </App>
    );

    const { getByText, container } = render(<MyApp />);
    expect(getByText('Hello World')).toBeTruthy();
    expect(container.firstChild).toMatchSnapshot();
  });

  it('should work as message and notification config configured in app', async () => {
    let consumedConfig: AppConfig | undefined;
    const Consumer = () => {
      const { message, notification } = App.useApp();
      consumedConfig = React.useContext(AppConfigContext);

      useEffect(() => {
        message.success('Message 1');
        message.success('Message 2');
        notification.success({ title: 'Notification 1' });
        notification.success({ title: 'Notification 2' });
        notification.success({ title: 'Notification 3' });
      }, [message, notification]);

      return <div />;
    };
    const Wrapper = () => (
      <App message={{ maxCount: 1 }} notification={{ maxCount: 2 }}>
        <Consumer />
      </App>
    );

    render(<Wrapper />);

    await waitFakeTimer();

    expect(consumedConfig?.message).toStrictEqual({ maxCount: 1 });
    expect(consumedConfig?.notification).toStrictEqual({ maxCount: 2 });

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(1);
    expect(document.querySelectorAll('.ant-notification-notice')).toHaveLength(2);
  });

  it('should be a merged config configured in nested app', async () => {
    let offsetConsumedConfig: AppConfig | undefined;
    let maxCountConsumedConfig: AppConfig | undefined;
    const OffsetConsumer = () => {
      offsetConsumedConfig = React.useContext(AppConfigContext);
      return <div />;
    };
    const MaxCountConsumer = () => {
      maxCountConsumedConfig = React.useContext(AppConfigContext);
      return <div />;
    };
    const Wrapper = () => (
      <App message={{ maxCount: 1 }} notification={{ maxCount: 2 }}>
        <App message={{ top: 32 }} notification={{ top: 96 }}>
          <OffsetConsumer />
        </App>
        <MaxCountConsumer />
      </App>
    );

    render(<Wrapper />);

    expect(offsetConsumedConfig?.message).toStrictEqual({ maxCount: 1, top: 32 });
    expect(offsetConsumedConfig?.notification).toStrictEqual({ maxCount: 2, top: 96 });
    expect(maxCountConsumedConfig?.message).toStrictEqual({ maxCount: 1 });
    expect(maxCountConsumedConfig?.notification).toStrictEqual({ maxCount: 2 });
  });

  it('should respect config from props in priority', async () => {
    let config: AppConfig | undefined;
    const Consumer = () => {
      config = React.useContext(AppConfigContext);
      return <div />;
    };
    const Wrapper = () => (
      <App message={{ maxCount: 10, top: 20 }} notification={{ maxCount: 30, bottom: 40 }}>
        <App message={{ maxCount: 11 }} notification={{ bottom: 41 }}>
          <Consumer />
        </App>
      </App>
    );

    render(<Wrapper />);

    expect(config?.message).toStrictEqual({ maxCount: 11, top: 20 });
    expect(config?.notification).toStrictEqual({ maxCount: 30, bottom: 41 });
  });

  it('should keep the notification instance stable with an inline notification config', () => {
    const instances = new Set<ReturnType<typeof App.useApp>['notification']>();
    const Consumer = () => {
      instances.add(App.useApp().notification);
      return null;
    };
    const Demo = () => (
      <App notification={{ placement: 'bottomLeft' }}>
        <Consumer />
      </App>
    );

    const { rerender } = pureRender(<Demo />);
    rerender(<Demo />);
    rerender(<Demo />);
    expect(instances.size).toBe(1);
  });

  it('should respect notification placement config from props in priority', async () => {
    let consumedConfig: AppConfig | undefined;

    const Consumer = () => {
      const { notification } = App.useApp();
      consumedConfig = React.useContext(AppConfigContext);

      useEffect(() => {
        notification.success({ title: 'Notification 1' });
        notification.success({ title: 'Notification 2' });
        notification.success({ title: 'Notification 3' });
      }, [notification]);

      return <div />;
    };

    const config: NotificationConfig = {
      placement: 'bottomLeft',
      top: 100,
      bottom: 50,
    };

    const Wrapper = () => (
      <App notification={config}>
        <Consumer />
      </App>
    );

    render(<Wrapper />);
    await waitFakeTimer();

    expect(consumedConfig?.notification).toStrictEqual(config);
    expect(
      document.querySelector<HTMLElement>('.ant-notification-topRight'),
    ).not.toBeInTheDocument();
    const notification = document.querySelector<HTMLElement>('.ant-notification-bottomLeft')!;
    expect(notification).toHaveStyle({
      top: 'auto',
      left: '0px',
      '--notification-bottom': '50px',
    });
    // jsdom 31 resolves the offset against the 24px edge margin.
    expect([
      'calc(var(--notification-bottom, var(--notification-margin-edge, 0px)) - var(--notification-margin-edge, 0px))',
      '26px',
    ]).toContain(getComputedStyle(notification).bottom);
  });

  it('support className', () => {
    const { container } = render(
      <App className="test-class">
        <div>test</div>
      </App>,
    );
    expect(container.querySelector<HTMLDivElement>('.ant-app')).toHaveClass('test-class');
  });

  it('support style', () => {
    const { container } = render(
      <App style={{ color: 'blue' }}>
        <div>test</div>
      </App>,
    );
    expect(container.querySelector<HTMLDivElement>('.ant-app')).toHaveStyle(
      'color: rgb(0, 0, 255);',
    );
  });

  // https://github.com/ant-design/ant-design/issues/41197#issuecomment-1465803061
  describe('restIcon style', () => {
    beforeEach(() => {
      Array.from(document.querySelectorAll('style')).forEach((style) => {
        style.parentNode?.removeChild(style);
      });
    });

    it('should work by default', () => {
      const { container } = render(
        <App>
          <SmileOutlined />
        </App>,
      );

      expect(container.querySelector('.anticon')).toBeTruthy();
      const dynamicStyles = Array.from(document.querySelectorAll('style[data-css-hash]'));
      // Self-contained .anticon style
      const regex = /(?:^|\})\s*\.anticon\s*{[^}]*}/;
      expect(
        dynamicStyles.some((style) => {
          const { innerHTML } = style;
          return regex.test(innerHTML);
        }),
      ).toBeTruthy();
    });
  });

  describe('component', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    afterEach(() => {
      errorSpy.mockReset();
    });

    afterAll(() => {
      errorSpy.mockRestore();
    });

    it('replace', () => {
      const { container } = render(
        <App component="section">
          <p />
        </App>,
      );

      expect(container.querySelector('section.ant-app')).toBeTruthy();
    });

    it('should not warn if component is false', () => {
      const { container } = render(
        <ConfigProvider>
          <App component={false}>
            <p />
          </App>
        </ConfigProvider>,
      );
      expect(container.querySelector<HTMLDivElement>('.ant-app')).toBeNull();
      expect(errorSpy).not.toHaveBeenCalled();
    });

    it('should warn if component is false and root props are provided', () => {
      render(
        <App
          component={false}
          className="custom-class"
          rootClassName="custom-root-class"
          style={{ color: 'red' }}
        >
          <p />
        </App>,
      );

      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: App] When using cssVar, ensure `component` is assigned a valid React component string.',
      );
    });

    it('should warn if component is false and context root props are provided', () => {
      render(
        <ConfigProvider app={{ className: 'custom-class', style: { color: 'red' } }}>
          <App component={false}>
            <p />
          </App>
        </ConfigProvider>,
      );

      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: App] When using cssVar, ensure `component` is assigned a valid React component string.',
      );
    });

    it('should handle ref with component false based on React version', () => {
      const fragmentRef = React.createRef<FragmentInstance>();
      const { getByRole } = render(
        <App ref={fragmentRef} component={false}>
          <button type="button">First</button>
          <button type="button">Last</button>
        </App>,
      );

      const [major, minor] = React.version.split('.').map((number) => Number.parseInt(number, 10));
      const supportFragmentRef = major > 19 || (major === 19 && minor >= 3);

      if (supportFragmentRef) {
        fragmentRef.current?.focusLast();
        expect(getByRole('button', { name: 'Last' })).toHaveFocus();
        expect(errorSpy).not.toHaveBeenCalled();
      } else {
        expect(fragmentRef.current).toBeNull();
        expect(errorSpy).toHaveBeenCalledWith(
          'Warning: [antd: App] `ref` is not supported when `component` is `false`. Please provide a valid `component` instead.',
        );
      }
    });

    it('App should support Ref', () => {
      const domRef = React.createRef<HTMLSpanElement>();
      const { container } = render(<App ref={domRef} className="bamboo" component="span" />);
      expect(domRef.current).toBe(container.querySelector('.bamboo'));
    });
  });
});
