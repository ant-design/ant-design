import type { FC } from 'react';
import React from 'react';
import { clsx } from 'clsx';

import { useLocale } from '../../locale';
import type { AggregationColor } from '../color';
import { generateColor } from '../util';

interface ColorClearProps {
  prefixCls: string;
  value?: AggregationColor;
  onChange?: (value: AggregationColor) => void;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
}

const ColorClear: FC<ColorClearProps> = ({
  prefixCls,
  value,
  onChange,
  className,
  style,
  disabled,
}) => {
  const [locale] = useLocale('ColorPicker');
  const clearClassName = clsx(`${prefixCls}-clear`, className, {
    [`${prefixCls}-clear-disabled`]: disabled,
  });

  if (!onChange || !value) {
    return <div className={clearClassName} style={style} />;
  }

  const onClick = () => {
    if (disabled || value.cleared) {
      return;
    }

    const hsba = value.toHsb();
    hsba.a = 0;
    const genColor = generateColor(hsba);
    genColor.cleared = true;

    onChange(genColor);
  };

  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) {
        onClick();
      }
    }
  };

  return (
    <div
      role="button"
      aria-label={locale.clear ?? 'Clear color'}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      className={clearClassName}
      style={style}
      onClick={onClick}
      onKeyDown={onKeyDown}
    />
  );
};

export default ColorClear;
