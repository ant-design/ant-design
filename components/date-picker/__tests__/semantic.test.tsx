import React from 'react';

import DatePicker from '..';
import { render } from '../../../tests/utils';
import {
  expectSemanticRootStylePriority,
  semanticRootStylePriority,
} from '../../../tests/shared/semanticStylePriority';
import ConfigProvider from '../../config-provider';
import Form from '../../form';

describe('DatePicker.Semantic', () => {
  describe('inline', () => {
    function test(name: string, renderFn: (props: any) => React.ReactElement) {
      it(name, () => {
        const classNames = {
          root: 'my-root',
          prefix: 'my-prefix',
          input: 'my-input',
          suffix: 'my-suffix',
          popup: 'my-popup',
        };

        const styles = {
          root: { backgroundColor: 'rgba(0, 123, 255, 0.8)' },
          prefix: { backgroundColor: 'rgba(40, 167, 69, 0.9)' },
          input: { backgroundColor: 'rgba(255, 193, 7, 0.7)' },
          suffix: { backgroundColor: 'rgba(220, 53, 69, 0.6)' },
          popup: { root: { backgroundColor: 'rgba(108, 117, 125, 0.85)' } },
        };

        render(renderFn({ classNames, styles, prefix: 'bamboo', open: true }));

        expect(document.body.querySelector(`.ant-picker`)).toHaveClass(classNames.root);
        expect(document.body.querySelector(`.ant-picker-prefix`)).toHaveClass(classNames.prefix);
        expect(document.body.querySelector(`.ant-picker-input input`)).toHaveClass(
          classNames.input,
        );
        expect(document.body.querySelector(`.ant-picker-suffix`)).toHaveClass(classNames.suffix);
        expect(document.body.querySelector(`.ant-picker-dropdown`)).toHaveClass(
          classNames.popup as string,
        );

        expect(document.body.querySelector(`.${classNames.root}`)).toHaveStyle(styles.root);
        expect(document.body.querySelector(`.${classNames.prefix}`)).toHaveStyle(styles.prefix);
        expect(document.body.querySelector(`.${classNames.input}`)).toHaveStyle(styles.input);
        expect(document.body.querySelector(`.${classNames.suffix}`)).toHaveStyle(styles.suffix);
        expect(document.body.querySelector(`.${classNames.popup}`)).toHaveStyle(styles.popup.root);
      });
    }

    test('DatePicker - Single', (props) => <DatePicker {...props} />);
    test('DatePicker - Multiple', (props) => <DatePicker.RangePicker {...props} />);
    test('TimePicker - Single', (props) => <DatePicker {...props} picker="time" />);
    test('TimePicker - Multiple', (props) => <DatePicker.RangePicker {...props} picker="time" />);
  });

  describe('popup', () => {
    function test(
      name: string,
      renderFn: (props: any) => React.ReactElement,
      ignoreTimePickerMissing = false,
    ) {
      it(name, () => {
        const classNames = {
          popup: {
            header: 'my-header',
            body: 'my-body',
            content: 'my-content',
            item: 'my-item',
            footer: 'my-footer',
          },
        } as const;

        const styles = {
          popup: {
            header: { backgroundColor: 'rgb(255, 0, 0)' },
            body: { backgroundColor: 'rgb(0, 0, 255)' },
            content: { backgroundColor: 'rgb(0, 255, 0)' },
            item: { backgroundColor: 'rgb(255, 255, 0)' },
            footer: { backgroundColor: 'rgb(128, 0, 128)' },
          },
        };

        render(renderFn({ classNames, styles, prefix: 'bamboo', open: true, needConfirm: true }));

        if (!ignoreTimePickerMissing) {
          expect(document.body.querySelector(`.ant-picker-header`)).toHaveClass(
            classNames.popup.header,
          );
          expect(document.body.querySelector(`.ant-picker-body`)).toHaveClass(
            classNames.popup.body,
          );
        }
        expect(document.body.querySelector(`.ant-picker-content`)).toHaveClass(
          classNames.popup.content,
        );
        expect(
          document.body.querySelector(`.ant-picker-cell, .ant-picker-time-panel-cell`),
        ).toHaveClass(classNames.popup.item);
        expect(document.body.querySelector(`.ant-picker-footer`)).toHaveClass(
          classNames.popup.footer,
        );

        if (!ignoreTimePickerMissing) {
          expect(document.body.querySelector(`.${classNames.popup.header}`)).toHaveStyle(
            styles.popup.header,
          );
          expect(document.body.querySelector(`.${classNames.popup.body}`)).toHaveStyle(
            styles.popup.body,
          );
        }

        expect(document.body.querySelector(`.${classNames.popup.content}`)).toHaveStyle(
          styles.popup.content,
        );
        expect(document.body.querySelector(`.${classNames.popup.item}`)).toHaveStyle(
          styles.popup.item,
        );
        expect(document.body.querySelector(`.${classNames.popup.footer}`)).toHaveStyle(
          styles.popup.footer,
        );
      });
    }

    test('DatePicker - Single', (props) => <DatePicker {...props} />);
    test('DatePicker - Multiple', (props) => <DatePicker.RangePicker {...props} />);
    test('TimePicker - Single', (props) => <DatePicker {...props} picker="time" />, true);
    test(
      'TimePicker - Multiple',
      (props) => <DatePicker.RangePicker {...props} picker="time" />,
      true,
    );
  });

  it('should support custom time panel item text alignment', () => {
    render(<DatePicker picker="time" open styles={{ popup: { item: { textAlign: 'end' } } }} />);

    expect(document.body.querySelector('.ant-picker-time-panel-cell')).toHaveStyle(
      'text-align: end',
    );
    expect(document.body.querySelector('.ant-picker-time-panel-cell-inner')).not.toHaveStyle(
      'text-align: center',
    );
  });

  it('should support semantic styles', () => {
    const styles = {
      root: { backgroundColor: 'red' },
      input: { color: 'blue' },
      suffix: { fontSize: '20px' },
    };
    const { container } = render(<DatePicker styles={styles} />);
    const rootElement = container.querySelector('.ant-picker');
    const inputElement = container.querySelector('.ant-picker-input input');
    const suffixElement = container.querySelector('.ant-picker-suffix');

    expect(rootElement).toHaveStyle('background-color: rgb(255, 0, 0)');
    expect(inputElement).toHaveStyle('color: rgb(0, 0, 255)');
    expect(suffixElement).toHaveStyle('font-size: 20px');
  });

  it('preserves global popup styles when local styles override one property', () => {
    render(
      <ConfigProvider
        datePicker={{
          styles: { popup: { root: { color: 'red', padding: 12 }, content: { margin: 8 } } },
        }}
      >
        <DatePicker open styles={{ popup: { root: { color: 'blue' } } }} />
      </ConfigProvider>,
    );

    expect(document.body.querySelector('.ant-picker-dropdown')).toHaveStyle({
      color: 'rgb(0, 0, 255)',
      padding: '12px',
    });
    expect(document.body.querySelector('.ant-picker-content')).toHaveStyle({ margin: '8px' });
  });

  it('should support semantic classNames as function', () => {
    const classNamesFn = (info: { props: Record<string, unknown> }) => {
      if (info.props.disabled) {
        return { root: 'disabled-root' };
      }
      return { root: 'enabled-root' };
    };

    const { container, rerender } = render(<DatePicker classNames={classNamesFn} />);
    expect(container.querySelector('.enabled-root')).toBeTruthy();

    rerender(<DatePicker disabled classNames={classNamesFn} />);
    expect(container.querySelector('.disabled-root')).toBeTruthy();
  });

  it('should support semantic styles as function', () => {
    const stylesFn = (info: { props: Record<string, unknown> }) => {
      if (info.props.size === 'large') {
        return { root: { fontSize: '18px' } };
      }
      return { root: { fontSize: '14px' } };
    };

    const { container, rerender } = render(<DatePicker styles={stylesFn} />);
    const rootElement = container.querySelector('.ant-picker');
    expect(rootElement).toHaveStyle('font-size: 14px');

    rerender(<DatePicker size="large" styles={stylesFn} />);
    const largeRootElement = container.querySelector('.ant-picker');
    expect(largeRootElement).toHaveStyle('font-size: 18px');
  });

  it('DatePicker should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        datePicker={{
          styles: semanticRootStylePriority.contextStyles,
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <DatePicker
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-picker'));
  });

  it('RangePicker should follow root style priority', () => {
    const { container } = render(
      <ConfigProvider
        datePicker={{
          styles: semanticRootStylePriority.contextStyles,
        }}
        rangePicker={{
          style: semanticRootStylePriority.contextStyle,
        }}
      >
        <DatePicker.RangePicker
          styles={semanticRootStylePriority.styles}
          style={semanticRootStylePriority.style}
        />
      </ConfigProvider>,
    );

    expectSemanticRootStylePriority(container.querySelector('.ant-picker'));
  });

  it('RangePicker should not use DatePicker root style config', () => {
    const { container } = render(
      <ConfigProvider
        datePicker={{
          style: { outlineWidth: '7px' },
        }}
      >
        <DatePicker.RangePicker />
      </ConfigProvider>,
    );

    expect(container.querySelector('.ant-picker')).not.toHaveStyle({ outlineWidth: '7px' });
  });

  it('should pass props to RangePicker semantic callbacks', () => {
    const classNamesFn = (info: { props: Record<string, unknown> }) => ({
      root: info.props.disabled ? 'disabled-root' : 'enabled-root',
    });
    const stylesFn = (info: { props: Record<string, unknown> }) => ({
      root: { fontSize: info.props.size === 'large' ? '18px' : '14px' },
    });

    const { container } = render(
      <DatePicker.RangePicker disabled size="large" classNames={classNamesFn} styles={stylesFn} />,
    );
    const rootElement = container.querySelector('.ant-picker');

    expect(rootElement).toHaveClass('disabled-root');
    expect(rootElement).toHaveStyle('font-size: 18px');
  });

  it.each([
    ['DatePicker', DatePicker],
    ['RangePicker', DatePicker.RangePicker],
  ] as [string, React.ComponentType<any>][])(
    '%s should pass inherited variant and status to semantic callbacks',
    (_, Picker) => {
      type Info = { props: { variant?: string; status?: string } };

      const renderPicker = (props?: Info['props']) => (
        <ConfigProvider variant="filled">
          <Form.Item validateStatus="error">
            <Picker
              classNames={(info: Info) => ({
                root: `semantic-${info.props.variant}-${info.props.status}`,
              })}
              styles={(info: Info) => ({
                root: { opacity: info.props.status === 'error' ? 0.5 : 1 },
              })}
              {...props}
            />
          </Form.Item>
        </ConfigProvider>
      );

      const { container, rerender } = render(renderPicker());
      const root = container.querySelector('.ant-picker');
      expect(root).toHaveClass('semantic-filled-error');
      expect(root).toHaveClass('ant-picker-filled', 'ant-picker-status-error');
      expect(root).toHaveStyle({ opacity: 0.5 });

      // Its own props come first
      rerender(renderPicker({ variant: 'borderless', status: 'warning' }));
      expect(root).toHaveClass('semantic-borderless-warning');
      expect(root).toHaveClass('ant-picker-borderless', 'ant-picker-status-warning');
      expect(root).toHaveStyle({ opacity: 1 });
    },
  );
});
