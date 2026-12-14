import React from 'react';

import ConfigProvider from '..';
import { act, fireEvent, render, waitFakeTimer } from '../../../tests/utils';
import Affix from '../../affix';
import Anchor from '../../anchor';

describe('ConfigProvider.getTargetContainer', () => {
  it('affixes and releases when the host of a shadow root created in an iframe scrolls', async () => {
    jest.useFakeTimers();
    const iframe = document.body.appendChild(document.createElement('iframe'));
    const host = iframe.contentDocument!.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    document.body.appendChild(host);
    const onChange = jest.fn();

    try {
      const { container } = render(
        <ConfigProvider getTargetContainer={() => shadow}>
          <Affix onChange={onChange}>Content</Affix>
        </ConfigProvider>,
        { container: host },
      );
      container.firstElementChild!.getBoundingClientRect = () =>
        new DOMRect(0, 20 - host.scrollTop, 100, 20);
      await waitFakeTimer();
      expect(onChange).not.toHaveBeenCalled();

      fireEvent.scroll(host, { target: { scrollTop: 40 } });
      await waitFakeTimer();
      expect(onChange).toHaveBeenLastCalledWith(true);

      fireEvent.scroll(host, { target: { scrollTop: 0 } });
      await waitFakeTimer();
      expect(onChange).toHaveBeenLastCalledWith(false);
    } finally {
      iframe.remove();
      host.remove();
      jest.useRealTimers();
    }
  });

  it('uses the shadow host for Anchor scroll events', () => {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const listen = jest.spyOn(host, 'addEventListener');

    render(
      <ConfigProvider getTargetContainer={() => shadow}>
        <Anchor affix={false} items={[{ key: 'api', href: '#api', title: 'API' }]} />
      </ConfigProvider>,
    );

    expect(listen).toHaveBeenCalledWith('scroll', expect.any(Function));
  });

  it('Affix', () => {
    jest.useFakeTimers();
    const getTargetContainer = jest.fn(() => window);
    render(
      <ConfigProvider getTargetContainer={getTargetContainer}>
        <Affix>
          <span />
        </Affix>
      </ConfigProvider>,
    );

    act(() => {
      jest.runAllTimers();
    });

    expect(getTargetContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });

  it('Anchor', () => {
    jest.useFakeTimers();
    const getTargetContainer = jest.fn(() => window);
    render(
      <ConfigProvider getTargetContainer={getTargetContainer}>
        <Anchor>
          <Anchor.Link href="#API" title="API" />
        </Anchor>
      </ConfigProvider>,
    );

    act(() => {
      jest.runAllTimers();
    });

    expect(getTargetContainer).toHaveBeenCalled();
    jest.useRealTimers();
  });
});
