import * as React from 'react';
import type { JSX } from 'react';
import EditOutlined from '@ant-design/icons/EditOutlined';
import type { AutoSizeType } from '@rc-component/input';
import ResizeObserver from '@rc-component/resize-observer';
import {
  composeRef,
  isReactRenderable,
  omit,
  toArray,
  useControlledState,
  useDelayState,
  useLayoutEffect,
} from '@rc-component/util';
import { clsx } from 'clsx';

import type { GenerateSemantic } from '../../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../../_util/is';
import { isStyleSupport } from '../../_util/styleChecker';
import type { DirectionType } from '../../config-provider';
import useLocale from '../../locale/useLocale';
import { genCssVar } from '../../theme/util/genStyleUtils';
import type { TooltipProps } from '../../tooltip';
import Tooltip from '../../tooltip';
import Editable from '../Editable';
import useCopyClick from '../hooks/useCopyClick';
import useMergedConfig from '../hooks/useMergedConfig';
import usePrevious from '../hooks/usePrevious';
import useTooltipProps from '../hooks/useTooltipProps';
import { useTypographySemantic } from '../hooks/useTypographySemantic';
import type { TypographyProps } from '../Typography';
import { InternalTypography } from '../Typography';
import CopyBtn from './CopyBtn';
import Ellipsis, { EllipsisMeasureContext } from './Ellipsis';
import EllipsisTooltip from './EllipsisTooltip';
import { isEleEllipsis, isValidText } from './util';

export type BaseType = 'secondary' | 'success' | 'warning' | 'danger';

export type TypographySemanticType = {
  classNames?: {
    root?: string;
    actions?: string;
    action?: string;
    textarea?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    actions?: React.CSSProperties;
    action?: React.CSSProperties;
    textarea?: React.CSSProperties;
  };
};

export interface BaseTypographyProps extends React.HTMLAttributes<HTMLElement> {
  id?: string;
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  style?: React.CSSProperties;
  classNames?: TypographySemanticAllType['classNamesAndFn'];
  styles?: TypographySemanticAllType['stylesAndFn'];
  children?: React.ReactNode;
  'aria-label'?: string;
  direction?: DirectionType;
  /** @private */
  component?: keyof JSX.IntrinsicElements;
}

export type TypographySemanticAllType = GenerateSemantic<
  TypographySemanticType,
  BaseTypographyProps
>;

export interface CopyConfig {
  text?: string | (() => string | Promise<string>);
  onCopy?: (event?: React.MouseEvent<HTMLButtonElement>) => void;
  icon?: React.ReactNode;
  tooltips?: React.ReactNode;
  format?: 'text/plain' | 'text/html';
  tabIndex?: number;
}

export interface ActionsConfig {
  placement?: 'start' | 'end';
}

interface EditConfig {
  text?: string;
  editing?: boolean;
  icon?: React.ReactNode;
  tooltip?: React.ReactNode;
  onStart?: () => void;
  onChange?: (value: string) => void;
  onCancel?: () => void;
  onEnd?: () => void;
  maxLength?: number;
  autoSize?: boolean | AutoSizeType;
  triggerType?: ('icon' | 'text')[];
  enterIcon?: React.ReactNode;
  tabIndex?: number;
}

export interface EllipsisConfig {
  rows?: number;
  expandable?: boolean | 'collapsible';
  suffix?: string;
  symbol?: React.ReactNode | ((expanded: boolean) => React.ReactNode);
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpand?: (e: React.MouseEvent<HTMLElement, MouseEvent>, info: { expanded: boolean }) => void;
  onEllipsis?: (ellipsis: boolean) => void;
  tooltip?: React.ReactNode | TooltipProps;
}

export interface ShimmerConfig {
  duration?: number | [motionTime: number, waitTime: number];
}

export interface BlockProps<C extends keyof JSX.IntrinsicElements = keyof JSX.IntrinsicElements>
  extends TypographyProps<C> {
  /**
   * @since 6.4.0
   */
  actions?: ActionsConfig;
  title?: string;
  editable?: boolean | EditConfig;
  copyable?: boolean | CopyConfig;
  type?: BaseType;
  disabled?: boolean;
  ellipsis?: boolean | EllipsisConfig;
  shimmer?: boolean | ShimmerConfig;
  // decorations
  code?: boolean;
  mark?: boolean;
  underline?: boolean;
  delete?: boolean;
  strong?: boolean;
  keyboard?: boolean;
  italic?: boolean;
}

