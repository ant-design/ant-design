import { unit } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';

import { resetComponent } from '../../style';
import type { FullToken, GetDefaultToken } from '../../theme/internal';
import { genStyleHooks } from '../../theme/internal';
import { genCssVar } from '../../theme/util/genStyleUtils';

export interface ComponentToken {
  /**
   * @nameZH 列表项纵向内间距
   * @nameEN Item Vertical Padding
   * @desc 列表项的纵向内间距。
   * @descEN Vertical padding of a list item.
   */
  itemPaddingBlock: number;
  /**
   * @nameZH 列表项横向内间距
   * @nameEN Item Horizontal Padding
   * @desc 列表项的横向内间距。
   * @descEN Horizontal padding of a list item.
   */
  itemPaddingInline: number;
  /**
   * @desc 虚拟列表滚动条滑块背景色，默认取 colorSplit
   * @descEN Background of the virtual scrollbar thumb. Defaults to colorSplit.
   */
  scrollBarThumbBg?: string;
}

type ListyToken = FullToken<'Listy'>;

const genListyStyle = (token: ListyToken, cssVarPrefix?: string): CSSObject => {
  const { componentCls, itemPaddingBlock, itemPaddingInline } = token;
  const [varName, varRef] = genCssVar(cssVarPrefix ?? token.antCls, 'listy');

  return {
    [componentCls]: {
      ...resetComponent(token),
      position: 'relative',
      [varName('scroll-bar-thumb-bg')]: 'initial',
      [varName('virtual-scroll-thumb-bg')]: varRef(
        'scroll-bar-thumb-bg',
        'var(--rc-virtual-list-scrollbar-bg)',
      ),
      // fix https://github.com/ant-design/ant-design/issues/59633
      ['--rc-virtual-list-scrollbar-bg' as const]: token.colorSplit,
      color: token.colorText,
      fontSize: token.fontSize,
      lineHeight: token.lineHeight,

      // ======================== Item ========================
      [`${componentCls}-item`]: {
        padding: `${unit(itemPaddingBlock)} ${unit(itemPaddingInline)}`,
        borderBottom: `${unit(token.lineWidth)} ${token.lineType} ${token.colorSplit}`,
      },

      [`&${componentCls}-hoverable`]: {
        [`${componentCls}-item`]: {
          transition: `background-color ${token.motionDurationMid} ${token.motionEaseInOut}`,

          '&:hover': {
            backgroundColor: token.controlItemBgHover,
          },
        },
      },

      // ==================== Group header ====================
      [`${componentCls}-group-header`]: {
        boxSizing: 'border-box',
        padding: `${unit(token.paddingXS)} ${unit(itemPaddingInline)}`,
        color: token.colorTextDescription,
        fontWeight: token.fontWeightStrong,
        backgroundColor: token.colorBgContainer,
        backgroundImage: `linear-gradient(${token.colorFillAlter}, ${token.colorFillAlter})`,

        '&-sticky': {
          position: 'sticky',
          top: 0,
          insetInline: 0,
          zIndex: 1,
        },

        '&-fixed': {
          position: 'absolute',
          top: 0,
          insetInline: 0,
          transform: 'translateY(0)',
          pointerEvents: 'auto',
        },

        '&-holder': {
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        },
      },

      [`${componentCls}-group-section`]: {
        position: 'relative',
      },

      [`${componentCls}-scrollbar`]: {
        ['--rc-virtual-list-scrollbar-bg' as const]: varRef('virtual-scroll-thumb-bg'),
        zIndex: 1,
        cursor: 'pointer',

        '&:hover': {
          backgroundColor: token.colorFillQuaternary,
        },
      },

      // ========================= RTL ========================
      '&-rtl': {
        direction: 'rtl',
      },
    },
  };
};

export const prepareComponentToken: GetDefaultToken<'Listy'> = (token) => ({
  itemPaddingBlock: token.paddingSM,
  itemPaddingInline: token.padding,
  scrollBarThumbBg: undefined,
});

export default function useStyle(prefixCls: string, rootCls: string, cssVarPrefix?: string) {
  const useListyStyle = genStyleHooks(
    'Listy',
    (token) => genListyStyle(token, cssVarPrefix),
    prepareComponentToken,
  );
  return useListyStyle(prefixCls, rootCls);
}
