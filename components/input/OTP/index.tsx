import * as React from 'react';
import { isReactRenderable, pickAttrs, useEvent } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../../_util/hooks/useMergeSemantic/semanticType';
import { useSyncState } from '../../_util/hooks';
import { isFunction, isString } from '../../_util/is';
import { getMergedStatus } from '../../_util/statusUtils';
import type { InputStatus } from '../../_util/statusUtils';
import { devUseWarning } from '../../_util/warning';
import type { Variant } from '../../config-provider';
import { useComponentConfig } from '../../config-provider/context';
import DisabledContext from '../../config-provider/DisabledContext';
import useSize from '../../config-provider/hooks/useSize';
import type { SizeType } from '../../config-provider/SizeContext';
import { FormItemInputContext } from '../../form/context';
import type { FormItemStatusContextProps } from '../../form/context';
import useVariant from '../../form/hooks/useVariants';
import useLocale from '../../locale/useLocale';
import type { InputRef } from '../Input';
import useStyle from '../style/otp';
import OTPInput from './OTPInput';
import type { OTPInputProps } from './OTPInput';

export type OTPSemanticType = {
  classNames?: {
    root?: string;
    input?: string;
    separator?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    input?: React.CSSProperties;
    separator?: React.CSSProperties;
  };
};

export type OTPSemanticAllType = GenerateSemantic<OTPSemanticType, OTPProps>;

export interface OTPRef {
  focus: VoidFunction;
  blur: VoidFunction;
  nativeElement: HTMLDivElement;
}

export interface OTPProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onInput'> {
  prefixCls?: string;
  length?: number;

  // Style
  variant?: Variant;
  rootClassName?: string;
  className?: string;
  style?: React.CSSProperties;
  size?: SizeType;

  // Values
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  formatter?: (value: string) => string;
  separator?: ((index: number) => React.ReactNode) | React.ReactNode;

  // Status
  disabled?: boolean;
  status?: InputStatus;

  mask?: boolean | string;

  type?: React.HTMLInputTypeAttribute;

  autoComplete?: string;

  onInput?: (value: string[]) => void;

  classNames?: OTPSemanticAllType['classNamesAndFn'];
  styles?: OTPSemanticAllType['stylesAndFn'];
}

function strToArr(str: string) {
  // Each value cell holds one Unicode code point. Only the mask check uses grapheme clusters.
  return Array.from(str || '');
}

interface SeparatorProps {
  index: number;
  prefixCls: string;
  separator: OTPProps['separator'];
  className?: string;
  style?: React.CSSProperties;
}

const Separator: React.FC<Readonly<SeparatorProps>> = (props) => {
  const { index, prefixCls, separator, className: semanticClassName, style: semanticStyle } = props;
  const separatorNode = isFunction(separator) ? separator(index) : separator;
  if (!isReactRenderable(separatorNode)) {
    return null;
  }
  return (
    <span className={clsx(`${prefixCls}-separator`, semanticClassName)} style={semanticStyle}>
      {separatorNode}
    </span>
  );
};

