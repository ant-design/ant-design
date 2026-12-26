import React from 'react';

import message, { actDestroy, actWrapper } from '..';
import { act, fireEvent, waitFakeTimer } from '../../../tests/utils';
import App from '../../app';
import ConfigProvider, { defaultPrefixCls } from '../../config-provider';
import { awaitPromise, triggerMotionEnd } from './util';

// TODO: Remove this. Mock for React 19
jest.mock('react-dom', () => {
  const realReactDOM = jest.requireActual('react-dom');

  if (realReactDOM.version.startsWith('19')) {
    const realReactDOMClient = jest.requireActual('react-dom/client');
    realReactDOM.createRoot = realReactDOMClient.createRoot;
  }

  return realReactDOM;
});

describe('message.config', () => {
  const topInset =
    'calc(var(--notification-top, var(--notification-margin-edge, 0px)) - var(--notification-margin-edge, 0px))';

  beforeAll(() => {
    actWrapper(act);
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(async () => {
    // Clean up
    message.destroy();
    await triggerMotionEnd();

    jest.useRealTimers();

    await awaitPromise();
  });

  it('should be able to config top', async () => {
    message.config({
      top: 100,
    });
    message.info('whatever');
    await awaitPromise();
    expect(document.querySelector('.ant-message')).toHaveStyle({
      top: topInset,
      '--notification-top': '100px',
    });
  });

  it('should be able to config top with string value', async () => {
    message.config({
      top: '10vh',
    });

    message.info('test message');
    await awaitPromise();

    expect(document.querySelector('.ant-message')).toHaveStyle({
      top: topInset,
      '--notification-top': '10vh',
    });
  });

  it('should be able to config rtl', async () => {
    message.config({
      rtl: true,
    });

    message.info('whatever');
    await awaitPromise();

    expect(document.querySelector('.ant-message-rtl')).toBeTruthy();
  });

  it('should be able to config getContainer', async () => {
    const div = document.createElement('div');
    div.className = 'custom-container';
    document.body.appendChild(div);

    message.config({
      getContainer: () => div,
    });

    message.info('whatever');
    await awaitPromise();

    expect(div.querySelector('.ant-message')).toBeTruthy();

    message.config({
      getContainer: undefined,
    });

    document.body.removeChild(div);
  });

  it('should be able to config maxCount', async () => {
    message.config({
      maxCount: 5,
    });
    for (let i = 0; i < 10; i += 1) {
      message.info('test');
    }

    message.info('last');
    await awaitPromise();

    const noticeWithoutLeaving = Array.from(
      document.querySelectorAll('.ant-message-notice'),
    ).filter((ele) => !ele.classList.contains('ant-message-fade-leave'));

    expect(noticeWithoutLeaving).toHaveLength(5);
    expect(noticeWithoutLeaving[4].textContent).toBe('last');

    await triggerMotionEnd();
    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);

    message.config({
      maxCount: undefined,
    });
  });

  it('should be able to config duration', async () => {
    message.config({
      duration: 5,
    });

    message.info('last');
    await awaitPromise();

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(1);

    act(() => {
      jest.advanceTimersByTime(4000);
    });

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(1);

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    await triggerMotionEnd();

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);

    message.config({
      duration: undefined,
    });
  });

  it('customize prefix should auto get transition prefixCls', async () => {
    message.config({
      prefixCls: 'light-message',
    });

    message.info('bamboo');
    await awaitPromise();

    expect(document.querySelector('.light-message-fade')).toBeTruthy();

    message.config({
      prefixCls: undefined,
    });
  });

  it('should be able to global config rootPrefixCls', async () => {
    ConfigProvider.config({ prefixCls: 'prefix-test', iconPrefixCls: 'bamboo' });

    message.info('last');
    await awaitPromise();

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);
    expect(document.querySelectorAll('.prefix-test-message-notice')).toHaveLength(1);
    expect(document.querySelectorAll('.bamboo-info-circle')).toHaveLength(1);
    ConfigProvider.config({ prefixCls: defaultPrefixCls, iconPrefixCls: null! });
  });

  it('should be able to config prefixCls', async () => {
    message.config({
      prefixCls: 'prefix-test',
    });

    message.info('last');
    await awaitPromise();

    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);
    expect(document.querySelectorAll('.prefix-test-notice')).toHaveLength(1);
    message.config({
      prefixCls: '', // can be set to empty, ant default value is set in ConfigProvider
    });
  });

  it('should be able to config transitionName', async () => {
    message.config({
      transitionName: '',
    });

    message.info('last');
    await awaitPromise();

    expect(document.querySelector('.ant-message-notice')).toBeTruthy();
    expect(document.querySelectorAll('.ant-message-fade-enter')).toHaveLength(0);
    message.config({
      transitionName: undefined,
    });
  });

  it('should be able to config getContainer, although messageInstance already exists', async () => {
    function createContainer(): [HTMLElement, VoidFunction] {
      const container = document.createElement('div');
      document.body.appendChild(container);
      return [
        container,
        () => {
          document.body.removeChild(container);
        },
      ];
    }
    const [container1, removeContainer1] = createContainer();
    const [container2, removeContainer2] = createContainer();
    expect(container1.querySelector('.ant-message-notice')).toBeFalsy();
    expect(container2.querySelector('.ant-message-notice')).toBeFalsy();

    message.config({
      getContainer: () => container1,
    });
    const messageText1 = 'mounted in container1';

    message.info(messageText1);
    await awaitPromise();
    expect(container1.querySelector('.ant-message-notice')!.textContent).toBe(messageText1);

    // Config will directly change container
    message.config({
      getContainer: () => container2,
    });
    const messageText2 = 'mounted in container2';

    message.info(messageText2);
    expect(container2.querySelectorAll('.ant-message-notice')[1]!.textContent).toBe(messageText2);

    removeContainer1();
    removeContainer2();
    message.config({ getContainer: undefined });
  });
  it('should be able to config holderRender', async () => {
    actDestroy();
    ConfigProvider.config({
      holderRender: (children) => (
        <ConfigProvider prefixCls="test" iconPrefixCls="icon">
          {children}
        </ConfigProvider>
      ),
    });

    message.info('last');
    await awaitPromise();

    expect(document.querySelectorAll('.ant-message')).toHaveLength(0);
    expect(document.querySelectorAll('.anticon-info-circle')).toHaveLength(0);
    expect(document.querySelectorAll('.test-message')).toHaveLength(1);
    expect(document.querySelectorAll('.icon-info-circle')).toHaveLength(1);
    ConfigProvider.config({ holderRender: undefined });
  });
  it('should be able to config holderRender config rtl', async () => {
    document.body.innerHTML = '';
    actDestroy();
    ConfigProvider.config({
      holderRender: (children) => <ConfigProvider direction="rtl">{children}</ConfigProvider>,
    });
    message.info('last');
    await awaitPromise();
    expect(document.querySelector('.ant-message-rtl')).toBeTruthy();

    document.body.innerHTML = '';
    actDestroy();
    message.config({ rtl: true });
    message.info('last');
    await awaitPromise();
    expect(document.querySelector('.ant-message-rtl')).toBeTruthy();

    document.body.innerHTML = '';
    actDestroy();
    message.config({ rtl: false });
    message.info('last');
    await awaitPromise();
    expect(document.querySelector('.ant-message-rtl')).toBeFalsy();

    message.config({ rtl: undefined });
    ConfigProvider.config({ holderRender: undefined });
  });

  it('should be able to config holderRender and static config', async () => {
    // level 1
    document.body.innerHTML = '';
    actDestroy();
    ConfigProvider.config({ prefixCls: 'prefix-1' });
    message.info('last');
    await awaitPromise();
    expect(document.querySelectorAll('.prefix-1-message')).toHaveLength(1);

    // level 2
    document.body.innerHTML = '';
    actDestroy();
    ConfigProvider.config({
      prefixCls: 'prefix-1',
      holderRender: (children) => <ConfigProvider prefixCls="prefix-2">{children}</ConfigProvider>,
    });
    message.info('last');
    await awaitPromise();
    expect(document.querySelectorAll('.prefix-2-message')).toHaveLength(1);

    // level 3
    document.body.innerHTML = '';
    actDestroy();
    message.config({ prefixCls: 'prefix-3-message' });
    message.info('last');
    await awaitPromise();
    expect(document.querySelectorAll('.prefix-3-message')).toHaveLength(1);

    // clear config
    message.config({ prefixCls: '' });
    ConfigProvider.config({ prefixCls: '', iconPrefixCls: '', holderRender: undefined });
  });
  it('should be able to config holderRender use App', async () => {
    document.body.innerHTML = '';
    actDestroy();
    ConfigProvider.config({
      holderRender: (children) => <App message={{ maxCount: 1 }}>{children}</App>,
    });

    message.info('last');
    message.info('last');
    await awaitPromise();
    const noticeWithoutLeaving = Array.from(
      document.querySelectorAll('.ant-message-notice'),
    ).filter((ele) => !ele.classList.contains('ant-message-fade-leave'));

    expect(noticeWithoutLeaving).toHaveLength(1);
    ConfigProvider.config({ holderRender: undefined });
  });

  it('should be able to config pauseOnHover for static methods', async () => {
    document.body.innerHTML = '';
    actDestroy();
    message.config({
      pauseOnHover: false,
    });

    message.info({ content: 'bamboo', duration: 3 });
    await awaitPromise();
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();

    // Timer should keep running even when hover
    fireEvent.mouseEnter(document.querySelector('.ant-message-notice-wrapper')!);
    await waitFakeTimer(16, 200);
    expect(document.querySelector('.ant-message-fade-leave')).toBeTruthy();

    message.config({
      pauseOnHover: undefined,
    });
  });

  it('should be able to config transitionName for static methods', async () => {
    document.body.innerHTML = '';
    actDestroy();
    message.config({
      transitionName: 'my-message-slide',
    });

    message.info('last');
    await awaitPromise();
    expect(
      document.querySelector('.my-message-slide-appear, .my-message-slide-enter'),
    ).toBeTruthy();

    message.config({
      transitionName: undefined,
    });
  });

  it('should be able to config classNames and styles for static methods', async () => {
    document.body.innerHTML = '';
    actDestroy();
    message.config({
      classNames: { root: 'global-message-root' },
      styles: { root: { color: 'rgb(255, 0, 0)' } },
    });

    message.info('last');
    await awaitPromise();

    const root = document.querySelector('.global-message-root');
    expect(root).toBeTruthy();
    expect(root).toHaveStyle({ color: 'rgb(255, 0, 0)' });

    message.config({
      classNames: undefined,
      styles: undefined,
    });
  });

  it('should not call a function-form classNames config for the static shortcut methods', async () => {
    document.body.innerHTML = '';
    actDestroy();
    const spy = jest.fn(() => ({}));
    message.config({ classNames: spy });

    message.info('bamboo');
    await awaitPromise();
    expect(spy).not.toHaveBeenCalled();
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();

    message.config({ classNames: undefined });
  });

  it('should keep resolving a function-form classNames config per message for message.open', async () => {
    document.body.innerHTML = '';
    actDestroy();
    const seen: unknown[] = [];
    message.config({
      classNames: ({ props }) => {
        seen.push(props.content);
        return {};
      },
    });

    message.open({ content: 'bamboo' });
    await awaitPromise();
    expect(seen).toEqual(['bamboo']);
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();

    message.config({ classNames: undefined });
  });

  it('should let per-call classNames and styles replace the global config object', async () => {
    const resetHolder = async () => {
      message.destroy();
      await triggerMotionEnd();
      document.body.innerHTML = '';
      actDestroy();
    };

    message.config({
      classNames: { root: 'global-root', title: 'global-title' },
      styles: { root: { color: 'rgb(255, 0, 0)' } },
    });

    // Global only through a shortcut method
    message.success('bamboo');
    await awaitPromise();
    expect(document.querySelector('.global-root')).toBeTruthy();
    expect(document.querySelector('.global-title')).toBeTruthy();
    expect(document.querySelector('.global-root')).toHaveStyle({ color: 'rgb(255, 0, 0)' });
    await resetHolder();

    // Per-call object replaces the global object through a shortcut method:
    // no leftover global class and no duplicated class
    message.success({
      content: 'bamboo',
      classNames: { root: 'call-root' },
      styles: { root: { color: 'rgb(0, 0, 255)' } },
    });
    await awaitPromise();
    const callRoot = document.querySelector('.call-root');
    expect(callRoot).toBeTruthy();
    expect(callRoot).toHaveStyle({ color: 'rgb(0, 0, 255)' });
    expect(document.querySelector('.global-root')).toBeFalsy();
    expect(document.querySelector('.global-title')).toBeFalsy();
    expect(callRoot!.className.split(/\s+/).filter((cls) => cls === 'call-root')).toHaveLength(1);
    await resetHolder();

    // Per-call empty object means none through a shortcut method
    message.success({ content: 'bamboo', classNames: {}, styles: {} });
    await awaitPromise();
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();
    expect(document.querySelector('.global-root')).toBeFalsy();
    expect(document.querySelector('.global-title')).toBeFalsy();
    await resetHolder();

    // Per-call object replaces the global object through message.open()
    message.open({
      content: 'bamboo',
      classNames: { root: 'open-root' },
      styles: { root: { color: 'rgb(0, 255, 0)' } },
    });
    await awaitPromise();
    const openRoot = document.querySelector('.open-root');
    expect(openRoot).toBeTruthy();
    expect(openRoot).toHaveStyle({ color: 'rgb(0, 255, 0)' });
    expect(document.querySelector('.global-root')).toBeFalsy();
    expect(document.querySelector('.global-title')).toBeFalsy();
    expect(openRoot!.className.split(/\s+/).filter((cls) => cls === 'open-root')).toHaveLength(1);
    await resetHolder();

    // Per-call empty object means none through message.open()
    message.open({ content: 'bamboo', classNames: {}, styles: {} });
    await awaitPromise();
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();
    expect(document.querySelector('.global-root')).toBeFalsy();
    expect(document.querySelector('.global-title')).toBeFalsy();

    message.config({ classNames: undefined, styles: undefined });
  });

  it('should keep the (content, duration, onClose) overload under global semantic config', async () => {
    document.body.innerHTML = '';
    actDestroy();
    const onClose = jest.fn();
    message.config({
      classNames: { root: 'global-overload-root' },
      styles: { root: { color: 'rgb(255, 0, 0)' } },
    });

    message.success('text', 2, onClose);
    await awaitPromise();

    // Global semantic config is still merged into the positional call
    expect(document.querySelector('.global-overload-root')).toBeTruthy();

    // Per-call duration drives the close timer
    act(() => {
      jest.advanceTimersByTime(1500);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(document.querySelector('.ant-message-fade-leave')).toBeFalsy();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    // Leaving before the helper flushes the timers, so the duration is really 2s
    await awaitPromise();
    expect(document.querySelector('.ant-message-fade-leave')).toBeTruthy();
    await triggerMotionEnd();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);

    message.config({ classNames: undefined, styles: undefined });
  });

  it('should keep the (content, onClose) overload with the default duration under global semantic config', async () => {
    document.body.innerHTML = '';
    actDestroy();
    const onClose = jest.fn();
    message.config({
      classNames: { root: 'global-overload-root' },
      styles: { root: { color: 'rgb(255, 0, 0)' } },
    });

    message.success('text', onClose);
    await awaitPromise();

    // Global semantic config is still merged into the positional call
    expect(document.querySelector('.global-overload-root')).toBeTruthy();

    // Default duration (3s) still applies
    act(() => {
      jest.advanceTimersByTime(2500);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(document.querySelector('.ant-message-fade-leave')).toBeFalsy();

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    // Leaving before the helper flushes the timers, so the duration is really 3s
    await awaitPromise();
    expect(document.querySelector('.ant-message-fade-leave')).toBeTruthy();
    await triggerMotionEnd();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('.ant-message-notice')).toHaveLength(0);

    message.config({ classNames: undefined, styles: undefined });
  });

  it('should apply message.config called after the holder is mounted', async () => {
    document.body.innerHTML = '';
    actDestroy();

    // Mount the holder first
    message.success('bamboo');
    await awaitPromise();
    expect(document.querySelector('.ant-message-notice')).toBeTruthy();

    // Holder-level keys reach the already-mounted holder through the sync
    message.config({ transitionName: 'late-slide' });
    // Per-message keys are read at call time
    message.config({
      classNames: { root: 'late-root' },
      styles: { root: { color: 'rgb(12, 34, 56)' } },
    });

    message.success('again');
    await awaitPromise();

    const lateRoot = document.querySelector('.late-root');
    expect(lateRoot).toBeTruthy();
    expect(lateRoot).toHaveStyle({ color: 'rgb(12, 34, 56)' });
    expect(document.querySelector('.late-slide-appear, .late-slide-enter')).toBeTruthy();

    message.config({
      transitionName: undefined,
      classNames: undefined,
      styles: undefined,
    });
  });
});
