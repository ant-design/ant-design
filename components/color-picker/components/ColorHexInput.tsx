import type { FC } from 'react';
import React, { useEffect, useState } from 'react';

import Input from '../../input/Input';
import type { AggregationColor } from '../color';
import { toHexFormat } from '../color';
import { generateColor } from '../util';

interface ColorHexInputProps {
  prefixCls: string;
  value?: AggregationColor;
  onChange?: (value: AggregationColor) => void;
}

const hexReg = /(^#[\da-f]{6}$)|(^#[\da-f]{8}$)/i;
const colorFunctionReg = /^\s*(rgb|hs[lvb])/i;
const isHexString = (hex?: string) => hexReg.test(`#${hex}`);

const ColorHexInput: FC<ColorHexInputProps> = ({ prefixCls, value, onChange }) => {
  const colorHexInputPrefixCls = `${prefixCls}-hex-input`;
  const [hexValue, setHexValue] = useState(() =>
    value ? toHexFormat(value.toHexString()) : undefined,
  );

  // Update step value
  useEffect(() => {
    if (value) {
      setHexValue(toHexFormat(value.toHexString()));
    }
  }, [value]);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const originValue = e.target.value;
    setHexValue(toHexFormat(originValue));
    const hex = toHexFormat(originValue, true);
    if (isHexString(hex)) {
      let color = generateColor(originValue);
      // Text that can not be parsed, e.g. `1677ffg`, becomes black. Use its hex characters instead.
      // Not for `rgba(0, 0, 0, 1)`, which is black.
      if (color.toHexString() === '#000000' && !colorFunctionReg.test(originValue)) {
        color = generateColor(hex);
      }
      onChange?.(color);
    }
  };

  return (
    <Input
      className={colorHexInputPrefixCls}
      value={hexValue}
      prefix="#"
      onChange={handleHexChange}
      size="small"
    />
  );
};

export default ColorHexInput;