const OTP = React.forwardRef<OTPRef, OTPProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    length = 6,
    size: customSize,
    defaultValue,
    value,
    onChange,
    formatter,
    separator,
    variant: customizeVariant,
    disabled,
    status: customStatus,
    autoFocus,
    mask,
    type,
    autoComplete,
    onInput,
    onFocus,
    inputMode,
    classNames,
    styles,
    rootClassName,
    className,
    style,
    ...restProps
  } = props;

  if (process.env.NODE_ENV !== 'production') {
    const warning = devUseWarning('Input.OTP');
    if (isString(mask) && mask.length > 1) {
      const { Segmenter } = Intl as typeof Intl & {
        Segmenter?: new () => {
          segment: (input: string) => {
            containing: (index: number) => { segment: string } | undefined;
          };
        };
      };
      const singleCharacter =
        typeof Segmenter === 'function'
          ? new Segmenter().segment(mask).containing(0)?.segment === mask
          : strToArr(mask).length === 1;
      warning(singleCharacter, 'usage', '`mask` prop should be a single character.');
    }
  }

  const {
    classNames: contextClassNames,
    styles: contextStyles,
    getPrefixCls,
    direction,
    style: contextStyle,
    className: contextClassName,
  } = useComponentConfig('otp');
  const prefixCls = getPrefixCls('otp', customizePrefixCls);
  const [variant] = useVariant('otp', customizeVariant, undefined, 'input');

  // ========================= Size =========================
  const mergedSize = useSize((ctx) => customSize ?? ctx);

  // ======================= Disabled =======================
  const contextDisabled = React.useContext(DisabledContext);
  const mergedDisabled = disabled ?? contextDisabled;

  const mergedProps: OTPProps = {
    ...props,
    length,
    variant,
    size: mergedSize,
    disabled: mergedDisabled,
  };

  const contextStyleRoot = useSemanticRootStyle(contextStyle);
  const styleRoot = useSemanticRootStyle(style);

  const [mergedClassNames, mergedStyles] = useMergeSemantic<
    OTPSemanticAllType['classNames'],
    OTPSemanticAllType['styles'],
    OTPProps
  >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
    props: mergedProps,
  });

  // `aria-invalid` is not supported on `role="group"`, so it is set on each cell instead
  const { 'aria-invalid': ariaInvalid, ...restDomProps } = restProps;
  const domAttrs = pickAttrs(restDomProps, {
    aria: true,
    data: true,
    attr: true,
  });

  const [inputLocale] = useLocale('Input');

  // ========================= Root =========================
  // Style
  const [hashId, cssVarCls] = useStyle(prefixCls);

  // ======================== Status ========================
  const formContext = React.useContext(FormItemInputContext);
  const mergedStatus = getMergedStatus(formContext.status, customStatus);

  const proxyFormContext = React.useMemo<FormItemStatusContextProps>(
    () => ({
      ...formContext,
      status: mergedStatus,
      hasFeedback: false,
      feedbackIcon: null,
    }),
    [formContext, mergedStatus],
  );

  // ========================= Refs =========================
  const containerRef = React.useRef<HTMLDivElement>(null);

  const inputsRef = React.useRef<Record<number, InputRef | null>>({});

  React.useImperativeHandle(ref, () => ({
    focus: () => {
      inputsRef.current[0]?.focus();
    },
    blur: () => {
      for (let i = 0; i < length; i += 1) {
        inputsRef.current[i]?.blur();
      }
    },
    nativeElement: containerRef.current!,
  }));

  // ======================= Formatter ======================
  const internalFormatter = (txt: string) => (formatter ? formatter(txt) : txt);

  // ======================== Values ========================
  const [getValueCells, setValueCells] = useSyncState<string[]>(
    strToArr(internalFormatter(defaultValue || '')),
  );
  const valueCells = getValueCells();

  React.useEffect(() => {
    if (value !== undefined) {
      setValueCells(strToArr(value));
    }
  }, [value]);

  const triggerValueCellsChange = useEvent((nextValueCells: string[]) => {
    const prevCells = getValueCells();
    setValueCells(nextValueCells);

    if (onInput) {
      onInput(nextValueCells);
    }

    // Trigger if all cells are filled
    if (
      onChange &&
      nextValueCells.length === length &&
      nextValueCells.every((c) => c) &&
      nextValueCells.some((c, index) => prevCells[index] !== c)
    ) {
      onChange(nextValueCells.join(''));
    }
  });

  const patchValue = useEvent((index: number, chars: string[]) => {
    let nextCells = [...valueCells];

    // Fill cells till index
    for (let i = 0; i < index; i += 1) {
      if (!nextCells[i]) {
        nextCells[i] = '';
      }
    }

    if (chars.length <= 1) {
      nextCells[index] = chars[0] ?? '';
    } else {
      nextCells = nextCells.slice(0, index).concat(chars);
    }

    // Clean the last empty cell
    for (let i = nextCells.length - 1; i >= 0; i -= 1) {
      if (nextCells[i]) {
        break;
      }
      nextCells.pop();
    }

    // Format before limiting the length to avoid losing valid characters.
    const formattedValue = internalFormatter(nextCells.map((c) => c || ' ').join(''));
    nextCells = strToArr(formattedValue).map((c, i) => {
      if (c === ' ' && !nextCells[i]) {
        return nextCells[i];
      }
      return c;
    });

    return nextCells.slice(0, length);
  });

  // ======================== Change ========================
  const onInputChange: OTPInputProps['onChange'] = (index, txt) => {
    const chars = strToArr(txt);
    const nextCells = patchValue(index, chars);

    const nextIndex = Math.min(index + chars.length, length - 1);

    // Update cells before moving focus so that the focus guard reads fresh values.
    triggerValueCellsChange(nextCells);

    if (nextIndex !== index && nextCells[index] !== undefined) {
      inputsRef.current[nextIndex]?.focus();
    }
  };

  const onInputActiveChange: OTPInputProps['onActiveChange'] = (nextIndex) => {
    inputsRef.current[nextIndex]?.focus();
  };

  // ======================== Focus ========================
  const onInputFocus = (event: React.FocusEvent<HTMLInputElement>, index: number) => {
    // keep focus on the first empty cell
    for (let i = 0; i < index; i += 1) {
      if (!getValueCells()[i]) {
        inputsRef.current[i]?.focus();
        break;
      }
    }

    onFocus?.(event);
  };

  // ======================== Render ========================
  const inputSharedProps: Partial<OTPInputProps> = {
    'aria-invalid': ariaInvalid ?? (mergedStatus === 'error' || undefined),
    variant,
    disabled,
    status: mergedStatus as InputStatus,
    mask,
    type,
    inputMode,
    autoComplete,
  };

  return (
    <div
      {...domAttrs}
      ref={containerRef}
      className={clsx(
        className,
        rootClassName,
        prefixCls,
        {
          [`${prefixCls}-sm`]: mergedSize === 'small',
          [`${prefixCls}-lg`]: mergedSize === 'large',
          [`${prefixCls}-rtl`]: direction === 'rtl',
        },
        cssVarCls,
        hashId,
        contextClassName,
        mergedClassNames.root,
      )}
      style={mergedStyles.root}
      role="group"
    >
      <FormItemInputContext.Provider value={proxyFormContext}>
        {Array.from({ length }).map((_, index) => {
          const key = `otp-${index}`;
          const singleValue = valueCells[index] || '';
          return (
            <React.Fragment key={key}>
              <OTPInput
                ref={(inputEle) => {
                  inputsRef.current[index] = inputEle;
                }}
                index={index}
                aria-label={inputLocale.otpCell
                  ?.replace(/\$\{index\}/g, String(index + 1))
                  .replace(/\$\{total\}/g, String(length))}
                size={mergedSize}
                htmlSize={1}
                className={clsx(mergedClassNames.input, `${prefixCls}-input`)}
                style={mergedStyles.input}
                onChange={onInputChange}
                value={singleValue}
                onActiveChange={onInputActiveChange}
                autoFocus={index === 0 && autoFocus}
                onFocus={(event) => onInputFocus(event, index)}
                {...inputSharedProps}
              />
              {index < length - 1 && (
                <Separator
                  separator={separator}
                  index={index}
                  prefixCls={prefixCls}
                  className={clsx(mergedClassNames.separator)}
                  style={mergedStyles.separator}
                />
              )}
            </React.Fragment>
          );
        })}
      </FormItemInputContext.Provider>
    </div>
  );
});

export default OTP;
