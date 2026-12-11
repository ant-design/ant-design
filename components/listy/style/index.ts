import { unit } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';

import { resetComponent } from '../../style';
import type { FullToken, GenerateStyle, GetDefaultToken } from '../../theme/internal';
import { genStyleHooks } from '../../theme/internal';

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
}

type ListyToken = FullToken<'Listy'>;

const genListyStyle: GenerateStyle<ListyToken, CSSObject> = (token) => {
  const { componentCls, itemPaddingBlock, itemPaddingInline, colorSplit, colorFillAlter } = token;

  return {
    [componentCls]: {
      ...resetComponent(token),
      position: 'relative',
      // fix https://github.com/ant-design/ant-design/issues/59633
      ['--rc-virtual-list-scrollbar-bg' as const]: colorSplit,

      // ======================== Item ========================
      [`${componentCls}-item`]: {
        padding: `${unit(itemPaddingBlock)} ${unit(itemPaddingInline)}`,
        borderBottom: `${unit(token.lineWidth)} ${token.lineType} ${colorSplit}`,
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
        padding: `${unit(token.paddingXS)} ${unit(itemPaddingInline)}`,
        color: token.colorTextDescription,
        fontWeight: token.fontWeightStrong,
        backgroundColor: token.colorBgContainer,
        backgroundImage: `linear-gradient(${colorFillAlter}, ${colorFillAlter})`,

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
          pointerEvents: 'auto',
        },

        '&-holder': {
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
          // Keep the sticky header clear of the virtual scrollbar.
          marginInlineEnd: 8,
        },
      },

      [`${componentCls}-holder-inner>*`]: {
        paddingInlineEnd: `calc(${unit(itemPaddingInline)} + 8px)`,
      },

      [`${componentCls}-group-section`]: {
        position: 'relative',
      },

      [`${componentCls}-scrollbar`]: {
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
});

export default genStyleHooks('Listy', genListyStyle, prepareComponentToken);
