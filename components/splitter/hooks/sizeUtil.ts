type SizeUnit = number | undefined;

function fitPtgSizes(sizes: number[], minSizes: SizeUnit[], maxSizes: SizeUnit[]): number[] {
  // Collapsed panels should stay at 0 even when they have a min size.
  const mergedMinSizes = sizes.map((size, index) => (size === 0 ? 0 : (minSizes[index] ?? 0)));
  const mergedMaxSizes = sizes.map((size, index) => (size === 0 ? 0 : (maxSizes[index] ?? 1)));

  const invalidLimits = mergedMinSizes.some((min, index) => min > mergedMaxSizes[index]);
  const totalMin = mergedMinSizes.reduce((sum, size) => sum + size, 0);
  const totalMax = mergedMaxSizes.reduce((sum, size) => sum + size, 0);

  // Allow for rounding when summing normalized size limits.
  const epsilon = Number.EPSILON * sizes.length;

  // Keep the normalized proportions when the limits cannot fit the container.
  if (invalidLimits || totalMin > 1 + epsilon || totalMax < 1 - epsilon) {
    return sizes;
  }

  const result = sizes.map((size, index) =>
    Math.min(mergedMaxSizes[index], Math.max(mergedMinSizes[index], size)),
  );
  const total = result.reduce((sum, size) => sum + size, 0);

  if (Math.abs(total - 1) <= epsilon) {
    return result;
  }

  const grow = total < 1;
  const spaces = result.map((size, index) =>
    grow ? mergedMaxSizes[index] - size : size - mergedMinSizes[index],
  );
  const totalSpace = spaces.reduce((sum, space) => sum + space, 0);
  const rest = 1 - total;

  // Redistribution can cross a limit by a rounding error.
  return result.map((size, index) =>
    Math.min(
      mergedMaxSizes[index],
      Math.max(mergedMinSizes[index], size + rest * (spaces[index] / totalSpace)),
    ),
  );
}

export function autoPtgSizes(
  ptgSizes: SizeUnit[],
  minPtgSizes: SizeUnit[],
  maxPtgSizes: SizeUnit[],
  fitPercentSizes = false,
): number[] {
  // Static current data
  let currentTotalPtg = 0;
  const undefinedIndexes: number[] = [];
  ptgSizes.forEach((size, index) => {
    if (size === undefined) {
      undefinedIndexes.push(index);
    } else {
      currentTotalPtg += size;
    }
  });

  const restPtg = 1 - currentTotalPtg;
  const undefinedCount = undefinedIndexes.length;

  if (ptgSizes.length && !undefinedCount) {
    // Keep the pixel sizes from a drag or collapse when they fill the container,
    // even if conversion to percentages introduces rounding errors.
    // Explicit percentage sizes still need to be fitted to pixel limits.
    if (!fitPercentSizes && Math.abs(restPtg) <= Number.EPSILON * ptgSizes.length) {
      return [...ptgSizes] as number[];
    }

    // Handle the case when all sizes are 0
    if (currentTotalPtg === 0) {
      const avg = 1 / ptgSizes.length;
      return ptgSizes.map(() => avg);
    }
    const scale = 1 / currentTotalPtg;
    // We know `size` is a number here because undefinedIndexes is empty.
    const scaledSizes = ptgSizes.map((size) => (size as number) * scale);
    return fitPtgSizes(scaledSizes, minPtgSizes, maxPtgSizes);
  }

  // Fill if exceed
  if (restPtg < 0) {
    const scale = 1 / currentTotalPtg;
    return ptgSizes.map((size) => (size === undefined ? 0 : size * scale));
  }

  // Check if limit exists
  let sumMin = 0;
  let sumMax = 0;
  let limitMin = 0;
  let limitMax = 1;
  for (const index of undefinedIndexes) {
    const min = minPtgSizes[index] || 0;
    const max = maxPtgSizes[index] || 1;
    sumMin += min;
    sumMax += max;
    limitMin = Math.max(limitMin, min);
    limitMax = Math.min(limitMax, max);
  }

  // Impossible case, just average fill
  if (sumMin > 1 && sumMax < 1) {
    const avg = 1 / undefinedCount;
    return ptgSizes.map((size) => (size === undefined ? avg : size));
  }

  // Quickly fill if can
  const restAvg = restPtg / undefinedCount;
  if (limitMin <= restAvg && restAvg <= limitMax) {
    return ptgSizes.map((size) => (size === undefined ? restAvg : size));
  }

  // Greedy algorithm
  const result = [...ptgSizes] as number[];
  let remain = restPtg - sumMin;

  for (let i = 0; i < undefinedCount; i += 1) {
    const index = undefinedIndexes[i];
    const min = minPtgSizes[index] || 0;
    const max = maxPtgSizes[index] || 1;

    result[index] = min;

    const canAdd = max - min;
    const add = Math.min(canAdd, remain);
    result[index] += add;
    remain -= add;
  }

  return result;
}
