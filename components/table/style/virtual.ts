import { unit } from '@ant-design/cssinjs';
import type { CSSObject } from '@ant-design/cssinjs';

import { genCssVar } from '../../theme/util/genStyleUtils';
import type { TableToken } from './index';

const genVirtualStyle = (token: TableToken, cssVarPrefix?: string): CSSObject => {
  const { componentCls, motionDurationMid, lineWidth, lineType, tableBorderColor } = token;

  const [, varRef] = genCssVar(cssVarPrefix ?? token.antCls, 'table');
  const tableBorder = `${unit(lineWidth)} ${lineType} ${tableBorderColor}`;

  const rowCellCls = `${componentCls}-expanded-row-cell`;

  return {
    [`${componentCls}-wrapper`]: {
      // ========================== Row ==========================
      [`${componentCls}-tbody-virtual`]: {
        [`${componentCls}-tbody-virtual-scrollbar`]: {
          cursor: 'pointer',
          ['--rc-virtual-list-scrollbar-bg' as const]: varRef('virtual-scroll-thumb-bg'),
          backgroundColor: token.scrollBarTrackBg,

          '&:hover': {
            backgroundColor: varRef('scroll-bar-track-bg', token.colorFillQuaternary),
          },
        },

        [`${componentCls}-tbody-virtual-holder-inner`]: {
          [`
            & > ${componentCls}-row,
            & > div:not(${componentCls}-row) > ${componentCls}-row
          `]: {
            display: 'flex',
            boxSizing: 'border-box',
            width: '100%',

            [`> ${componentCls}-cell`]: {
              alignContent: 'center',
            },
          },
        },

        [`${componentCls}-cell`]: {
          borderBottom: tableBorder,
          transition: `background-color ${motionDurationMid}`,
        },

        [`${componentCls}-expanded-row`]: {
          [`${rowCellCls}${rowCellCls}-fixed`]: {
            position: 'sticky',
            insetInlineStart: 0,
            overflow: 'hidden',
            width: `calc(var(--virtual-width) - ${unit(lineWidth)})`,
            borderInlineEnd: 'none',
          },
        },
      },

      // ======================== Border =========================
      [`${componentCls}-bordered`]: {
        [`${componentCls}-tbody-virtual`]: {
          '&:after': {
            content: '""',
            insetInline: 0,
            bottom: 0,
            borderBottom: tableBorder,
            position: 'absolute',
          },

          [`${componentCls}-cell`]: {
            borderInlineEnd: tableBorder,
          },
        },

        // Empty placeholder
        [`&${componentCls}-virtual`]: {
          [`${componentCls}-placeholder ${componentCls}-cell`]: {
            borderInlineEnd: tableBorder,
            borderBottom: tableBorder,
          },
        },
      },
    },
  };
};

export default genVirtualStyle;
