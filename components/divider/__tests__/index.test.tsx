import * as React from 'react';

import Divider from '..';
import type { DividerProps } from '..';
import type { Orientation } from '../../_util/hooks';
import mountTest from '../../../tests/shared/mountTest';
import { render } from '../../../tests/utils';
import ConfigProvider from '../../config-provider';
import type { ConfigProviderProps } from '../../config-provider';
import Form from '../../form';

describe('Divider', () => {
  mountTest(Divider);

  describe('children', () => {
    it('keep empty children as a plain divider', () => {
      const { container } = render(<Divider />);

      const divider = container.querySelector<HTMLDivElement>('.ant-divider')!;
      expect(divider).not.toHaveClass('ant-divider-with-text');
      expect(divider).toHaveClass('ant-divider-rail');
      expect(container.querySelector<HTMLSpanElement>('.ant-divider-inner-text')).toBeFalsy();
    });

    it('render numeric zero children as separator text', () => {
      const { container } = render(<Divider>{0}</Divider>);

      const divider = container.querySelector<HTMLDivElement>('.ant-divider')!;
      expect(divider).toHaveClass('ant-divider-with-text');
      expect(divider).not.toHaveClass('ant-divider-rail');
      expect(container.querySelector<HTMLSpanElement>('.ant-divider-inner-text')).toHaveTextContent(
        '0',
      );
    });

    it('not show children when vertical', () => {
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { container } = render(<Divider vertical>Bamboo</Divider>);
      expect(container.querySelector<HTMLSpanElement>('.ant-divider-inner-text')).toBeFalsy();

      errSpy.mockRestore();
    });
  });

  describe('dashed', () => {
    it('support bool dashed', () => {
      const { getByRole } = render(<Divider dashed />);
      expect(getByRole('separator')).toHaveStyle({ borderTopStyle: 'dashed' });
    });
  });

  describe('orientation', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    it('exposes the resolved orientation to assistive technology', () => {
      const { getByRole, rerender } = render(<Divider orientation="vertical" />);
      expect(getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');

      rerender(<Divider vertical />);
      expect(getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');

      rerender(<Divider orientation="horizontal" vertical />);
      expect(getByRole('separator')).not.toHaveAttribute('aria-orientation');
    });

    it('gives orientation precedence over vertical', () => {
      const { container } = render(
        <Divider orientation="horizontal" vertical>
          Bamboo
        </Divider>,
      );
      expect(container.querySelector('.ant-divider-horizontal')).not.toBeNull();
    });
  });

  describe('variant', () => {
    it('support string variant', () => {
      const { getByRole } = render(<Divider variant="dotted" />);
      expect(getByRole('separator')).toHaveStyle({ borderTopStyle: 'dotted' });
    });
  });

  describe('ref', () => {
    it('should support nativeElement ref', () => {
      const ref = React.createRef<React.ComponentRef<typeof Divider>>();
      const { container } = render(<Divider ref={ref} />);

      expect(ref.current?.nativeElement).toBe(container.querySelector('.ant-divider'));
    });
  });

  describe('ConfigProvider', () => {
    it('passes the configured variant to semantic functions', () => {
      const { container } = render(
        <ConfigProvider divider={{ variant: 'dotted' }}>
          <Divider
            classNames={({ props }) => ({ root: `custom-${props.variant}` })}
            styles={({ props }) => ({ root: { opacity: props.variant === 'dotted' ? 0.5 : 1 } })}
          />
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-divider')).toHaveClass('custom-dotted');
      expect(container.querySelector('.ant-divider')).toHaveStyle({ opacity: 0.5 });
    });

    it('preserves the legacy dashed prop with a top-level variant', () => {
      const { container } = render(
        <ConfigProvider variant="filled">
          <Divider dashed />
        </ConfigProvider>,
      );

      expect(container.querySelector('.ant-divider')).toHaveStyle({ borderStyle: 'dashed' });
    });

    it('should apply the componentSize of ConfigProvider', () => {
      const { container, rerender } = render(
        <ConfigProvider componentSize="medium">
          <Divider />
        </ConfigProvider>,
      );
      expect(container.querySelector<HTMLSpanElement>('.ant-divider-md')).toBeTruthy();

      rerender(
        <ConfigProvider componentSize="small">
          <Divider />
        </ConfigProvider>,
      );
      expect(container.querySelector<HTMLSpanElement>('.ant-divider-sm')).toBeTruthy();
    });

    it.each<[DividerProps['variant'], DividerProps['variant'], string]>([
      [undefined, undefined, 'solid'],
      ['dotted', undefined, 'dotted'],
      ['dashed', undefined, 'dashed'],
      ['solid', 'dotted', 'dotted'],
      ['dotted', 'solid', 'solid'],
      ['dashed', 'dotted', 'dotted'],
    ])('config variant %s and prop variant %s render %s', (configVariant, variant, expected) => {
      const { container } = render(
        <ConfigProvider divider={{ variant: configVariant }}>
          <Divider variant={variant} />
        </ConfigProvider>,
      );
      const divider = container.querySelector('.ant-divider');

      if (expected === 'solid') {
        expect(divider).not.toHaveClass('ant-divider-dashed');
        expect(divider).not.toHaveClass('ant-divider-dotted');
      } else {
        expect(divider).toHaveClass(`ant-divider-${expected}`);
        expect(divider).toHaveStyle({ borderStyle: expected });
      }
    });

    it.each<
      [
        ConfigProviderProps['variant'],
        DividerProps['variant'],
        DividerProps['variant'],
        NonNullable<DividerProps['variant']>,
      ]
    >([
      ['filled', undefined, undefined, 'solid'],
      ['outlined', undefined, undefined, 'solid'],
      ['borderless', undefined, undefined, 'solid'],
      ['underlined', undefined, undefined, 'solid'],
      ['filled', 'dotted', undefined, 'dotted'],
      ['outlined', 'dashed', undefined, 'dashed'],
      ['filled', 'dotted', 'solid', 'solid'],
      ['borderless', 'solid', 'dotted', 'dotted'],
    ])(
      'global variant %s, config variant %s and prop variant %s render %s',
      (globalVariant, configVariant, variant, expected) => {
        const { container } = render(
          <ConfigProvider variant={globalVariant} divider={{ variant: configVariant }}>
            <Divider
              variant={variant}
              classNames={({ props }) => ({ root: `custom-${props.variant}` })}
              styles={({ props }) => ({ root: { opacity: props.variant === 'solid' ? 1 : 0.5 } })}
            />
          </ConfigProvider>,
        );
        const divider = container.querySelector('.ant-divider');

        expect(divider).toHaveClass(`custom-${expected}`);
        expect(divider).toHaveStyle({ opacity: expected === 'solid' ? 1 : 0.5 });
        for (const name of ['filled', 'outlined', 'borderless', 'underlined']) {
          expect(divider).not.toHaveClass(`ant-divider-${name}`);
        }
        if (expected === 'solid') {
          expect(divider).not.toHaveClass('ant-divider-dashed');
          expect(divider).not.toHaveClass('ant-divider-dotted');
        } else {
          expect(divider).toHaveClass(`ant-divider-${expected}`);
          expect(divider).toHaveStyle({ borderStyle: expected });
        }
      },
    );

    it.each<
      [
        ConfigProviderProps['variant'],
        DividerProps['variant'],
        NonNullable<DividerProps['variant']>,
      ]
    >([
      ['filled', undefined, 'solid'],
      ['outlined', undefined, 'solid'],
      ['borderless', undefined, 'solid'],
      ['underlined', undefined, 'solid'],
      ['filled', 'dotted', 'dotted'],
      ['outlined', 'dashed', 'dashed'],
    ])('Form variant %s and prop variant %s render %s', (formVariant, variant, expected) => {
      const { container } = render(
        <ConfigProvider variant="outlined" divider={{ variant: 'dotted' }}>
          <Form variant={formVariant}>
            <Divider
              variant={variant}
              classNames={({ props }) => ({ root: `custom-${props.variant}` })}
            />
          </Form>
        </ConfigProvider>,
      );
      const divider = container.querySelector('.ant-divider');

      expect(divider).toHaveClass(`custom-${expected}`);
      if (expected === 'solid') {
        expect(divider).not.toHaveClass('ant-divider-dashed');
        expect(divider).not.toHaveClass('ant-divider-dotted');
      } else {
        expect(divider).toHaveClass(`ant-divider-${expected}`);
      }
    });
  });

  describe('deprecated props', () => {
    it('uses the legacy placement when titlePlacement is omitted', () => {
      const { container } = render(<Divider orientation={'right' as Orientation}>Bamboo</Divider>);
      expect(container.querySelector('.ant-divider-with-text-end')).not.toBeNull();
    });

    it('gives titlePlacement precedence over the legacy placement', () => {
      const { container } = render(
        <Divider orientation={'center' as Orientation} titlePlacement="left">
          Bamboo
        </Divider>,
      );
      expect(container.querySelector('.ant-divider-with-text-start')).not.toBeNull();
    });

    it('applies a numeric orientationMargin to the start of the title', () => {
      const { container } = render(
        <Divider titlePlacement="start" orientationMargin={20}>
          Bamboo
        </Divider>,
      );
      expect(container.querySelector('.ant-divider-inner-text')).toHaveStyle({
        marginInlineStart: '20px',
      });
    });

    it('support string orientationMargin', () => {
      const { container } = render(
        <Divider titlePlacement="end" orientationMargin="10">
          test test test
        </Divider>,
      );
      expect(container?.querySelector<HTMLSpanElement>('.ant-divider-inner-text')).toHaveStyle({
        marginRight: 10,
      });
    });

    it('supports a vertical divider', () => {
      const { container } = render(<Divider type="vertical">Bamboo</Divider>);
      expect(container.querySelector('.ant-divider-vertical')).not.toBeNull();
    });

    it('gives orientation precedence over type', () => {
      const { container } = render(
        <Divider orientation="vertical" type="horizontal">
          Bamboo
        </Divider>,
      );
      expect(container.querySelector('.ant-divider-vertical')).not.toBeNull();
    });

    it('gives vertical precedence over type', () => {
      const { container } = render(
        <Divider vertical type="horizontal">
          Bamboo
        </Divider>,
      );
      expect(container.querySelector('.ant-divider-vertical')).not.toBeNull();
    });
  });
});