function wrapperDecorations(
  { mark, code, underline, delete: del, strong, keyboard, italic }: BlockProps,
  content: React.ReactNode,
) {
  let currentContent = content;

  function wrap(tag: string, needed?: boolean) {
    if (!needed) {
      return;
    }

    currentContent = React.createElement(tag, {}, currentContent);
  }

  wrap('strong', strong);
  wrap('u', underline);
  wrap('del', del);
  wrap('code', code);
  wrap('mark', mark);
  wrap('kbd', keyboard);
  wrap('i', italic);

  return currentContent;
}

const ELLIPSIS_STR = '...';

const DEFAULT_SHIMMER_DURATION = 1;

const DEFAULT_SHIMMER_CONFIG: ShimmerConfig = { duration: DEFAULT_SHIMMER_DURATION };

const DECORATION_PROPS = [
  'delete',
  'mark',
  'code',
  'underline',
  'strong',
  'keyboard',
  'italic',
] as const;

interface ActionResizeObserverProps {
  disabled?: boolean;
  onResize: (size: string) => void;
  children: (
    measure: boolean,
    ref: React.RefObject<HTMLButtonElement | null>,
  ) => React.ReactElement;
}

interface ActionSize {
  width: number;
  height: number;
}

const parseStylePx = (value: string) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getLayoutActionSize = (element: HTMLElement): ActionSize | null => {
  const style = globalThis.getComputedStyle?.(element);
  if (!style) {
    return null;
  }

  let width = Number.parseFloat(style.width);
  let height = Number.parseFloat(style.height);
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return null;
  }

  if (style.boxSizing !== 'border-box') {
    width +=
      parseStylePx(style.paddingLeft) +
      parseStylePx(style.paddingRight) +
      parseStylePx(style.borderLeftWidth) +
      parseStylePx(style.borderRightWidth);
    height +=
      parseStylePx(style.paddingTop) +
      parseStylePx(style.paddingBottom) +
      parseStylePx(style.borderTopWidth) +
      parseStylePx(style.borderBottomWidth);
  }

  return Number.isFinite(width) && Number.isFinite(height) ? { width, height } : null;
};

const getObservedActionSize = (
  entry: ResizeObserverEntry,
  element: HTMLElement,
): ActionSize | null => {
  const borderBox = entry.borderBoxSize?.[0];
  if (borderBox && Number.isFinite(borderBox.inlineSize) && Number.isFinite(borderBox.blockSize)) {
    const writingMode = globalThis.getComputedStyle?.(element)?.writingMode || '';
    const vertical = writingMode.startsWith('vertical') || writingMode.startsWith('sideways');
    return vertical
      ? { width: borderBox.blockSize, height: borderBox.inlineSize }
      : { width: borderBox.inlineSize, height: borderBox.blockSize };
  }

  return getLayoutActionSize(element);
};

const getRectActionSize = (element: HTMLElement): ActionSize => {
  const { width, height } = element.getBoundingClientRect();
  return { width, height };
};

const ActionResizeObserver: React.FC<ActionResizeObserverProps> = ({
  disabled,
  onResize,
  children,
}) => {
  const isMeasure = React.useContext(EllipsisMeasureContext);
  const actionRef = React.useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const element = actionRef.current;
    if (isMeasure || disabled || !element) {
      return;
    }

    const ResizeObserverCtor = globalThis.ResizeObserver;
    if (typeof ResizeObserverCtor === 'undefined') {
      return;
    }

    let lastSize = '';
    const notify = (size: ActionSize | null) => {
      if (!size) {
        return;
      }
      const { width, height } = size;
      const nextSize = `${width}x${height}`;
      if (nextSize !== lastSize && (width || height || lastSize)) {
        lastSize = nextSize;
        onResize(nextSize);
      }
    };

    const measure = () => {
      notify(getLayoutActionSize(element) ?? getRectActionSize(element));
    };

    const observer = new ResizeObserverCtor((entries) => {
      const entry = entries[0];
      notify((entry && getObservedActionSize(entry, element)) ?? getRectActionSize(element));
    });
    observer.observe(element, { box: 'border-box' });
    measure();

    return () => observer.disconnect();
  }, [disabled, isMeasure, onResize]);

  return children(isMeasure, actionRef);
};

