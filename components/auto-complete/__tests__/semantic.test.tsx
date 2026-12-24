import React from 'react';

import AutoComplete from '..';
import type { AutoCompleteProps } from '..';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import Form from '../../form';
import Space from '../../space';

describe('AutoComplete.Semantic', () => {
  it('should support classNames and styles', () => {
    const classNames = {
      root: 'custom-root',
      prefix: 'custom-prefix',
      placeholder: 'custom-placeholder',
      content: 'custom-content',
      input: 'custom-input',
      popup: {
        root: 'custom-popup',
        list: 'custom-list',
        listItem: 'custom-list-item',
      },
    };
    const styles = {
      root: { color: 'rgb(255, 0, 0)' },
      prefix: { color: 'rgb(255, 165, 0)' },
      placeholder: { color: 'rgb(255, 192, 203)' },
      content: { color: 'rgb(165, 42, 42)' },
      input: { color: 'rgb(0, 255, 0)' },
      popup: {
        root: { color: 'rgb(128, 0, 128)' },
        list: { color: 'rgb(0, 0, 255)' },
        listItem: { color: 'rgb(255, 255, 0)' },
      },
    };
    const { container } = render(
      <AutoComplete
        options={[{ label: '123', value: '123' }]}
        classNames={classNames}
        styles={styles}
        prefix={<span>prefix</span>}
        placeholder="placeholder text"
        open
      />,
    );

    expect(container.querySelector(`.${classNames.root}`)).toHaveStyle(styles.root);
    expect(container.querySelector(`.${classNames.prefix}`)).toHaveStyle(styles.prefix);
    expect(container.querySelector(`.${classNames.placeholder}`)).toHaveStyle(styles.placeholder);
    expect(container.querySelector(`.${classNames.content}`)).toHaveStyle(styles.content);
    expect(container.querySelector(`.${classNames.input}`)).toHaveStyle(styles.input);
    expect(container.querySelector(`.${classNames.popup.root}`)).toHaveStyle(styles.popup.root);
    expect(container.querySelector(`.${classNames.popup.list}`)).toHaveStyle(styles.popup.list);
    expect(container.querySelector(`.${classNames.popup.listItem}`)).toHaveStyle(
      styles.popup.listItem,
    );
  });

  it('should support clear classNames and styles', () => {
    const { container } = render(
      <AutoComplete
        options={[{ label: '123', value: '123' }]}
        classNames={{ clear: 'custom-clear' }}
        styles={{ clear: { opacity: 1 } }}
        defaultValue="123"
        allowClear
      />,
    );

    expect(container.querySelector('.custom-clear')).toHaveStyle({ opacity: 1 });
  });

  it('should support function classNames and styles', () => {
    const classNamesFn = (info: { props: any }) => {
      if (info.props.status === 'error') {
        return { root: 'custom-error-root' };
      }
      return { root: 'custom-normal-root' };
    };

    const stylesFn = (info: { props: any }) => {
      if (info.props.status === 'warning') {
        return { root: { backgroundColor: 'rgb(255, 255, 0)' } };
      }
      return { root: { backgroundColor: 'rgb(0, 255, 255)' } };
    };

    const { container } = render(
      <AutoComplete
        options={[{ label: '123', value: '123' }]}
        status="error"
        classNames={classNamesFn}
        styles={stylesFn}
      />,
    );

    expect(container.querySelector('.custom-error-root')).toHaveStyle({
      backgroundColor: 'rgb(0, 255, 255)',
    });
  });
});

describe('AutoComplete semantic merged props', () => {
  const semanticProps: Pick<AutoCompleteProps, 'classNames' | 'styles'> = {
    classNames: ({ props: { size, disabled, status, variant } }) => ({
      root: `semantic-${size}-${disabled}-${status}-${variant}`,
    }),
    styles: ({ props }) => ({ root: { fontSize: props.size === 'large' ? 18 : 12 } }),
  };

  const getRoot = (container: HTMLElement) => container.querySelector('.ant-select');

  it('passes size, disabled and variant inherited from ConfigProvider to semantic functions', () => {
    const { container } = render(
      <ConfigProvider componentSize="large" componentDisabled variant="filled">
        <AutoComplete {...semanticProps} />
      </ConfigProvider>,
    );

    expect(getRoot(container)).toHaveClass(
      'semantic-large-true-undefined-filled',
      'ant-select-lg',
      'ant-select-disabled',
      'ant-select-filled',
    );
    expect(getRoot(container)).toHaveStyle({ fontSize: '18px' });
  });

  it('passes the status inherited from Form.Item to semantic functions', () => {
    const { container } = render(
      <Form.Item validateStatus="error">
        <AutoComplete {...semanticProps} />
      </Form.Item>,
    );

    expect(getRoot(container)?.className).toMatch(/semantic-\S+-error-outlined/);
    expect(getRoot(container)).toHaveClass('ant-select-status-error');
  });

  it('passes the size inherited from Space.Compact to semantic functions', () => {
    const { container } = render(
      <Space.Compact size="small">
        <AutoComplete {...semanticProps} />
      </Space.Compact>,
    );

    expect(getRoot(container)?.className).toMatch(/semantic-small-/);
    expect(getRoot(container)).toHaveClass('ant-select-sm');
  });

  it('prefers its own props over the inherited ones', () => {
    const { container } = render(
      <ConfigProvider componentSize="large" componentDisabled variant="filled">
        <Form.Item validateStatus="error">
          <Space.Compact size="middle">
            <AutoComplete
              {...semanticProps}
              size="small"
              disabled={false}
              status="warning"
              variant="borderless"
            />
          </Space.Compact>
        </Form.Item>
      </ConfigProvider>,
    );

    expect(getRoot(container)).toHaveClass('semantic-small-false-warning-borderless');
    expect(getRoot(container)).toHaveStyle({ fontSize: '12px' });
  });
});
