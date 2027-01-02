import * as React from 'react';
import type { BasePickerPanelProps as RcBasePickerPanelProps } from '@rc-component/picker';
import { PickerPanel as RCPickerPanel } from '@rc-component/picker';
import type { GenerateConfig } from '@rc-component/picker/generate';
import type { CellRenderInfo } from '@rc-component/picker/interface';
import { merge, useControlledState } from '@rc-component/util';
import { clsx } from 'clsx';

import { useMergeSemantic, useSemanticRootStyle } from '../_util/hooks/useMergeSemantic';
import type { GenerateSemantic } from '../_util/hooks/useMergeSemantic/semanticType';
import { isFunction } from '../_util/is';
import type { AnyObject } from '../_util/type';
import { devUseWarning } from '../_util/warning';
import { useComponentConfig } from '../config-provider/context';
import { useLocale } from '../locale';
import CalendarHeader from './Header';
import enUS from './locale/en_US';
import useStyle from './style';

export type CalendarMode = 'year' | 'month';

export type HeaderRender<DateType> = (config: {
  value: DateType;
  type: CalendarMode;
  onChange: (date: DateType) => void;
  onTypeChange: (type: CalendarMode) => void;
}) => React.ReactNode;

export interface SelectInfo {
  source: 'year' | 'month' | 'date' | 'customize';
}

export type CalendarSemanticType = {
  classNames?: {
    root?: string;
    header?: string;
    body?: string;
    content?: string;
    item?: string;
    itemContent?: string;
  };
  styles?: {
    root?: React.CSSProperties;
    header?: React.CSSProperties;
    body?: React.CSSProperties;
    content?: React.CSSProperties;
    item?: React.CSSProperties;
    itemContent?: React.CSSProperties;
  };
};

export type CalendarSemanticAllType<T = any> = GenerateSemantic<
  CalendarSemanticType,
  CalendarProps<T>
>;

export interface CalendarProps<DateType> {
  prefixCls?: string;
  className?: string;
  rootClassName?: string;
  style?: React.CSSProperties;
  classNames?: CalendarSemanticAllType<DateType>['classNamesAndFn'];
  styles?: CalendarSemanticAllType<DateType>['stylesAndFn'];
  locale?: typeof enUS;
  validRange?: [DateType, DateType];
  disabledDate?: (date: DateType) => boolean;
  /** @deprecated Please use fullCellRender instead. */
  dateFullCellRender?: (date: DateType) => React.ReactNode;
  /** @deprecated Please use cellRender instead. */
  dateCellRender?: (date: DateType) => React.ReactNode;
  /** @deprecated Please use fullCellRender instead. */
  monthFullCellRender?: (date: DateType) => React.ReactNode;
  /** @deprecated Please use cellRender instead. */
  monthCellRender?: (date: DateType) => React.ReactNode;
  cellRender?: (date: DateType, info: CellRenderInfo<DateType>) => React.ReactNode;
  fullCellRender?: (date: DateType, info: CellRenderInfo<DateType>) => React.ReactNode;
  headerRender?: HeaderRender<DateType>;
  value?: DateType;
  defaultValue?: DateType;
  mode?: CalendarMode;
  fullscreen?: boolean;
  showWeek?: boolean;
  onChange?: (date: DateType) => void;
  onPanelChange?: (date: DateType, mode: CalendarMode) => void;
  onSelect?: (date: DateType, selectInfo: SelectInfo) => void;
}

export interface CalendarRef {
  nativeElement: HTMLDivElement;
}

const isSameYear = <T extends AnyObject>(date1: T, date2: T, config: GenerateConfig<T>) => {
  const { getYear } = config;
  return date1 && date2 && getYear(date1) === getYear(date2);
};

const isSameMonth = <T extends AnyObject>(date1: T, date2: T, config: GenerateConfig<T>) => {
  const { getMonth } = config;
  return isSameYear(date1, date2, config) && getMonth(date1) === getMonth(date2);
};

const isSameDate = <T extends AnyObject>(date1: T, date2: T, config: GenerateConfig<T>) => {
  const { getDate } = config;
  return isSameMonth(date1, date2, config) && getDate(date1) === getDate(date2);
};

// Move `date` to the closest day of `validRange`, keeping its time and locale
const clampDate = <T extends AnyObject>(
  date: T,
  config: GenerateConfig<T>,
  validRange?: [T, T],
): T => {
  if (validRange) {
    const [startDate, endDate] = validRange;
    const isBefore = config.isAfter(startDate, date);
    if (isBefore || config.isAfter(date, endDate)) {
      const target = isBefore ? startDate : endDate;
      const yearDate = config.setYear(date, config.getYear(target));
      const monthDate = config.setMonth(yearDate, config.getMonth(target));
      return config.setDate(monthDate, config.getDate(target));
    }
  }
  return date;
};

