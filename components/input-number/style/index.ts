import type { CSSObject } from '@ant-design/cssinjs';
import { unit } from '@ant-design/cssinjs';

import {
  genAllowClearStyle,
  genBasicInputStyle,
  genPlaceholderStyle,
  initInputToken,
} from '../../input/style';
import {
  genBorderlessStyle,
  genFilledStyle,
  genOutlinedStyle,
  genUnderlinedStyle,
} from '../../input/style/variants';
import { resetComponent, resetIcon } from '../../style';
import { genCompactItemStyle } from '../../style/compact-item';
import type { GenerateStyle } from '../../theme/internal';
import { genStyleHooks, mergeToken } from '../../theme/internal';
import { genCssVar } from '../../theme/util/genStyleUtils';
import type { ComponentToken, InputNumberToken } from './token';
import { prepareComponentToken } from './token';

export type { ComponentToken };

const genInputNumberStyles: GenerateStyle<InputNumberToken> = (token) => {
  const {
    componentCls,
    lineWidth,
    lineType,
    borderRadius,
    inputFontSizeSM,
    inputFontSizeLG,
    colorError,
    paddingInlineSM,
    paddingBlockSM,
    paddingBlockLG,
    paddingInlineLG,
    colorIcon,
    colorTextDisabled,
    motionDurationMid,
    handleHoverColor,
    handleOpacity,
    paddingInline,
    paddingBlock,
    handleBg,
    handleActiveBg,
    inputAffixPadding,
    borderRadiusSM,
    controlWidth,
    handleBorderColor,
    filledHandleBg,
    lineHeightLG,
    antCls,
  } = token;

  const borderStyle = `${unit(lineWidth)} ${lineType} ${handleBorderColor}`;

  const [varName, varRef] = genCssVar(antCls, 'input-number');

  return [
    // ==========================================================
    // ==                         Base                         ==
    // ==========================================================
    {
      [componentCls]: {
        ...resetComponent(token),
        ...genBasicInputStyle(token),

        [varName('input-padding-block')]: unit(paddingBlock),
        [varName('input-padding-inline')]: unit(paddingInline),

        display: 'inline-flex',
        width: controlWidth,
        margin: 0,
        paddingBlock: 0,
        borderRadius,

        // ======================= Variants =======================
        ...genOutlinedStyle(token, {
          [`${componentCls}-actions`]: {
            background: handleBg,
            [`${componentCls}-action-down`]: {
              borderBlockStart: borderStyle,
            },
          },
        }),
        ...genFilledStyle(token, {
          [`${componentCls}-actions`]: {
            background: filledHandleBg,
            [`${componentCls}-action-down`]: {
              borderBlockStart: borderStyle,
            },
          },
          '&:focus-within': {
            [`${componentCls}-actions`]: {
              background: handleBg,
            },
          },
        }),
        ...genUnderlinedStyle(token, {
          [`${componentCls}-actions`]: {
            background: handleBg,
            [`${componentCls}-action-down`]: {
              borderBlockStart: borderStyle,
            },
          },
        }),
        ...genBorderlessStyle(token),

        // InputNumber 两层结构：borderless 补偿只加在内层 input 的 CSS 变量上，避免外层+内层双重 padding 导致高度异常
        [`&${componentCls}-borderless`]: {
          paddingBlock: 0,
          [varName('input-padding-block')]: unit(token.calc(paddingBlock).add(lineWidth).equal()),
        },
        [`&${componentCls}-borderless${componentCls}-sm`]: {
          paddingBlock: 0,
          [varName('input-padding-block')]: unit(token.calc(paddingBlockSM).add(lineWidth).equal()),
        },
        [`&${componentCls}-borderless${componentCls}-lg`]: {
          paddingBlock: 0,
          [varName('input-padding-block')]: unit(token.calc(paddingBlockLG).add(lineWidth).equal()),
        },

        // ========================= RTL ==========================
        '&-rtl': {
          direction: 'rtl',

          [`${componentCls}-input`]: {
            direction: 'rtl',
          },
        },

        // ===================== Out Of Range =====================
        [`&${componentCls}-out-of-range`]: {
          [`${componentCls}-input`]: {
            color: colorError,
          },
        },

        // ======================== Input =========================
        [`${componentCls}-input`]: {
          ...resetComponent(token),
          width: '100%',
          paddingBlock: varRef('input-padding-block'),
          textAlign: 'start',
          backgroundColor: 'transparent',
          border: 0,
          borderRadius: 0,
          outline: 0,
          transition: `all ${motionDurationMid} linear`,
          appearance: 'textfield',
          fontSize: 'inherit',
          lineHeight: 'inherit',
          ...genPlaceholderStyle(token.colorTextPlaceholder),

          '&[type="number"]::-webkit-inner-spin-button, &[type="number"]::-webkit-outer-spin-button':
            {
              margin: 0,
              appearance: 'none',
            },
        },
        // ======================= Disabled =======================
        [`&-disabled ${componentCls}-input`]: {
          cursor: 'not-allowed',
          color: token.colorTextDisabled,
        },
      },
    },

    // ==========================================================
    // ==                        Action                        ==
    // ==========================================================
    {
      [componentCls]: {
        // ======================= Shared =======================
        [`${componentCls}-action`]: {
          ...resetIcon(),

          userSelect: 'none',
          overflow: 'hidden',
          fontWeight: 700,
          lineHeight: 0,
          textAlign: 'center',
          cursor: 'pointer',
          transition: `all ${motionDurationMid} linear`,

          // Active: change background not disabled only;
          [`&:active:not(${componentCls}-action-up-disabled):not(${componentCls}-action-down-disabled)`]:
            {
              background: handleActiveBg,
            },

          // Hover: change color not disabled only;
          [`&:hover:not(${componentCls}-action-up-disabled):not(${componentCls}-action-down-disabled)`]:
            {
              color: handleHoverColor,
            },

          [`&${componentCls}-action-up-disabled, &${componentCls}-action-down-disabled`]: {
            cursor: 'not-allowed',
            color: colorTextDisabled,
          },
        },

        // ===================== Input Mode =====================
        '&-mode-input': {
          overflow: 'hidden',

          [`${componentCls}-actions`]: {
            position: 'absolute',
            insetBlockStart: 0,
            insetInlineEnd: 0,
            width: token.handleVisibleWidth,
            opacity: handleOpacity,
            height: '100%',
            borderRadius: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            transition: `all ${motionDurationMid}`,
            overflow: 'hidden',

            // Fix input number inside Menu makes icon too large
            // We arise the selector priority by nest selector here
            // https://github.com/ant-design/ant-design/issues/14367
            [`${componentCls}-action`]: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 'auto',
              height: '40%',
              marginInlineEnd: 0,
              fontSize: token.handleFontSize,
            },
          },

          [`&:hover ${componentCls}-actions, &-focused ${componentCls}-actions`]: {
            width: token.handleWidth,
            opacity: 1,
          },

          [`${componentCls}-action`]: {
            color: colorIcon,
            height: '50%',
            borderInlineStart: borderStyle,

            // Hover: change height not disabled only;
            [`&:hover:not(${componentCls}-action-up-disabled):not(${componentCls}-action-down-disabled)`]:
              {
                height: `60%`,
              },
          },

          [`&${componentCls}-disabled, &${componentCls}-readonly`]: {
            [`${componentCls}-actions`]: {
              display: 'none',
            },
          },
        },

        // ==================== Spinner Mode ====================
        [`&${componentCls}-mode-spinner`]: {
          padding: 0,
          width: 'auto',

          [`${componentCls}-prefix`]: {
            marginInlineStart: varRef('input-padding-inline'),
          },

          [`${componentCls}-suffix`]: {
            marginInlineEnd: varRef('input-padding-inline'),
          },

          [`${componentCls}-action`]: {
            flex: 'none',
            paddingInline: varRef('input-padding-inline'),

            '&-up': {
              borderInlineStart: borderStyle,
            },

            '&-down': {
              borderInlineEnd: borderStyle,
            },
          },

          [`${componentCls}-input`]: {
            textAlign: 'center',
            paddingInline: varRef('input-padding-inline'),
          },
        },
      },
    },

    // ==========================================================
    // ==                         Size                         ==
    // ==========================================================
    {
      [componentCls]: {
        '&-lg': {
          [varName('input-padding-block')]: unit(paddingBlockLG),
          [varName('input-padding-inline')]: unit(paddingInlineLG),

          paddingBlock: 0,
          fontSize: inputFontSizeLG,
          lineHeight: lineHeightLG,
        },

        '&-sm': {
          [varName('input-padding-block')]: unit(paddingBlockSM),
          [varName('input-padding-inline')]: unit(paddingInlineSM),

          paddingBlock: 0,
          fontSize: inputFontSizeSM,
          borderRadius: borderRadiusSM,
        },
      },
    },

    // ==========================================================
    // ==                      Pre/Suffix                      ==
    // ==========================================================
    {
      [componentCls]: {
        ...genAllowClearStyle(token),

        [`${componentCls}-prefix, ${componentCls}-suffix`]: {
          display: 'flex',
          flex: 'none',
          alignItems: 'center',
          alignSelf: 'center',
          pointerEvents: 'none',
        },

        [`${componentCls}-prefix`]: {
          marginInlineEnd: inputAffixPadding,
        },

        [`${componentCls}-suffix`]: {
          height: '100%',
          marginInlineStart: inputAffixPadding,
          transition: `margin ${motionDurationMid}`,

          [`${componentCls}-clear-icon`]: {
            flex: 'none',
            pointerEvents: 'auto',
          },
        },

        [`&-mode-input:not(${componentCls}-without-controls)`]: {
          [varName('actions-width')]: unit(token.handleVisibleWidth),

          [`&:hover, &${componentCls}-focused`]: {
            [varName('actions-width')]: unit(token.handleWidth),
          },

          [`${componentCls}-suffix`]: {
            marginInlineEnd: varRef('actions-width'),
          },
        },

        // Reserve space for the digits and stepper before the suffix moves on hover or focus.
        '&-auto-width': {
          minWidth: 'min-content',

          [`> ${componentCls}-input`]: {
            flex: 'auto',
            width: token
              .calc('4ch')
              .add(token.handleWidth)
              .sub(varRef('actions-width', '0px'))
              .equal(),
            transitionTimingFunction: 'ease',
          },
        },
      },
    },
  ];
};

const genCompatibleStyles: GenerateStyle<InputNumberToken, CSSObject> = (token) => {
  const { componentCls, antCls } = token;

  return {
    [`${componentCls}-addon`]: {
      [`&:has(${antCls}-select)`]: {
        border: 0,
        padding: 0,
      },
    },
  };
};

export default genStyleHooks(
  'InputNumber',
  (token) => {
    const inputNumberToken = mergeToken<InputNumberToken>(token, initInputToken(token));
    return [
      genInputNumberStyles(inputNumberToken),
      genCompatibleStyles(inputNumberToken),
      // =====================================================
      // ==             Space Compact                       ==
      // =====================================================
      genCompactItemStyle(inputNumberToken),
    ];
  },
  prepareComponentToken,
  {
    unitless: {
      handleOpacity: true,
    },
    resetFont: false,
  },
);
