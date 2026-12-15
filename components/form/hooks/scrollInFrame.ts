import { isFunction } from '../../_util/is';
import type { ScrollOptions } from '../interface';

/** Calculate the movement needed to align a target interval with a scrollport. */
function getScrollDelta(
  start: number,
  end: number,
  scrollportStart: number,
  scrollportEnd: number,
  alignment: ScrollLogicalPosition,
) {
  const startDelta = start - scrollportStart;
  const endDelta = end - scrollportEnd;

  switch (alignment) {
    case 'start':
      return startDelta;
    case 'end':
      return endDelta;
    case 'center':
      return (startDelta + endDelta) / 2;
    default:
      // Leave the position alone if one box fully contains the other.
      if (startDelta * endDelta <= 0) {
        return 0;
      }
      return Math.abs(startDelta) < Math.abs(endDelta) ? startDelta : endDelta;
  }
}

/** In a reversed flow (e.g. RTL) the logical start is the physical end and vice versa. */
function toPhysical(alignment: ScrollLogicalPosition, reversed: boolean): ScrollLogicalPosition {
  if (!reversed) {
    return alignment;
  }
  if (alignment === 'start') {
    return 'end';
  }
  if (alignment === 'end') {
    return 'start';
  }
  return alignment;
}

/** Map a scroll container's writing mode to its physical axes. */
function getFlow({
  direction,
  writingMode,
}: Pick<CSSStyleDeclaration, 'direction' | 'writingMode'>) {
  const vertical = /^(?:vertical|sideways)/.test(writingMode);
  // Inline progression is reversed by `direction: rtl`, and again by `sideways-lr`.
  const inlineReversed = (direction === 'rtl') !== (writingMode === 'sideways-lr');
  const blockReversed = writingMode.endsWith('-rl');
  return {
    vertical,
    /** Whether the horizontal axis runs right to left (scrollLeft <= 0). */
    reversedX: vertical ? blockReversed : inlineReversed,
    /** Whether the vertical axis runs bottom to top (scrollTop <= 0). */
    reversedY: vertical && inlineReversed,
  };
}

/** Check for overflow on an axis that can be scrolled programmatically. */
function isScrollable(element: Element, style: CSSStyleDeclaration, skipHidden?: boolean) {
  const canScroll = (overflow: string) =>
    overflow !== 'visible' && overflow !== 'clip' && !(skipHidden && overflow === 'hidden');

  return (
    (element.scrollHeight > element.clientHeight && canScroll(style.overflowY || style.overflow)) ||
    (element.scrollWidth > element.clientWidth && canScroll(style.overflowX || style.overflow))
  );
}

