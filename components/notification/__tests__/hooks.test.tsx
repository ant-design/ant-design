import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import { render as testLibRender } from '@testing-library/react';

import notification from '..';
import { act, fireEvent, pureRender, render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import zhTW from '../../locale/zh_TW';
import type { NotificationConfig, NotificationInstance } from '../interface';

describe('notification.hooks', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it.each([null, false])('uses closeIcon=%s from the context around the holder', (closeIcon) => {
    let api: ReturnType<typeof notification.useNotification>[0];
    const Demo = ({ closeIcon: icon }: { closeIcon: React.ReactNode }) => {
      const [instance, holder] = notification.useNotification();
      api = instance;
      return <ConfigProvider notification={{ closeIcon: icon }}>{holder}</ConfigProvider>;
    };
    const { rerender } = render(<Demo closeIcon={closeIcon} />);
    act(() => {
      api.open({ key: 'first', title: 'Persistent notification', duration: 0 });
    });
    expect(document.querySelector('.ant-notification-notice-close')).toBeNull();

    act(() => {
      api.open({
        key: 'first',
        title: 'Closable notification',
        duration: 0,
        closeIcon: <span>Notice close icon</span>,
      });
    });
    expect(document.querySelector('.ant-notification-notice-close')).toHaveTextContent(
      'Notice close icon',
    );

    rerender(<Demo closeIcon={<span>Context close icon</span>} />);
    act(() => {
      api.open({ key: 'first', title: 'Updated configuration', duration: 0 });
    });
    expect(document.querySelector('.ant-notification-notice-close')).toHaveTextContent(
      'Context close icon',
    );

    rerender(<Demo closeIcon={closeIcon} />);
    act(() => {
      api.open({ key: 'first', title: 'Updated persistent configuration', duration: 0 });
    });
    expect(document.querySelector('.ant-notification-notice-close')).toBeNull();
  });

  it('should work', () => {
    const Context = React.createContext('light');

    const Demo: React.FC = () => {
      const [api, holder] = notification.useNotification();

      return (
        <ConfigProvider prefixCls="my-test">
          <Context.Provider value="bamboo">
            <button
              type="button"
              onClick={() => {
                api.open({
                  title: null,
                  description: (
                    <Context.Consumer>
                      {(name) => <span className="hook-test-result">{name}</span>}
                    </Context.Consumer>
                  ),
                  duration: 0,
                });
              }}
            >
              test
            </button>
            {holder}
          </Context.Provider>
        </ConfigProvider>
      );
    };

    const { container } = render(<Demo />);

    fireEvent.click(container.querySelector('button')!);
    expect(document.querySelectorAll('.my-test-notification-notice')).toHaveLength(1);
    expect(document.querySelector('.hook-test-result')!.textContent).toBe('bamboo');
  });

  it('should work with success', () => {
    const Context = React.createContext('light');

    const Demo: React.FC = () => {
      const [api, holder] = notification.useNotification();

      return (
        <ConfigProvider prefixCls="my-test">
          <Context.Provider value="bamboo">
            <button
              type="button"
              onClick={() => {
                api.success({
                  title: null,
                  description: (
                    <Context.Consumer>
                      {(name) => <span className="hook-test-result">{name}</span>}
                    </Context.Consumer>
                  ),
                  duration: 0,
                });
              }}
            >
              test
            </button>
            {holder}
          </Context.Provider>
        </ConfigProvider>
      );
    };

    const { container } = render(<Demo />);
    fireEvent.click(container.querySelector('button')!);
    expect(document.querySelectorAll('.my-test-notification-notice')).toHaveLength(1);
    expect(document.querySelectorAll('.anticon-check-circle')).toHaveLength(1);
    expect(document.querySelector('.hook-test-result')!.textContent).toBe('bamboo');
  });

  it('should use the locale around the context holder for the close button', () => {
    const Demo = () => {
      const [api, holder] = notification.useNotification();

      return (
        <>
          <button
            type="button"
            onClick={() => {
              api.open({ title: 'Notification', duration: 0 });
            }}
          >
            Open notification
          </button>
          <ConfigProvider locale={zhTW}>{holder}</ConfigProvider>
        </>
      );
    };

    const { getByRole } = render(<Demo />);
    fireEvent.click(getByRole('button', { name: 'Open notification' }));

    expect(document.querySelector('.ant-notification-notice-close')).toHaveAttribute(
      'aria-label',
      '關閉',
    );
  });

  it('should be same hook', () => {
    let count = 0;

    const Demo: React.FC = () => {
      const [, forceUpdate] = React.useState([]);
      const [api] = notification.useNotification();
      React.useEffect(() => {
        count += 1;
        expect(count).toBe(1);
        forceUpdate([]);
      }, [api]);

      return null;
    };

    pureRender(<Demo />);
  });

  it('should keep the api stable when the config is an inline object', () => {
    const Demo = ({ error }: { error: string }) => {
      const [api, holder] = notification.useNotification({ placement: 'bottomRight' });

      React.useEffect(() => {
        api.error({ title: error, duration: 0 });
      }, [api, error]);

      return holder;
    };

    const { rerender } = pureRender(<Demo error="first" />);
    rerender(<Demo error="first" />);
    rerender(<Demo error="first" />);
    expect(document.querySelectorAll('.ant-notification-notice')).toHaveLength(1);

    rerender(<Demo error="second" />);
    expect(document.querySelectorAll('.ant-notification-notice')).toHaveLength(2);
  });

  it('should open with the latest config', () => {
    let firstApi: NotificationInstance | undefined;
    const Demo = (config: NotificationConfig) => {
      const [api, holder] = notification.useNotification(config);
      firstApi ??= api;
      return holder;
    };

    const { rerender } = pureRender(<Demo placement="topLeft" closeIcon={null} />);
    act(() => {
      firstApi!.open({ title: 'first', duration: 0 });
    });
    expect(document.querySelector('.ant-notification-topLeft')).toHaveTextContent('first');
    expect(document.querySelector('.ant-notification-notice-close')).toBeNull();

    rerender(<Demo placement="bottomRight" closeIcon="Dismiss" />);
    act(() => {
      firstApi!.open({ title: 'second', duration: 0 });
    });
    expect(document.querySelector('.ant-notification-bottomRight')).toHaveTextContent('second');
    expect(document.querySelector('.ant-notification-notice-close')).toHaveTextContent('Dismiss');
  });

  it('should open with the committed config while a transition is suspended', () => {
    const pending = new Promise<void>(() => {});
    const Suspender = ({ suspend }: { suspend: boolean }) => {
      if (suspend) {
        throw pending;
      }
      return null;
    };
    const Demo = ({ suspend = false, ...config }: NotificationConfig & { suspend?: boolean }) => {
      const [api, holder] = notification.useNotification(config);
      return (
        <>
          {holder}
          <button type="button" onClick={() => api.open({ title: 'notice', duration: 0 })}>
            Open
          </button>
          <Suspender suspend={suspend} />
        </>
      );
    };
    const getDemo = (props: React.ComponentProps<typeof Demo>) => (
      <React.Suspense fallback="loading">
        <Demo {...props} />
      </React.Suspense>
    );

    const { container, rerender } = pureRender(getDemo({ placement: 'topLeft', closeIcon: 'Old' }));
    act(() => {
      React.startTransition(() => {
        rerender(getDemo({ placement: 'bottomRight', closeIcon: 'New', suspend: true }));
      });
    });
    expect(container).not.toHaveTextContent('loading');

    fireEvent.click(container.querySelector('button')!);
    expect(document.querySelector('.ant-notification-notice-close')).toHaveTextContent('Old');
    expect(document.querySelector('.ant-notification-topLeft')).toHaveTextContent('notice');
    expect(document.querySelector('.ant-notification-bottomRight')).toBeNull();
  });

  describe('not break in effect', () => {
    it('basic', () => {
      const Demo = () => {
        const [api, holder] = notification.useNotification();

        React.useEffect(() => {
          api.info({
            title: null,
            description: <div className="bamboo" />,
          });
        }, []);

        return holder;
      };

      render(<Demo />);

      expect(document.querySelector('.bamboo')).toBeTruthy();
    });

    it('warning if user call update in render', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const Demo = () => {
        const [api, holder] = notification.useNotification();
        const calledRef = React.useRef(false);

        if (!calledRef.current) {
          api.info({
            title: null,
            description: <div className="bamboo" />,
          });
          calledRef.current = true;
        }

        return holder;
      };

      render(<Demo />);

      expect(document.querySelector('.bamboo')).toBeFalsy();
      expect(errorSpy).toHaveBeenCalledWith(
        'Warning: [antd: Notification] You are calling notice in render which will break in React 18 concurrent mode. Please trigger in effect instead.',
      );

      errorSpy.mockRestore();
    });
  });

  it('not export style in SSR', () => {
    const cache = createCache();

    const Demo = () => {
      const [, holder] = notification.useNotification();

      return <StyleProvider cache={cache}>{holder}</StyleProvider>;
    };

    render(<Demo />);

    const styleText = extractStyle(cache, true);
    expect(styleText).not.toContain('.ant-notification');
  });

  it('disable stack', () => {
    const Demo = () => {
      const [api, holder] = notification.useNotification({ stack: false });

      React.useEffect(() => {
        api.info({
          title: null,
          description: 'test',
        });
      }, []);

      return holder;
    };

    render(<Demo />);

    expect(document.querySelector('.ant-notification-stack')).toBeFalsy();
  });

  it('support duration', () => {
    const Demo = () => {
      const [api, holder] = notification.useNotification({ duration: 1.5 });

      return (
        <>
          <a
            onClick={() => {
              api.info({
                title: null,
                description: 'test',
              });
            }}
          >
            Show
          </a>
          {holder}
        </>
      );
    };

    const { container } = render(<Demo />);
    fireEvent.click(container.querySelector('a')!);

    function getNoticeCount() {
      return Array.from(document.querySelectorAll('.ant-notification-notice')).filter(
        (node) => !node.classList.contains('ant-notification-fade-leave'),
      ).length;
    }

    // Pass 1s
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(getNoticeCount()).toBe(1);

    // Pass 2s
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(getNoticeCount()).toBe(0);
  });

  it('should hide close btn when closeIcon setting to null or false', () => {
    const Demo = () => {
      const Holder = (className: string, closeIcon?: React.ReactNode) => {
        const [api, holder] = notification.useNotification({ closeIcon });

        React.useEffect(() => {
          api.info({
            className,
            title: 'Notification Title',
            duration: 0,
          });
        }, []);

        return holder;
      };

      return (
        <>
          {Holder('normal')}
          {Holder('custom', <span className="custom-close-icon">Close</span>)}
          {Holder('with-null', null)}
          {Holder('with-false', false)}
        </>
      );
    };

    // We use origin testing lib here since StrictMode will render multiple times
    testLibRender(<Demo />);

    expect(document.querySelectorAll('.normal .ant-notification-notice-close').length).toBe(1);
    expect(document.querySelectorAll('.custom .custom-close-icon').length).toBe(1);
    expect(document.querySelectorAll('.with-null .ant-notification-notice-close').length).toBe(0);
    expect(document.querySelectorAll('.with-false .ant-notification-notice-close').length).toBe(0);
  });
});
