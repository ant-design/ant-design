import * as React from 'react';

const AUTO_INTERVAL = 200;
const STEP_BUCKETS: [limit: number, stepPtg: number][] = [
  [30, 0.05],
  [70, 0.03],
  [96, 0.01],
];

export default function usePercent(
  spinning: boolean,
  percent?: number | 'auto',
): number | undefined {
  const [mockPercent, setMockPercent] = React.useState(0);
  const isAuto = percent === 'auto';

  React.useEffect(() => {
    if (!isAuto || !spinning) {
      return;
    }

    let current = 0;
    setMockPercent(current);

    const timer = setInterval(() => {
      const bucket = STEP_BUCKETS.find(([limit]) => current <= limit);
      if (!bucket) {
        clearInterval(timer);
        return;
      }
      current += (100 - current) * bucket[1];
      setMockPercent(current);
    }, AUTO_INTERVAL);

    return () => clearInterval(timer);
  }, [isAuto, spinning]);

  return isAuto ? mockPercent : percent;
}
