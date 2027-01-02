import { unit } from '@ant-design/cssinjs';

import { genFocusOutline, resetComponent } from '../../style';
import { genNoMotionRawStyle, genNoMotionStyle } from '../../style/motion';
import type { FullToken, GenerateStyle } from '../../theme/internal';
import { genStyleHooks, mergeToken } from '../../theme/internal';

// biome-ignore lint/suspicious/noEmptyInterface: ComponentToken need to be empty by default
export interface ComponentToken {}

/**
 * @desc Checkbox 组件的 Token
 * @descEN Token for Checkbox component
 */
interface CheckboxToken extends FullToken<'Checkbox'> {
  /**
   * @desc Checkbox 类名
   * @descEN Checkbox class name
   */
  checkboxCls: string;
  /**
   * @desc Checkbox 尺寸
   * @descEN Size of Checkbox
   */
  checkboxSize: number;
}

// ============================== Styles ==============================
export const genCheckboxStyle: GenerateStyle<CheckboxToken> = (token) => {
  const { checkboxCls, checkboxSize, lineWidth } = token;
  const wrapperCls = `${checkboxCls}-wrapper`;
  // Match the full class suffix since Typography supports custom `prefixCls`
  const ellipsisCls = '[class$="-ellipsis-single-line"], [class*="-ellipsis-single-line "]';
  const hoverMediaQuery = '@media (hover: hover) and (pointer: fine)';

  return [
    // ===================== Basic =====================
    {
      // Group
      [`${checkboxCls}-group`]: {
        ...resetComponent(token),

        display: 'inline-flex',
        flexWrap: 'wrap',
        columnGap: token.marginXS,

        // Group > Grid
        [`> ${token.antCls}-row`]: {
          flex: 1,
        },
      },

      // Wrapper
      [wrapperCls]: {
        ...resetComponent(token),

        display: 'inline-flex',
        alignItems: 'baseline',
        cursor: 'pointer',

        // Fix checkbox & radio in flex align #30260
        '&:after': {
          display: 'inline-block',
          width: 0,
          overflow: 'hidden',
          content: "'\\a0'",
        },

        // Checkbox near checkbox
        [`& + ${wrapperCls}`]: {
          marginInlineStart: 0,
        },
      },

      // Wrapper > Checkbox
      [checkboxCls]: {
        ...resetComponent(token),

        position: 'relative',
        whiteSpace: 'nowrap',
        lineHeight: 1,
        cursor: 'pointer',

        // To make alignment right when `controlHeight` is changed
        // Ref: https://github.com/ant-design/ant-design/issues/41564
        alignSelf: 'center',

        // Styles moved from inner
        boxSizing: 'border-box',
        display: 'block',
        width: checkboxSize,
        height: checkboxSize,
        backgroundColor: token.colorBgContainer,
        border: `${unit(lineWidth)} ${token.lineType} ${token.colorBorder}`,
        borderRadius: token.borderRadiusSM,
        borderCollapse: 'separate',
        transition: `all ${token.motionDurationSlow}`,
        flex: 'none',
        ...genNoMotionStyle(),

        // Checkmark
        '&:after': {
          boxSizing: 'border-box',
          direction: 'ltr',
          position: 'absolute',
          top: `calc(${checkboxSize} / 2 - ${lineWidth})`,
          insetInlineStart: `calc(${checkboxSize} / 4 - ${lineWidth})`,
          display: 'table',
          width: token.calc(checkboxSize).div(14).mul(5).equal(),
          height: token.calc(checkboxSize).div(14).mul(8).equal(),
          border: `${unit(token.lineWidthBold)} solid ${token.colorWhite}`,
          borderTop: 0,
          borderInlineStart: 0,
          transform: 'rotate(45deg) scale(0) translate(-50%,-50%)',
          opacity: 0,
          content: '""',
          transition: `all ${token.motionDurationFast} ${token.motionEaseInBack}, opacity ${token.motionDurationFast}`,
          ...genNoMotionRawStyle(),
        },

        // Wrapper > Checkbox > input
        [`${checkboxCls}-input`]: {
          position: 'absolute',
          // Since baseline align will get additional space offset,
          // we need to move input to top to make it align with text.
          // Ref: https://github.com/ant-design/ant-design/issues/38926#issuecomment-1486137799
          inset: `calc(-1 * (${lineWidth}))`,
          zIndex: 1,
          cursor: 'pointer',
          opacity: 0,
          margin: 0,
        },

        // Focus outline on checkbox when input is focus-visible
        [`&:has(${checkboxCls}-input:focus-visible)`]: genFocusOutline(token),

        // Wrapper > Checkbox + Text
        '& + span': {
          paddingInlineStart: token.paddingXS,
          paddingInlineEnd: token.paddingXS,
        },
      },
    },

    // ==================== Ellipsis ===================
    // Only shrink for ellipsis content, other labels would overlap their siblings
    // https://github.com/ant-design/ant-design/issues/47296
    {
      [`${checkboxCls}-group, ${wrapperCls}`]: {
        [`&:has(${ellipsisCls})`]: {
          minWidth: 0,
          maxWidth: '100%',
        },
      },

      // Keep nested, cssinjs splits root selectors by the comma inside `:has()`
      [wrapperCls]: {
        [`${checkboxCls}-label:has(${ellipsisCls})`]: {
          minWidth: 0,
        },
      },
    },

    // ===================== Hover =====================
    {
      [hoverMediaQuery]: {
        // Wrapper & Wrapper > Checkbox
        [`
          ${wrapperCls}:not(${wrapperCls}-disabled),
          ${checkboxCls}:not(${checkboxCls}-disabled)
        `]: {
          [`&:hover ${checkboxCls}`]: {
            borderColor: token.colorPrimary,
          },
        },

        [`${wrapperCls}:not(${wrapperCls}-disabled)`]: {
          [`&:hover ${checkboxCls}-checked:not(${checkboxCls}-disabled)`]: {
            backgroundColor: token.colorPrimaryHover,
            borderColor: 'transparent',
          },
        },
      },
    },

    // ==================== Checked ====================
    {
      // Wrapper > Checkbox
      [`${checkboxCls}-checked`]: {
        backgroundColor: token.colorPrimary,
        borderColor: token.colorPrimary,

        '&:after': {
          opacity: 1,
          transform: 'rotate(45deg) scale(1) translate(-50%,-50%)',
          transition: `all ${token.motionDurationMid} ${token.motionEaseOutBack} ${token.motionDurationFast}`,
          ...genNoMotionRawStyle(),
        },

        [hoverMediaQuery]: {
          // Hover on checked checkbox directly
          [`&:not(${checkboxCls}-disabled):hover`]: {
            backgroundColor: token.colorPrimaryHover,
            borderColor: 'transparent',
          },
        },
      },
    },

    // ================= Indeterminate =================
    {
      [checkboxCls]: {
        '&-indeterminate': {
          backgroundColor: token.colorBgContainer,
          borderColor: token.colorBorder,

          '&:after': {
            top: '50%',
            insetInlineStart: '50%',
            width: token.calc(token.fontSizeLG).div(2).equal(),
            height: token.calc(token.fontSizeLG).div(2).equal(),
            backgroundColor: token.colorPrimary,
            border: 0,
            transform: 'translate(-50%, -50%) scale(1)',
            opacity: 1,
            content: '""',
          },

          [hoverMediaQuery]: {
            // https://github.com/ant-design/ant-design/issues/50074
            [`&:not(${checkboxCls}-disabled):hover`]: {
              backgroundColor: token.colorBgContainer,
              borderColor: token.colorPrimary,
            },
          },
        },
      },
    },

    // ==================== Disable ====================
    {
      // Wrapper
      [`${wrapperCls}-disabled`]: {
        cursor: 'not-allowed',
      },

      // Wrapper > Checkbox
      [`${checkboxCls}-disabled`]: {
        // Wrapper > Checkbox > input
        [`&, ${checkboxCls}-input`]: {
          cursor: 'not-allowed',
          // Disabled for native input to enable Tooltip event handler
          // ref: https://github.com/ant-design/ant-design/issues/39822#issuecomment-1365075901
          pointerEvents: 'none',
        },

        // Disabled checkbox styles
        background: token.colorBgContainerDisabled,
        borderColor: token.colorBorder,

        '&:after': {
          borderColor: token.colorTextDisabled,
        },

        '& + span': {
          color: token.colorTextDisabled,
        },

        [`&${checkboxCls}-indeterminate::after`]: {
          background: token.colorTextDisabled,
        },
      },
    },
  ];
};

// ============================== Export ==============================
export function getStyle(prefixCls: string, token: FullToken<'Checkbox'>) {
  const checkboxToken: CheckboxToken = mergeToken<CheckboxToken>(token, {
    checkboxCls: `.${prefixCls}`,
    checkboxSize: token.controlInteractiveSize,
  });

  return genCheckboxStyle(checkboxToken);
}

export default genStyleHooks('Checkbox', (token, { prefixCls }) => [getStyle(prefixCls, token)]);
