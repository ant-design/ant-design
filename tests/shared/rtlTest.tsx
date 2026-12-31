import React from 'react';
import dayjs from 'dayjs';
import MockDate from 'mockdate';

import ConfigProvider from '../../components/config-provider';
import { render } from '../utils';

const rtlTest = (Component: React.ComponentType, mockDate = false) => {
  describe('rtl render', () => {
    if (mockDate) {
      afterEach(() => MockDate.reset());
    }

    it('component should be rendered correctly in RTL direction', () => {
      if (mockDate) {
        MockDate.set(dayjs('2000-09-28').valueOf());
      }
      const { container } = render(
        <ConfigProvider direction="rtl">
          <Component />
        </ConfigProvider>,
      );
      expect(container.firstChild).not.toBeNull();
      expect(container.firstChild).toMatchSnapshot();
    });
  });
};

// eslint-disable-next-line jest/no-export
export default rtlTest;