const generateCalendar = <DateType extends AnyObject>(generateConfig: GenerateConfig<DateType>) => {
  const InternalCalendar = (
    props: Readonly<CalendarProps<DateType>>,
    ref: React.ForwardedRef<CalendarRef>,
  ) => {
    const {
      prefixCls: customizePrefixCls,
      className,
      rootClassName,
      style,
      dateFullCellRender,
      dateCellRender,
      monthFullCellRender,
      monthCellRender,
      cellRender,
      fullCellRender,
      headerRender,
      value,
      defaultValue,
      disabledDate,
      mode,
      validRange,
      fullscreen = true,
      showWeek,
      onChange,
      onPanelChange,
      onSelect,
      styles,
      classNames,
    } = props;
    const {
      getPrefixCls,
      direction,
      className: contextClassName,
      style: contextStyle,
      classNames: contextClassNames,
      styles: contextStyles,
    } = useComponentConfig('calendar');

    // =========== Merged Props for Semantic ===========
    const mergedProps: CalendarProps<DateType> = {
      ...props,
      mode,
      fullscreen,
      showWeek,
    };

    const contextStyleRoot = useSemanticRootStyle(contextStyle);
    const styleRoot = useSemanticRootStyle(style);

    const [mergedClassNames, mergedStyles] = useMergeSemantic<
      CalendarSemanticAllType<DateType>['classNames'],
      CalendarSemanticAllType<DateType>['styles'],
      CalendarProps<DateType>
    >([contextClassNames, classNames], [contextStyles, contextStyleRoot, styles, styleRoot], {
      props: mergedProps,
    });

    const [rootCls, headerCls, panelClassNames, rootStyle, headerStyle, panelStyles] =
      React.useMemo(() => {
        const {
          root: nextRootClassName,
          header: nextHeaderClassName,
          ...nextPanelClassNames
        } = mergedClassNames;
        const { root: nextRootStyle, header: nextHeaderStyle, ...nextPanelStyles } = mergedStyles;
        return [
          nextRootClassName,
          nextHeaderClassName,
          nextPanelClassNames,
          nextRootStyle,
          nextHeaderStyle,
          nextPanelStyles,
        ] as const;
      }, [mergedClassNames, mergedStyles]);

    const mergedItemContentClassName = mergedClassNames.itemContent;
    const mergedItemContentStyle = mergedStyles.itemContent;

    const prefixCls = getPrefixCls('picker', customizePrefixCls);
    const calendarPrefixCls = `${prefixCls}-calendar`;

    const [hashId, cssVarCls] = useStyle(prefixCls, calendarPrefixCls);

    const today = generateConfig.getNow();

    // ====================== Warning =======================
    if (process.env.NODE_ENV !== 'production') {
      const warning = devUseWarning('Calendar');
      [
        ['dateFullCellRender', 'fullCellRender'],
        ['dateCellRender', 'cellRender'],
        ['monthFullCellRender', 'fullCellRender'],
        ['monthCellRender', 'cellRender'],
      ].forEach(([deprecatedName, newName]) => {
        warning.deprecated(!(deprecatedName in props), deprecatedName, newName);
      });
    }

    // ====================== State =======================

    // Value
    const [mergedValue, setMergedValue] = useControlledState(
      () => defaultValue || generateConfig.getNow(),
      value,
    );

    // Mode
    const [mergedMode, setMergedMode] = useControlledState<CalendarMode>('month', mode);
    const panelMode = React.useMemo<'month' | 'date'>(
      () => (mergedMode === 'year' ? 'month' : 'date'),
      [mergedMode],
    );

    // Disabled Date
    const mergedDisabledDate = React.useCallback(
      (date: DateType) => {
        const notInRange = validRange
          ? (generateConfig.isAfter(validRange[0], date) &&
              !isSameDate(date, validRange[0], generateConfig)) ||
            (generateConfig.isAfter(date, validRange[1]) &&
              !isSameDate(date, validRange[1], generateConfig))
          : false;
        return notInRange || !!disabledDate?.(date);
      },
      [disabledDate, validRange],
    );

    // ====================== Events ======================
    const triggerPanelChange = (date: DateType, newMode: CalendarMode) => {
      onPanelChange?.(date, newMode);
    };

    const triggerChange = (date: DateType) => {
      setMergedValue(date);

      if (!isSameDate(date, mergedValue, generateConfig)) {
        // Trigger when month panel switch month
        if (
          (panelMode === 'date' && !isSameMonth(date, mergedValue, generateConfig)) ||
          (panelMode === 'month' && !isSameYear(date, mergedValue, generateConfig))
        ) {
          triggerPanelChange(date, mergedMode);
        }

        onChange?.(date);
      }
    };

    const triggerModeChange = (newMode: CalendarMode) => {
      setMergedMode(newMode);
      triggerPanelChange(mergedValue, newMode);
    };

    const onInternalSelect = (date: DateType, source: SelectInfo['source']) => {
      triggerChange(date);
      onSelect?.(date, { source });
    };

    // Picking a year or month keeps the day of the current value, which may be out of `validRange`
    const onRangeSelect = (date: DateType, source: SelectInfo['source']) => {
      onInternalSelect(clampDate(date, generateConfig, validRange), source);
    };

    // ====================== Render ======================
    const dateRender = React.useCallback(
      (date: DateType, info: CellRenderInfo<DateType>): React.ReactNode => {
        if (isFunction(fullCellRender)) {
          return fullCellRender(date, info);
        }
        if (isFunction(dateFullCellRender)) {
          return dateFullCellRender(date);
        }
        return (
          <div
            className={clsx(`${prefixCls}-cell-inner`, `${calendarPrefixCls}-date`, {
              [`${calendarPrefixCls}-date-today`]: isSameDate(today, date, generateConfig),
            })}
          >
            <div className={`${calendarPrefixCls}-date-value`}>
              {String(generateConfig.getDate(date)).padStart(2, '0')}
            </div>
            <div
              className={clsx(`${calendarPrefixCls}-date-content`, mergedItemContentClassName)}
              style={mergedItemContentStyle}
            >
              {isFunction(cellRender) ? cellRender(date, info) : dateCellRender?.(date)}
            </div>
          </div>
        );
      },
      [
        today,
        prefixCls,
        calendarPrefixCls,
        fullCellRender,
        dateFullCellRender,
        cellRender,
        dateCellRender,
        mergedItemContentClassName,
        mergedItemContentStyle,
      ],
    );

    const monthRender = React.useCallback(
      (date: DateType, info: CellRenderInfo<DateType>): React.ReactNode => {
        if (fullCellRender) {
          return fullCellRender(date, info);
        }
        if (monthFullCellRender) {
          return monthFullCellRender(date);
        }

        const months =
          info.locale!.shortMonths || generateConfig.locale.getShortMonths!(info.locale!.locale);

        return (
          <div
            className={clsx(`${prefixCls}-cell-inner`, `${calendarPrefixCls}-date`, {
              [`${calendarPrefixCls}-date-today`]: isSameMonth(today, date, generateConfig),
            })}
          >
            <div className={`${calendarPrefixCls}-date-value`}>
              {months[generateConfig.getMonth(date)]}
            </div>
            <div
              className={clsx(`${calendarPrefixCls}-date-content`, mergedItemContentClassName)}
              style={mergedItemContentStyle}
            >
              {isFunction(cellRender) ? cellRender(date, info) : monthCellRender?.(date)}
            </div>
          </div>
        );
      },
      [
        today,
        prefixCls,
        calendarPrefixCls,
        fullCellRender,
        monthFullCellRender,
        cellRender,
        monthCellRender,
        mergedItemContentClassName,
        mergedItemContentStyle,
      ],
    );

    const [contextLocale] = useLocale('Calendar', enUS);

    const locale = merge(contextLocale, props.locale || {});

    const mergedCellRender: RcBasePickerPanelProps['cellRender'] = (current, info) => {
      if (info.type === 'date') {
        return dateRender(current, info);
      }

      if (info.type === 'month') {
        return monthRender(current, {
          ...info,
          locale: locale?.lang,
        });
      }
    };

    const nativeElementRef = React.useRef<HTMLDivElement>(null);

    React.useImperativeHandle(ref, () => ({
      nativeElement: nativeElementRef.current!,
    }));

    return (
      <div
        ref={nativeElementRef}
        className={clsx(
          calendarPrefixCls,
          {
            [`${calendarPrefixCls}-full`]: fullscreen,
            [`${calendarPrefixCls}-mini`]: !fullscreen,
            [`${calendarPrefixCls}-rtl`]: direction === 'rtl',
          },
          contextClassName,
          className,
          rootClassName,
          rootCls,
          hashId,
          cssVarCls,
        )}
        style={rootStyle}
      >
        {headerRender ? (
          headerRender({
            value: mergedValue,
            type: mergedMode,
            onChange: (nextDate) => {
              onInternalSelect(nextDate, 'customize');
            },
            onTypeChange: triggerModeChange,
          })
        ) : (
          <CalendarHeader
            className={headerCls}
            style={headerStyle}
            prefixCls={calendarPrefixCls}
            value={mergedValue}
            generateConfig={generateConfig}
            mode={mergedMode}
            fullscreen={fullscreen}
            locale={locale?.lang}
            validRange={validRange}
            onChange={onRangeSelect}
            onModeChange={triggerModeChange}
          />
        )}
        <RCPickerPanel
          classNames={panelClassNames}
          styles={panelStyles}
          value={mergedValue}
          prefixCls={prefixCls}
          locale={locale?.lang}
          generateConfig={generateConfig}
          cellRender={mergedCellRender}
          onSelect={(nextDate) => {
            onRangeSelect(nextDate, panelMode);
          }}
          mode={panelMode}
          picker={panelMode}
          disabledDate={mergedDisabledDate}
          hideHeader
          showWeek={showWeek}
        />
      </div>
    );
  };

  const Calendar = React.forwardRef(InternalCalendar) as React.ForwardRefExoticComponent<
    Readonly<CalendarProps<DateType>> & React.RefAttributes<CalendarRef>
  >;

  if (process.env.NODE_ENV !== 'production') {
    Calendar.displayName = 'Calendar';
  }

  return Calendar;
};

export default generateCalendar;
