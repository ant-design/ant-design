import React from 'react';
import { createCache, extractStyle, StyleProvider } from '@ant-design/cssinjs';

import type { AllowClear } from '../../components/_util/hooks';
import type { ConfigProviderProps } from '../../components/config-provider';
import ConfigProvider from '../../components/config-provider';
import zhCN from '../../components/locale/zh_CN';
import { fireEvent, render } from '../utils';

type ClearProps = { allowClear?: AllowClear; onClear?: () => void };

type ClearCase = {
  name: string;
  configKey: keyof ConfigProviderProps;
  render: (props: ClearProps) => React.ReactElement;
};

// eslint-disable-next-line jest/no-export
export default function allowClearTest(cases: ClearCase[]) {
  describe.each(cases)('$name unified allowClear', ({ configKey, render: renderComponent }) => {
    it('uses the icon theme colors for the clear button', () => {
      const cache = createCache();
      const { getByRole } = render(
        <StyleProvider cache={cache}>{renderComponent({ allowClear: true })}</StyleProvider>,
      );
      const button = getByRole('button', { name: 'Clear' });
      const iconClass = Array.from(button.classList).find((cls) => /-clear(?:-icon)?$/.test(cls));
      expect(iconClass).toBeDefined();

      const css = extractStyle(cache, { plain: true });
      const rules = css.split('}');
      for (const [state, color] of [
        ['', 'icon'],
        [':hover', 'icon-hover'],
        [':focus-visible', 'icon-hover'],
      ]) {
        const declarations = rules
          .filter((rule) => rule.includes(`.${iconClass}${state}{`))
          .map((rule) => rule.slice(rule.lastIndexOf('{') + 1));
        expect(declarations.join(';')).toContain(`color:var(--ant-color-${color})`);
      }
    });

    it('removes the clear entry when disabled and restores its configuration when enabled', () => {
      const onClear = jest.fn();
      const config = {
        clearIcon: <span data-testid="clear-icon">Custom</span>,
        label: 'Remove value',
        tabIndex: -1,
      };
      const { getByRole, queryByRole, queryByTestId, rerender } = render(
        renderComponent({ allowClear: config, onClear }),
      );
      expect(getByRole('button', { name: 'Remove value' })).toHaveAttribute('tabindex', '-1');
      rerender(renderComponent({ allowClear: { ...config, disabled: true }, onClear }));
      expect(queryByRole('button', { name: 'Remove value', hidden: true })).not.toBeInTheDocument();
      expect(queryByTestId('clear-icon')).not.toBeInTheDocument();
      expect(onClear).not.toHaveBeenCalled();
      rerender(renderComponent({ allowClear: { ...config, disabled: false }, onClear }));
      expect(getByRole('button', { name: 'Remove value' })).toHaveAttribute('tabindex', '-1');
      expect(queryByTestId('clear-icon')).toBeInTheDocument();
      fireEvent.click(getByRole('button', { name: 'Remove value' }));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it('updates the localized label and preserves an explicit label', () => {
      const Demo = ({
        chinese,
        allowClear = true,
      }: {
        chinese?: boolean;
        allowClear?: AllowClear;
      }) => (
        <ConfigProvider locale={chinese ? zhCN : undefined}>
          {renderComponent({ allowClear })}
        </ConfigProvider>
      );
      const { getByRole, rerender } = render(<Demo />);
      expect(getByRole('button', { name: 'Clear' })).toBeInTheDocument();
      rerender(<Demo chinese />);
      expect(getByRole('button', { name: '清除' })).toBeInTheDocument();
      rerender(<Demo chinese allowClear={{ label: 'Remove value' }} />);
      expect(getByRole('button', { name: 'Remove value' })).toBeInTheDocument();
    });

    it('merges fields before normalization and preserves explicit false and zero overrides', () => {
      const contextAllowClear = {
        clearIcon: <span data-testid="global-clear">Custom</span>,
        disabled: true,
        tabIndex: -1,
        label: 'Global clear',
      };
      const Demo = ({ allowClear }: ClearProps) => (
        <ConfigProvider {...{ [configKey]: { allowClear: contextAllowClear } }}>
          {renderComponent({ allowClear })}
        </ConfigProvider>
      );
      const { getByRole, queryByTestId, rerender } = render(<Demo />);
      expect(queryByTestId('global-clear')).not.toBeInTheDocument();
      rerender(<Demo allowClear />);
      expect(queryByTestId('global-clear')).not.toBeInTheDocument();
      rerender(<Demo allowClear={{ tabIndex: 0 }} />);
      expect(queryByTestId('global-clear')).not.toBeInTheDocument();
      rerender(<Demo allowClear={{ disabled: false }} />);
      expect(getByRole('button', { name: 'Global clear' })).toHaveAttribute('tabindex', '-1');
      expect(queryByTestId('global-clear')).toBeInTheDocument();
      rerender(<Demo allowClear={{ disabled: false, tabIndex: 0, label: 'Local clear' }} />);
      expect(getByRole('button', { name: 'Local clear' })).toHaveAttribute('tabindex', '0');
      expect(queryByTestId('global-clear')).toBeInTheDocument();
      rerender(<Demo allowClear={false} />);
      expect(queryByTestId('global-clear')).not.toBeInTheDocument();
    });
  });
}