/** Compute and apply scroll actions using the field's own document and viewport. */
export default function scrollInFrame(node: Element, view: Window, options: ScrollOptions) {
  const {
    behavior,
    block = 'center',
    inline = 'nearest',
    boundary,
    scrollMode,
    skipOverflowHiddenElements,
  } = options;
  const doc = node.ownerDocument;
  const root = doc.scrollingElement ?? doc.documentElement;
  const width = view.visualViewport?.width ?? view.innerWidth;
  const height = view.visualViewport?.height ?? view.innerHeight;
  const rect = node.getBoundingClientRect();
  const style = view.getComputedStyle(node);
  let targetTop = rect.top - (Number.parseFloat(style.scrollMarginTop) || 0);
  let targetBottom = rect.bottom + (Number.parseFloat(style.scrollMarginBottom) || 0);
  let targetLeft = rect.left - (Number.parseFloat(style.scrollMarginLeft) || 0);
  let targetRight = rect.right + (Number.parseFloat(style.scrollMarginRight) || 0);
  const actions: { el: Element; top: number; left: number }[] = [];
  const continuePast = isFunction(boundary) ? boundary : (element: Element) => element !== boundary;
  const rootStyle = view.getComputedStyle(doc.documentElement);
  // The viewport takes `direction` and `writing-mode` from <body> in HTML documents.
  const bodyStyle = doc.body ? view.getComputedStyle(doc.body) : undefined;
  const viewportFlow = {
    direction: bodyStyle?.direction || rootStyle.direction,
    writingMode: bodyStyle?.writingMode || rootStyle.writingMode,
  };
  const bodyScrollsViewport =
    ['', 'visible'].includes(rootStyle.overflowX || rootStyle.overflow) &&
    ['', 'visible'].includes(rootStyle.overflowY || rootStyle.overflow);

  let current = node;
  while (continuePast(current)) {
    // A scrollable boundary itself is included, as in scroll-into-view-if-needed.
    const parent: Element | null =
      current.assignedSlot ?? current.parentElement ?? (current.getRootNode() as ShadowRoot).host;
    if (!parent) {
      break;
    }
    current = parent;
    const viewport = parent === root;
    const parentStyle = view.getComputedStyle(parent);
    if (
      !viewport &&
      ((parent === doc.body && bodyScrollsViewport) ||
        !isScrollable(parent, parentStyle, skipOverflowHiddenElements))
    ) {
      continue;
    }

    const parentRect = parent.getBoundingClientRect();
    const scaleX =
      !viewport && 'offsetWidth' in parent && (parent as HTMLElement).offsetWidth
        ? parentRect.width / (parent as HTMLElement).offsetWidth
        : 1;
    const scaleY =
      !viewport && 'offsetHeight' in parent && (parent as HTMLElement).offsetHeight
        ? parentRect.height / (parent as HTMLElement).offsetHeight
        : 1;
    const topEdge = viewport ? 0 : parentRect.top + parent.clientTop * scaleY;
    const leftEdge = viewport ? 0 : parentRect.left + parent.clientLeft * scaleX;
    const bottomEdge = viewport ? height : topEdge + parent.clientHeight * scaleY;
    const rightEdge = viewport ? width : leftEdge + parent.clientWidth * scaleX;

    if (
      scrollMode === 'if-needed' &&
      targetTop >= topEdge &&
      targetBottom <= bottomEdge &&
      targetLeft >= leftEdge &&
      targetRight <= rightEdge
    ) {
      if (viewport) {
        break;
      }
      continue;
    }

    const currentTop = viewport ? view.scrollY : parent.scrollTop;
    const currentLeft = viewport ? view.scrollX : parent.scrollLeft;
    const { vertical, reversedX, reversedY } = getFlow(viewport ? viewportFlow : parentStyle);
    const verticalRange =
      viewport && !reversedY ? Infinity : parent.scrollHeight - parent.clientHeight;
    const horizontalRange =
      viewport && !reversedX ? Infinity : parent.scrollWidth - parent.clientWidth;
    // `block` and `inline` are logical; resolve them against this container's flow.
    const alignY = vertical ? toPhysical(inline, reversedY) : block;
    const alignX = vertical ? toPhysical(block, reversedX) : toPhysical(inline, reversedX);
    const dy = scaleY
      ? getScrollDelta(targetTop, targetBottom, topEdge, bottomEdge, alignY) / scaleY
      : 0;
    const dx = scaleX
      ? getScrollDelta(targetLeft, targetRight, leftEdge, rightEdge, alignX) / scaleX
      : 0;
    const clamp = (value: number, range: number, reversed: boolean) =>
      reversed ? Math.min(0, Math.max(-range, value)) : Math.max(0, Math.min(range, value));
    const top = clamp(currentTop + dy, verticalRange, reversedY);
    const left = clamp(currentLeft + dx, horizontalRange, reversedX);

    actions.push({ el: parent, top, left });
    if (viewport) {
      break;
    }
    const shiftY = (currentTop - top) * scaleY;
    const shiftX = (currentLeft - left) * scaleX;
    targetTop += shiftY;
    targetBottom += shiftY;
    targetLeft += shiftX;
    targetRight += shiftX;
  }

  if (isFunction(behavior)) {
    behavior(actions);
  } else {
    actions.forEach(({ el, top, left }) => {
      el.scroll({ top, left, behavior });
    });
  }
}
