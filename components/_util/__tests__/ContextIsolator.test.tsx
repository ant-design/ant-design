import React from 'react';

import { render } from '../../../tests/utils';
import Layout from '../../layout';
import Menu from '../../menu';
import ContextIsolator from '../ContextIsolator';

describe('ContextIsolator component', () => {
  it('ContextIsolator should work when Children is empty', () => {
    [undefined, null, false, ''].forEach((item) => {
      expect(() => {
        render(<ContextIsolator>{item}</ContextIsolator>);
      }).not.toThrow();
    });
  });

  it('should leave the Sider only with `sider`', () => {
    const menu = <Menu items={[{ key: 'profile', label: 'Profile' }]} />;
    const { container } = render(
      <Layout.Sider collapsed>
        <ContextIsolator space form>
          {menu}
        </ContextIsolator>
        <ContextIsolator sider>{menu}</ContextIsolator>
      </Layout.Sider>,
    );
    const [inSider, isolated] = container.querySelectorAll('ul.ant-menu');
    expect(inSider).toHaveClass('ant-menu-inline-collapsed');
    expect(isolated).not.toHaveClass('ant-menu-inline-collapsed');
  });
});
