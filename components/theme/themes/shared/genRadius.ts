import type { MapToken } from '../../interface';

type RadiusStep = readonly [min: number, value: number];

const RADIUS_SM_STEPS: readonly RadiusStep[] = [
  [16, 8],
  [14, 7],
  [8, 6],
  [7, 5],
  [5, 4],
];

const RADIUS_XS_STEPS: readonly RadiusStep[] = [
  [6, 2],
  [2, 1],
];

const RADIUS_OUTER_STEPS: readonly RadiusStep[] = [
  [8, 6],
  [4, 4],
];

const matchRadiusStep = (radiusBase: number, steps: readonly RadiusStep[]): number => {
  for (const [min, value] of steps) {
    if (radiusBase >= min) {
      return value;
    }
  }
  return radiusBase;
};

const getRadiusLG = (radiusBase: number): number => {
  if (radiusBase >= 16) {
    return 16;
  }
  if (radiusBase >= 6) {
    return radiusBase + 2;
  }
  if (radiusBase >= 5) {
    return radiusBase + 1;
  }
  return radiusBase;
};

const genRadius = (
  radiusBase: number,
): Pick<
  MapToken,
  'borderRadiusXS' | 'borderRadiusSM' | 'borderRadiusLG' | 'borderRadius' | 'borderRadiusOuter'
> => ({
  borderRadius: radiusBase,
  borderRadiusXS: matchRadiusStep(radiusBase, RADIUS_XS_STEPS),
  borderRadiusSM: matchRadiusStep(radiusBase, RADIUS_SM_STEPS),
  borderRadiusLG: getRadiusLG(radiusBase),
  borderRadiusOuter: matchRadiusStep(radiusBase, RADIUS_OUTER_STEPS),
});

export default genRadius;
