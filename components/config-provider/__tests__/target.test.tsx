import React from 'react';

import ConfigProvider from '..';
import { act, render } from '../../../tests/utils';
import Affix from '../../affix';
import Anchor from '../../anchor';

describe('ConfigProvider.getTargetContainer', () => {
  it.each(['Affix', 'Anchor'])('uses the shadow host for %s scroll events', (component) => {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const listen = jest.spyOn(host, 'addEventListener');

    render(
      <ConfigProvider getTargetContainer={() => shadow}>
        {component === 'Affix' ? (
          <Affix>
            <span />
          </Affix>
        ) : (
          <Anchor affix={false} items={[{ key: 'api', href: '#api', title: 'API' }]} />
        )}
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
