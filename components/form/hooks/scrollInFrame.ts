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
    const maxTop = viewport ? Infinity : parent.scrollHeight - parent.clientHeight;
    const { direction, writingMode } = viewport ? rootStyle : parentStyle;
    const scrollsLeft =
      writingMode.endsWith('-rl') ||
      ((!writingMode || writingMode === 'horizontal-tb') && direction === 'rtl');
    const horizontalRange =
      viewport && !scrollsLeft ? Infinity : parent.scrollWidth - parent.clientWidth;
    const dy = scaleY
      ? getScrollDelta(targetTop, targetBottom, topEdge, bottomEdge, block) / scaleY
      : 0;
    const dx = scaleX
      ? getScrollDelta(targetLeft, targetRight, leftEdge, rightEdge, inline) / scaleX
      : 0;
    const top = Math.max(0, Math.min(maxTop, currentTop + dy));
    const left = scrollsLeft
      ? Math.min(0, Math.max(-horizontalRange, currentLeft + dx))
      : Math.max(0, Math.min(horizontalRange, currentLeft + dx));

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
