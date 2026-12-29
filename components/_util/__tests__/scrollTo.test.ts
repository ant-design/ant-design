import { waitFakeTimer } from '../../../tests/utils';
import getScroll from '../getScroll';
import scrollTo from '../scrollTo';

describe('Test ScrollTo function', () => {
  const dateNowMock = jest.spyOn(Date, 'now');

  beforeAll(() => {
    jest.useFakeTimers();
  });

  beforeEach(() => {
    dateNowMock.mockReturnValueOnce(0).mockReturnValueOnce(1000);
  });

  afterEach(() => {
    jest.clearAllTimers();
    dateNowMock.mockClear();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('reads and writes the scrolling element of a quirks-mode document', () => {
    const doc = document.implementation.createHTMLDocument();
    Object.defineProperty(doc, 'scrollingElement', { value: doc.body });
    doc.body.scrollTop = 56;

    expect(getScroll(doc)).toBe(56);
    scrollTo(245, { getContainer: () => doc, duration: 0 });
    expect(doc.body.scrollTop).toBe(245);
    expect(doc.documentElement.scrollTop).toBe(0);
  });

  it('test scrollTo', async () => {
    const scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      window.scrollY = y;
      window.pageYOffset = y;
    });

    scrollTo(1000);
    await waitFakeTimer();

    expect(window.pageYOffset).toBe(1000);

    scrollToSpy.mockRestore();
  });

  it('test callback - option', async () => {
    const cbMock = jest.fn();
    scrollTo(1000, {
      callback: cbMock,
    });
    await waitFakeTimer();
    expect(cbMock).toHaveBeenCalledTimes(1);
  });

  it('test getContainer - option', async () => {
    const div = document.createElement('div');
    scrollTo(1000, {
      getContainer: () => div,
    });
    await waitFakeTimer();
    expect(div.scrollTop).toBe(1000);
  });

  it('test getContainer document - option', async () => {
    scrollTo(1000, {
      getContainer: () => document,
    });
    await waitFakeTimer();
    expect(document.documentElement.scrollTop).toBe(1000);
  });

  it('test duration - option', async () => {
    scrollTo(1000, {
      duration: 1100,
      getContainer: () => document,
    });
    await waitFakeTimer();
    expect(document.documentElement.scrollTop).toBe(1000);
  });

  it('test cancel scroll animation', async () => {
    const scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      window.scrollY = y;
      window.pageYOffset = y;
    });

    const cancel = scrollTo(1000);
    jest.advanceTimersByTime(50);
    cancel();
    await waitFakeTimer();
    expect(scrollToSpy).toHaveBeenCalled();
    scrollToSpy.mockRestore();
  });

  it('test cancel scroll animation with callback', async () => {
    const cbMock = jest.fn();

    const cancel = scrollTo(1000, {
      callback: cbMock,
    });
    jest.advanceTimersByTime(100);
    cancel();
    await waitFakeTimer();
    expect(cbMock).not.toHaveBeenCalled();
  });

  it('test multiple scrollTo calls with cancellation', async () => {
    const scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation((_, y) => {
      window.scrollY = y;
      window.pageYOffset = y;
    });

    const cancel1 = scrollTo(1000);
    jest.advanceTimersByTime(50);
    cancel1();
    const cancel2 = scrollTo(2000);
    await waitFakeTimer();
    expect(window.pageYOffset).toBe(2000);
    cancel2();
    scrollToSpy.mockRestore();
  });

  it('test cancel function returns undefined', () => {
    const cancel = scrollTo(1000);
    expect(() => cancel()).not.toThrow();
    expect(cancel()).toBeUndefined();
  });

  it('test immediate scroll with callback', () => {
    const callbackMock = jest.fn();
    const div = document.createElement<'div'>('div');
    const cancel = scrollTo(1000, {
      callback: callbackMock,
      duration: 0,
      getContainer: () => div,
    });
    expect(div.scrollTop).toBe(1000);
    expect(callbackMock).toHaveBeenCalledTimes(1);
    expect(cancel()).toBeUndefined();
  });

  it.each([450, 0])(
    'preserves the target window horizontal offset (duration %s)',
    async (duration) => {
      const iframe = document.createElement('iframe');
      document.body.appendChild(iframe);
      const target = iframe.contentWindow!;
      const hostOffset = window.pageXOffset;
      window.pageXOffset = 23;
      const targetOffset = target.pageXOffset;
      Object.defineProperty(target, 'pageXOffset', { value: 137 });
      const scrollToSpy = jest.spyOn(target, 'scrollTo').mockImplementation(() => {});

      try {
        scrollTo(1000, { getContainer: () => target, duration });
        await waitFakeTimer();
        expect(scrollToSpy).toHaveBeenCalledWith(137, 1000);
        expect(target.pageXOffset).toBe(137);
        expect(window.pageXOffset).toBe(23);
      } finally {
        scrollToSpy.mockRestore();
        Object.defineProperty(target, 'pageXOffset', { value: targetOffset });
        window.pageXOffset = hostOffset;
        iframe.remove();
      }
    },
  );
});
