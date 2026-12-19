// Some demos schedule work through MessageChannel. Open Node ports keep Jest workers alive.
const channels: MessageChannel[] = [];

globalThis.MessageChannel = class extends MessageChannel {
  constructor() {
    super();
    channels.push(this);
  }
};

afterAll(() => {
  for (const { port1, port2 } of channels) {
    // The fallback ports in tests/setup.ts don't need closing.
    port1.close?.();
    port2.close?.();
  }
  channels.length = 0;
});
