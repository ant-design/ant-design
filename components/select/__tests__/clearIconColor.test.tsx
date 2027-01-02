import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';
import dayjs from 'dayjs';

import Select from '..';
import { render } from '../../../tests/utils';
import AutoComplete from '../../auto-complete';
import Cascader from '../../cascader';
import ConfigProvider from '../../config-provider';
import DatePicker from '../../date-picker';
import Mentions from '../../mentions';
import TimePicker from '../../time-picker';
import TreeSelect from '../../tree-select';

describe('clearIconColor component token', () => {
  it.each([
    ['Select', () => <Select allowClear value="a" options={[{ value: 'a' }]} />, 'select'],
    ['Select', () => <AutoComplete allowClear value="a" />, 'select'],
    [
      'Cascader',
      () => <Cascader allowClear value={['a']} options={[{ value: 'a', label: 'A' }]} />,
      'cascader',
    ],
    [
      'TreeSelect',
      () => <TreeSelect allowClear value="a" treeData={[{ value: 'a', title: 'A' }]} />,
      'tree-select',
    ],
    ['DatePicker', () => <DatePicker allowClear value={dayjs('2026-01-01')} />, 'date-picker'],
    ['DatePicker', () => <TimePicker allowClear value={dayjs('2026-01-01')} />, 'date-picker'],
    ['Mentions', () => <Mentions allowClear value="a" />, 'mentions'],
  ] as const)('applies %s token to its clear icon', (component, element, variable) => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ components: { [component]: { clearIconColor: '#123456' } } }}>
          {element()}
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(container.querySelector('[class*="-clear"]')).toBeTruthy();
    const css = extractStyle(cache, { plain: true });
    expect(css).toContain(`--ant-${variable}-clear-icon-color:#123456`);
    expect(css).toContain(`color:var(--ant-${variable}-clear-icon-color)`);
  });

  it.each([
    [
      'Cascader',
      () => (
        <Cascader
          prefixCls="custom"
          allowClear
          value={['a']}
          options={[{ value: 'a', label: 'A' }]}
        />
      ),
      'cascader',
    ],
    [
      'TreeSelect',
      () => (
        <TreeSelect
          prefixCls="custom"
          allowClear
          value="a"
          treeData={[{ value: 'a', title: 'A' }]}
        />
      ),
      'tree-select',
    ],
  ] as const)('styles the %s clear icon with a custom prefix', (component, element, variable) => {
    const cache = createCache();
    const { container } = render(
      <StyleProvider cache={cache}>
        <ConfigProvider theme={{ components: { [component]: { clearIconColor: '#123456' } } }}>
          {element()}
        </ConfigProvider>
      </StyleProvider>,
    );
    expect(container.querySelector('.custom .custom-clear')).toBeTruthy();
    const css = extractStyle(cache, { plain: true });
    expect(css).toMatch(
      new RegExp(`\\.custom \\.custom-clear\\{color:var\\(--ant-${variable}-clear-icon-color\\)`),
    );
  });
});
