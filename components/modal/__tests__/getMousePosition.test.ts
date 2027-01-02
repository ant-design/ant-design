import type getMousePosition from '../getMousePosition';

describe('Modal click position', () => {
  it('shares one capture listener and the latest click position across independent bundles', () => {
    const root = document.documentElement;
    const added = jest.spyOn(root, 'addEventListener');
    const now = jest
      .spyOn(root.ownerDocument.defaultView!.performance, 'now')
      .mockReturnValue(1000);
    const wallClock = jest.spyOn(Date, 'now').mockReturnValue(1000);
    const getters: (typeof getMousePosition)[] = [];

    try {
      for (let index = 0; index < 3; index += 1) {
        jest.isolateModules(() => {
          jest.requireActual('../Modal');
          getters.push(
            jest.requireActual<typeof import('../getMousePosition')>('../getMousePosition').default,
          );
        });
      }

      const clickListeners = added.mock.calls.filter(
        ([type, , capture]) => type === 'click' && capture === true,
      );
      expect(clickListeners).toHaveLength(1);

      getters.forEach((getPosition) => {
        expect(getPosition()).toBeNull();
      });

      root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 20, clientY: 40 }));
      getters.forEach((getPosition) => {
        expect(getPosition()).toEqual({ x: 20, y: 40 });
      });

      now.mockReturnValue(1050);
      wallClock.mockReturnValue(1050);
      root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 60, clientY: 80 }));
      now.mockReturnValue(1149);
      wallClock.mockReturnValue(1149);
      getters.forEach((getPosition) => {
        expect(getPosition()).toEqual({ x: 60, y: 80 });
      });

      now.mockReturnValue(1150);
      wallClock.mockReturnValue(1150);
      getters.forEach((getPosition) => {
        expect(getPosition()).toBeNull();
      });
      // Rolling back the wall clock must not revive an expired click.
      now.mockReturnValue(1200);
      wallClock.mockReturnValue(1050);
      getters.forEach((getPosition) => {
        expect(getPosition()).toBeNull();
      });
    } finally {
      added.mock.calls.forEach(([type, listener, capture]) => {
        if (type === 'click' && capture === true) {
          root.removeEventListener(type, listener, capture);
        }
      });
      Reflect.deleteProperty(root, Symbol.for('antd.modal.click-position.v1'));
      added.mockRestore();
      wallClock.mockRestore();
      now.mockRestore();
    }
  });

  it('is safe to load without a document element', () => {
    jest.isolateModules(() => {
      jest.doMock('../../_util/styleChecker', () => ({
        canUseDocElement: () => false,
      }));

      try {
        const getPosition: typeof getMousePosition =
          jest.requireActual<typeof import('../getMousePosition')>('../getMousePosition').default;
        expect(getPosition()).toBeNull();
      } finally {
        jest.dontMock('../../_util/styleChecker');
      }
    });
  });
});
