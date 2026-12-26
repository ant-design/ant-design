import React from 'react';

import ConfigProvider from '..';
import { pureRender } from '../../../tests/utils';
import Tooltip from '../../tooltip';

interface Props {
  spy: () => void;
}

// https://github.com/ant-design/ant-design/issues/27617
describe('ConfigProvider', () => {
  const Child: React.FC<Props> = ({ spy }) => {
    React.useEffect(() => spy());
    return <div />;
  };

  const Sibling: React.FC<Props> = ({ spy }) => (
    <Tooltip>
      <Child spy={spy} />
    </Tooltip>
  );

  const MemoedSibling = React.memo(Sibling);

  it.each([
    { scope: 'single', Wrapper: React.Fragment },
    { scope: 'nested', Wrapper: ConfigProvider },
  ])('only updates consumers when the $scope provider config changes', ({ Wrapper }) => {
    const spy = jest.fn();
    const renderProvider = (flex: { vertical: boolean }) => (
      <ConfigProvider flex={flex}>
        <Wrapper>
          <MemoedSibling spy={spy} />
        </Wrapper>
      </ConfigProvider>
    );

    const flex = { vertical: true };
    const { rerender } = pureRender(renderProvider(flex));
    const startCalledTimes = spy.mock.calls.length;
    rerender(renderProvider(flex));
    expect(spy).toHaveBeenCalledTimes(startCalledTimes);

    rerender(renderProvider({ vertical: false }));
    expect(spy).toHaveBeenCalledTimes(startCalledTimes + 1);
  });
});
