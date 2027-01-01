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
  const { componentCls, itemPaddingBlock, itemPaddingInline } = token;

  return {
    [componentCls]: {
      ...resetComponent(token),
      position: 'relative',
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

      // The virtual scrollbar is 8px wide and overlays the inline-end edge.
      // Reserve its width only when it is rendered, which is only when the
      // content overflows the holder, so a short list keeps the full width.
      // Child selectors keep the reserve on this list's own rows and sticky
      // header holder, so a nested Listy without its own scrollbar is not
      // shrunk by an overflowing outer list.
      // https://github.com/ant-design/ant-design/issues/59641
      [`&:has(> ${componentCls}-scrollbar-vertical)`]: {
        // holder > filler > holder-inner > rows
        [`> ${componentCls}-holder > * > ${componentCls}-holder-inner > *`]: {
          marginInlineEnd: 8,
        },

        [`> ${componentCls}-group-header-holder`]: {
          marginInlineEnd: 8,
        },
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
