import { formatCounter, formatTimeStr } from '../utils';

describe('Statistic timer formatting', () => {
  it('carries omitted units and preserves multiple literals containing tokens', () => {
    const duration = ((25 * 60 + 2) * 60 + 3) * 1000 + 4;
    expect(formatTimeStr(duration, 'HH:mm:ss.SSS')).toBe('25:02:03.004');
    expect(formatTimeStr(duration, 'D [Days] H [Hours] mm [minutes] s.SSS')).toBe(
      '1 Days 1 Hours 02 minutes 3.004',
    );
    expect(formatTimeStr(duration, 'm [or] mmmm:ss')).toBe('1502 or 1502:03');
    expect(formatTimeStr(4003, 's [or] ss [S] SSS')).toBe('4 or 04 S 003');
  });

  it('clamps each direction at the target without changing the other direction', () => {
    const now = 1700000000000;
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    try {
      const config = { format: 'mm:ss.SSS' };
      expect(formatCounter(now + 61004, config, true)).toBe('01:01.004');
      expect(formatCounter(now + 61004, config, false)).toBe('00:00.000');
      expect(formatCounter(now - 61004, config, true)).toBe('00:00.000');
      expect(formatCounter(now - 61004, config, false)).toBe('01:01.004');
    } finally {
      clock.mockRestore();
    }
  });
});
