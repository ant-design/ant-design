import { token2CSSVar, unit } from '@ant-design/cssinjs';

import { getStyle as getCheckboxStyle } from '../../checkbox/style';
import type {
  AliasToken,
  CSSUtil,
  FullToken,
  GenerateStyle,
  GetDefaultToken,
} from '../../theme/internal';
import { genStyleHooks, mergeToken } from '../../theme/internal';
import type { TreeSharedToken } from '../../tree/style';
import { genTreeStyle, initComponentToken } from '../../tree/style';

export interface ComponentToken extends TreeSharedToken {
  /**
   * @desc 下拉树虚拟滚动条滑块背景色，默认取 colorSplit
   * @descEN Background of the virtual scrollbar thumb in the dropdown. Defaults to colorSplit.
   */
  scrollBarThumbBg?: string;
}

interface TreeSelectToken extends FullToken<'TreeSelect'> {
  treePrefixCls: string;
  cssVarPrefix?: string;
}

// =============================== Base ===============================
const genBaseStyle: GenerateStyle<TreeSelectToken> = (token) => {
  const { componentCls, treePrefixCls, colorBgElevated } = token;
  const treeCls = `.${treePrefixCls}`;
  const scrollbarBg = token2CSSVar('treeSelectScrollbarBg', token.cssVarPrefix);
  const thumbBg = token2CSSVar('treeSelectScrollBarThumbBg', token.cssVarPrefix);

  return [
    // ======================================================
    // ==                     Dropdown                     ==
    // ======================================================
    {
      [`${componentCls}-dropdown`]: [
        {
          [thumbBg]: 'initial',
          padding: `${unit(token.paddingXS)} ${unit(token.calc(token.paddingXS).div(2).equal())}`,
        },

        // ====================== Tree ======================
        genTreeStyle(
          treePrefixCls,
          mergeToken<AliasToken & TreeSharedToken & CSSUtil>(token, {
            colorBgContainer: colorBgElevated,
          }),
          false, // No need style of directory tree
          `var(${scrollbarBg})`,
        ),
        {
          [treeCls]: {
            borderRadius: 0,
            // Resolve the inherited color before overriding it on the scrollbar.
            [scrollbarBg]: `var(${thumbBg}, var(--rc-virtual-list-scrollbar-bg))`,
            [`${treeCls}-list-holder-inner`]: {
              alignItems: 'stretch',

              [`${treeCls}-treenode`]: {
                [`${treeCls}-node-content-wrapper`]: {
                  flex: 'auto',
                },
              },
            },
          },
        },

        // ==================== Checkbox ====================
        getCheckboxStyle(`${treePrefixCls}-checkbox`, token),

        // ====================== RTL =======================
        {
          '&-rtl': {
            direction: 'rtl',

            [`${treeCls}-switcher${treeCls}-switcher_close`]: {
              [`${treeCls}-switcher-icon svg`]: {
                transform: 'rotate(90deg)',
              },
            },
          },
        },
      ],
    },
  ];
};

export const prepareComponentToken: GetDefaultToken<'TreeSelect'> = (token) => ({
  ...initComponentToken(token),
  scrollBarThumbBg: undefined,
});

// ============================== Export ==============================
export default function useTreeSelectStyle(
  prefixCls: string,
  treePrefixCls: string,
  rootCls: string,
  cssVarPrefix?: string,
) {
  return genStyleHooks(
    'TreeSelect',
    (token) => {
      const treeSelectToken = mergeToken<TreeSelectToken>(token, { treePrefixCls, cssVarPrefix });
      return genBaseStyle(treeSelectToken);
    },
    prepareComponentToken,
    {
      resetFont: false,
    },
  )(prefixCls, rootCls);
}
