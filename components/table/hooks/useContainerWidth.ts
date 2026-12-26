import type { TableProps } from '@rc-component/table';

export default function useContainerWidth(prefixCls: string) {
  const getContainerWidth: TableProps['getContainerWidth'] = (ele, width) => {
    const container = ele.querySelector(`.${prefixCls}-container`);
    let returnWidth = width;

    if (container) {
      const style = getComputedStyle(container);
      const borderLeft = Number.parseFloat(style.borderLeftWidth);
      const borderRight = Number.parseFloat(style.borderRightWidth);
      returnWidth = width - borderLeft - borderRight;
    }

    return returnWidth;
  };

  return getContainerWidth;
}