const getMeasureActionStyle = (size: string): React.CSSProperties | undefined => {
  if (!size) {
    return undefined;
  }

  const [width, height] = size.split('x').map(Number);

  return {
    width,
    height,
    minWidth: width,
    maxWidth: width,
    minHeight: height,
    maxHeight: height,
    boxSizing: 'border-box',
    transition: 'none',
  };
};

const Base = React.forwardRef<HTMLElement, BlockProps>((props, ref) => {
  const {
    prefixCls: customizePrefixCls,
    className,
    style,
    classNames,
    styles,
    direction: typographyDirection,
    type,
    disabled,
    children,
    ellipsis,
    shimmer,
    editable,
    copyable,
    actions,
    component,
    title,
    onClick,
    onMouseEnter,
    onMouseLeave,
    ...restProps
  } = props;
  const [textLocale] = useLocale('Text');

  const typographyRef = React.useRef<HTMLElement>(null);
  const editIconRef = React.useRef<HTMLButtonElement>(null);
  const editClickEventRef = React.useRef<React.MouseEvent | null>(null);

  const [mergedClassNames, mergedStyles, prefixCls, direction, rootPrefixCls] =
    useTypographySemantic(customizePrefixCls, classNames, styles, typographyDirection, props);
  const [varName] = genCssVar(rootPrefixCls, 'typography');

  const textProps = omit(restProps, DECORATION_PROPS);

  // ========================== Editable ==========================
  const [enableEdit, editConfig] = useMergedConfig<EditConfig>(editable);
  const [editing, setEditing] = useControlledState(false, editConfig.editing);
  const { triggerType = ['icon'] } = editConfig;
  const hasEditIcon = enableEdit && triggerType.includes('icon');

  const triggerEdit = (edit: boolean) => {
    if (edit) {
      editConfig.onStart?.();
    }

    setEditing(edit);
  };

  // Focus edit icon when back
  const prevEditing = usePrevious(editing);
  useLayoutEffect(() => {
    if (!editing && prevEditing) {
      editIconRef.current?.focus();
    }
  }, [editing]);

  const onEditClick = (e?: React.MouseEvent<HTMLElement>) => {
    e?.preventDefault();
    // Mark the event as handled by the edit icon, since the icon may be rendered in a portal
    // or unmounted by a flushSync in onStart before the root onClick handler runs.
    if (e) {
      editClickEventRef.current = e;
    }
    triggerEdit(true);
  };

  const onEditChange = (value: string) => {
    editConfig.onChange?.(value);
    triggerEdit(false);
  };

  const onEditCancel = () => {
    editConfig.onCancel?.();
    triggerEdit(false);
  };

  // ========================== Copyable ==========================
  const [enableCopy, copyConfig] = useMergedConfig<CopyConfig>(copyable);

  const [editActionSize, setEditActionSize] = React.useState('');
  const [copyActionSize, setCopyActionSize] = React.useState('');

  const onEditActionResize = React.useCallback((size: string) => {
    setEditActionSize(size);
  }, []);

  const onCopyActionResize = React.useCallback((size: string) => {
    setCopyActionSize(size);
  }, []);

  // ========================== Shimmer ===========================
  const [enableShimmer, shimmerConfig] = useMergedConfig<ShimmerConfig>(
    shimmer,
    DEFAULT_SHIMMER_CONFIG,
  );
  const shimmerDuration = shimmerConfig?.duration;
  const [shimmerMotionTime = DEFAULT_SHIMMER_DURATION, shimmerWaitTime = 1] = Array.isArray(
    shimmerDuration,
  )
    ? shimmerDuration
    : [shimmerDuration];

  const { placement = 'end' } = actions ?? {};

  const { copied, copyLoading, onClick: onCopyClick } = useCopyClick({ copyConfig, children });

  // ========================== Ellipsis ==========================
  const [isLineClampSupport, setIsLineClampSupport] = React.useState(false);
  const [isTextOverflowSupport, setIsTextOverflowSupport] = React.useState(false);

  const [isJsEllipsis, setIsJsEllipsis] = React.useState(false);
  const [isNativeEllipsis, setIsNativeEllipsis] = React.useState(false);
  const [isNativeVisible, setIsNativeVisible] = React.useState(true);
  const [enableEllipsis, ellipsisConfig] = useMergedConfig<EllipsisConfig>(ellipsis, {
    expandable: false,
    symbol: (isExpanded) => (isExpanded ? textLocale?.collapse : textLocale?.expand),
  });
  const [expanded, setExpanded] = useControlledState(
    ellipsisConfig.defaultExpanded || false,
    ellipsisConfig.expanded,
  );

  const mergedEnableEllipsis =
    enableEllipsis && (!expanded || ellipsisConfig.expandable === 'collapsible');

  // Shared prop to reduce bundle size
  const { rows = 1 } = ellipsisConfig;

  const needMeasureEllipsis = React.useMemo(
    () =>
      // Disable ellipsis
      mergedEnableEllipsis &&
      // Provide suffix
      (ellipsisConfig.suffix !== undefined ||
        ellipsisConfig.onEllipsis ||
        // Can't use css ellipsis since we need to provide the place for button
        ellipsisConfig.expandable ||
        enableEdit ||
        enableCopy),
    [mergedEnableEllipsis, ellipsisConfig, enableEdit, enableCopy],
  );

  useLayoutEffect(() => {
    if (enableEllipsis && !needMeasureEllipsis) {
      setIsLineClampSupport(isStyleSupport('webkitLineClamp'));
      setIsTextOverflowSupport(isStyleSupport('textOverflow'));
    }
  }, [needMeasureEllipsis, enableEllipsis]);

  const [cssEllipsis, setCssEllipsis] = React.useState(mergedEnableEllipsis);

  const canUseCssEllipsis = React.useMemo(() => {
    if (needMeasureEllipsis) {
      return false;
    }

    if (rows === 1) {
      return isTextOverflowSupport;
    }

    return isLineClampSupport;
  }, [needMeasureEllipsis, rows, isLineClampSupport, isTextOverflowSupport]);

  // We use effect to change from css ellipsis to js ellipsis.
  // To make SSR still can see the ellipsis.
  useLayoutEffect(() => {
    setCssEllipsis(canUseCssEllipsis && mergedEnableEllipsis);
  }, [canUseCssEllipsis, mergedEnableEllipsis]);

  const tooltipProps = useTooltipProps(ellipsisConfig.tooltip, editConfig.text, children);
  const needNativeEllipsisMeasure = cssEllipsis && !!tooltipProps.title;

  const isMergedEllipsis =
    mergedEnableEllipsis &&
    (cssEllipsis ? needNativeEllipsisMeasure && isNativeEllipsis : isJsEllipsis);

  const cssTextOverflow = mergedEnableEllipsis && rows === 1 && cssEllipsis;
  const cssLineClamp = mergedEnableEllipsis && rows > 1 && cssEllipsis;

  // >>>>> Expand
  const onExpandClick: EllipsisConfig['onExpand'] = (e, info) => {
    setExpanded(info.expanded);
    ellipsisConfig.onExpand?.(e, info);
  };

  const [ellipsisWidth, setEllipsisWidth] = React.useState(0);
  const [isHoveringOperations, setIsHoveringOperations] = useDelayState(false);
  const isHoveringTypographyRef = React.useRef(false);

  const onResize = ({ offsetWidth }: { offsetWidth: number }) => {
    setEllipsisWidth(offsetWidth);
  };

  // >>>>> JS Ellipsis
  const onJsEllipsis = (jsEllipsis: boolean) => {
    setIsJsEllipsis(jsEllipsis);

    // Trigger if changed
    if (isJsEllipsis !== jsEllipsis) {
      ellipsisConfig.onEllipsis?.(jsEllipsis);
    }
  };

  // >>>>> Native ellipsis
  const measureNativeEllipsis = React.useCallback(() => {
    const textEle = typographyRef.current;

    if (enableEllipsis && needNativeEllipsisMeasure && textEle) {
      const currentEllipsis = isEleEllipsis(textEle);
      setIsNativeEllipsis((prev) => (prev === currentEllipsis ? prev : currentEllipsis));
    }
  }, [enableEllipsis, needNativeEllipsisMeasure]);

  // Keep the result current while the Typography is hovered, but do not force every
  // Typography instance to read layout during a bulk render or resize.
  React.useEffect(() => {
    if (isHoveringTypographyRef.current) {
      measureNativeEllipsis();
    }
  }, [measureNativeEllipsis, children, cssLineClamp, isNativeVisible, ellipsisWidth]);

  // https://github.com/ant-design/ant-design/issues/36786
  // Use IntersectionObserver to check if element is invisible
  React.useEffect(() => {
    const textEle = typographyRef.current;
    if (
      typeof IntersectionObserver === 'undefined' ||
      !textEle ||
      !needNativeEllipsisMeasure ||
      !mergedEnableEllipsis
    ) {
      return;
    }

    const observer = new IntersectionObserver(() => {
      setIsNativeVisible(!!textEle.offsetParent);
    });
    observer.observe(textEle!);

    return () => {
      observer.disconnect();
    };
  }, [needNativeEllipsisMeasure, mergedEnableEllipsis]);

  // ========================== Tooltip ===========================
  const topAriaLabel = React.useMemo(() => {
    if (!enableEllipsis || cssEllipsis) {
      return undefined;
    }
    return [editConfig.text, children, title, tooltipProps.title].find(isValidText);
  }, [
    enableEllipsis,
    cssEllipsis,
    children,
    title,
    tooltipProps.title,
    isMergedEllipsis,
    editConfig.text,
  ]);

  // =========================== Render ===========================
  // >>>>>>>>>>> Editing input
  if (editing) {
    const childList = toArray(children);
    const childrenText = childList.every(isValidText) ? childList.join('') : '';

    return (
      <Editable
        value={editConfig.text ?? childrenText}
        onSave={onEditChange}
        onCancel={onEditCancel}
        onEnd={editConfig.onEnd}
        prefixCls={prefixCls}
        className={className}
        style={style}
        direction={direction}
        component={component}
        maxLength={editConfig.maxLength}
        autoSize={editConfig.autoSize}
        enterIcon={editConfig.enterIcon}
        classNames={mergedClassNames}
        styles={mergedStyles}
      />
    );
  }

  // >>>>>>>>>>> Typography
  // Expand
  const renderExpand = () => {
    const { expandable, symbol } = ellipsisConfig;
    return expandable ? (
      <button
        type="button"
        key="expand"
        className={clsx(
          `${prefixCls}-${expanded ? 'collapse' : 'expand'}`,
          mergedClassNames.action,
        )}
        style={mergedStyles.action}
        onClick={(e) => onExpandClick(e!, { expanded: !expanded })}
        aria-label={expanded ? textLocale.collapse : textLocale?.expand}
      >
        {isFunction(symbol) ? symbol(expanded) : symbol}
      </button>
    ) : null;
  };

  // Edit
  const renderEdit = () => {
    if (!hasEditIcon) {
      return null;
    }

    const { icon, tooltip, tabIndex } = editConfig;

    const editTitle = toArray(tooltip)[0] || textLocale?.edit;
    const localeEdit = typeof textLocale?.edit === 'string' ? textLocale.edit : '';
    const ariaLabel = typeof editTitle === 'string' ? editTitle : localeEdit;
    const editMeasureStyle = getMeasureActionStyle(editActionSize);

    return (
      <ActionResizeObserver
        key="edit"
        disabled={!mergedEnableEllipsis}
        onResize={onEditActionResize}
      >
        {(measure, actionRef) => (
          <Tooltip title={tooltip === false ? '' : editTitle}>
            <button
              type="button"
              ref={measure ? editIconRef : composeRef(editIconRef, actionRef)}
              className={clsx(`${prefixCls}-edit`, mergedClassNames.action)}
              style={{
                ...mergedStyles.action,
                ...(measure && editMeasureStyle ? editMeasureStyle : {}),
              }}
              onClick={onEditClick}
              aria-label={ariaLabel}
              tabIndex={tabIndex}
            >
              {icon || <EditOutlined />}
            </button>
          </Tooltip>
        )}
      </ActionResizeObserver>
    );
  };

  // Copy
  const renderCopy = () => {
    if (!enableCopy) {
      return null;
    }

    const copyMeasureStyle = getMeasureActionStyle(copyActionSize);

    return (
      <ActionResizeObserver
        key="copy"
        disabled={!mergedEnableEllipsis}
        onResize={onCopyActionResize}
      >
        {(measure, actionRef) => (
          <CopyBtn
            {...copyConfig}
            ref={measure ? undefined : actionRef}
            prefixCls={prefixCls}
            copied={copied}
            locale={textLocale}
            onCopy={onCopyClick}
            loading={copyLoading}
            iconOnly={!isReactRenderable(children)}
            className={mergedClassNames.action}
            style={{
              ...mergedStyles.action,
              ...(measure && copyMeasureStyle ? copyMeasureStyle : {}),
            }}
          />
        )}
      </ActionResizeObserver>
    );
  };

  const renderOperations = (canEllipsis: boolean) => {
    const expandNode = canEllipsis && renderExpand();
    const editNode = renderEdit();
    const copyNode = renderCopy();

    if (!expandNode && !editNode && !copyNode) {
      return null;
    }

    return (
      <span
        key="operations"
        className={clsx(`${prefixCls}-actions`, mergedClassNames.actions, {
          [`${prefixCls}-actions-start`]: placement === 'start',
        })}
        style={mergedStyles.actions}
        onMouseEnter={() => setIsHoveringOperations(true, true)}
        onMouseLeave={() =>
          setIsHoveringOperations(false, {
            // Delay 500ms for better user experience
            ms: 500,
          })
        }
      >
        {expandNode}
        {editNode}
        {copyNode}
      </span>
    );
  };

  const renderEllipsis = (canEllipsis: boolean) => [
    canEllipsis && !expanded && (
      <span aria-hidden key="ellipsis">
        {ELLIPSIS_STR}
      </span>
    ),
    ellipsisConfig.suffix,
  ];

  return (
    <ResizeObserver onResize={onResize} disabled={!mergedEnableEllipsis}>
      {(resizeRef: React.RefObject<HTMLElement>) => (
        <EllipsisTooltip
          tooltipProps={tooltipProps}
          enableEllipsis={mergedEnableEllipsis}
          isEllipsis={isMergedEllipsis}
          disabled={isHoveringOperations}
        >
          <InternalTypography
            onMouseEnter={(e) => {
              isHoveringTypographyRef.current = true;
              measureNativeEllipsis();
              onMouseEnter?.(e);
            }}
            onMouseLeave={(e) => {
              isHoveringTypographyRef.current = false;
              onMouseLeave?.(e);
            }}
            className={clsx(
              {
                [`${prefixCls}-${type}`]: type,
                [`${prefixCls}-disabled`]: disabled,
                [`${prefixCls}-shimmer`]: enableShimmer && !disabled,
                [`${prefixCls}-ellipsis`]: enableEllipsis,
                [`${prefixCls}-ellipsis-single-line`]: cssTextOverflow,
                [`${prefixCls}-ellipsis-multiple-line`]: cssLineClamp,
                [`${prefixCls}-link`]: component === 'a',
              },
              className,
            )}
            classNames={mergedClassNames}
            styles={mergedStyles}
            prefixCls={prefixCls}
            style={{
              [varName('shimmer-motion-time')]: enableShimmer ? shimmerMotionTime : undefined,
              [varName('shimmer-wait-time')]: enableShimmer ? shimmerWaitTime : undefined,
              ...style,
              WebkitLineClamp: cssLineClamp ? rows : undefined,
            }}
            component={component}
            ref={composeRef(resizeRef, typographyRef, ref)}
            direction={direction}
            onClick={(e) => {
              // Skip if the click event is already marked as handled by the edit icon
              if (triggerType.includes('text') && editClickEventRef.current !== e) {
                onEditClick(e);
              }
              onClick?.(e);
            }}
            aria-label={topAriaLabel?.toString()}
            title={title}
            aria-busy={enableShimmer ? !disabled : undefined}
            aria-disabled={enableShimmer && disabled ? true : undefined}
            {...textProps}
          >
            <Ellipsis
              enableMeasure={mergedEnableEllipsis && !cssEllipsis}
              text={children}
              rows={rows}
              width={ellipsisWidth}
              onEllipsis={onJsEllipsis}
              expanded={expanded}
              actionMeasureDeps={[hasEditIcon, enableCopy, editActionSize, copyActionSize]}
              measureDeps={[placement]}
              miscDeps={[
                copied,
                expanded,
                copyLoading,
                editable,
                copyable,
                placement,
                textLocale,
                ...DECORATION_PROPS.map((key) => props[key as keyof BlockProps]),
              ]}
            >
              {(node, canEllipsis) =>
                wrapperDecorations(
                  props,
                  <>
                    {placement === 'start' ? renderOperations(canEllipsis) : null}
                    {node.length > 0 && canEllipsis && !expanded && topAriaLabel ? (
                      <span key="show-content" aria-hidden>
                        {node}
                      </span>
                    ) : (
                      node
                    )}
                    {renderEllipsis(canEllipsis)}
                    {placement === 'start' ? null : renderOperations(canEllipsis)}
                  </>,
                )
              }
            </Ellipsis>
          </InternalTypography>
        </EllipsisTooltip>
      )}
    </ResizeObserver>
  );
});

export default Base;
