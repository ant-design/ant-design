import { canUseDocElement } from '../_util/styleChecker';
import type { MousePosition } from './interface';

const trackerKey = Symbol.for('antd.modal.click-position.v1');

interface ClickPositionTracker {
  clock: Performance;
  position: MousePosition;
  expiresAt: number;
}

type TrackerElement = HTMLElement & {
  [trackerKey]?: ClickPositionTracker;
};

const initTracker = (): ClickPositionTracker | null => {
  const root: TrackerElement | false = canUseDocElement();
  if (!root) {
    return null;
  }

  // Use the document's own monotonic clock, even across different bundle realms.
  const clock = root.ownerDocument.defaultView?.performance;
  if (!clock) {
    return null;
  }

  // Share a single capture listener across separately loaded antd bundles.
  // Keep it active before Modal mounts so static confirmation retains its click origin.
  if (!root[trackerKey]) {
    const tracker: ClickPositionTracker = { clock, position: null, expiresAt: 0 };
    root.addEventListener(
      'click',
      (event) => {
        tracker.position = { x: event.pageX, y: event.pageY };
        // Use the click origin only for a Modal opened within 100 ms.
        // https://github.com/ant-design/ant-design/issues/15795
        tracker.expiresAt = tracker.clock.now() + 100;
      },
      true,
    );
    root[trackerKey] = tracker;
  }

  return root[trackerKey];
};

const tracker = initTracker();

export default function getMousePosition(): MousePosition {
  return tracker && tracker.clock.now() < tracker.expiresAt ? tracker.position : null;
}
