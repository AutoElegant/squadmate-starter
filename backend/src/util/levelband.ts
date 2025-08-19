export function computeLevelBand(levels: number[]): {low: number, high: number} {
  if (levels.length === 0) return { low: 1, high: 1 };
  const low = Math.min(...levels);
  const high = Math.max(...levels);
  return { low, high };
}

export function isCandidateAllowed(band: {low:number, high:number}, candidateLevel: number) {
  // Allow if candidate within [low, high] or would keep difference <= 1
  const low = Math.min(band.low, candidateLevel);
  const high = Math.max(band.high, candidateLevel);
  return (high - low) <= 1;
}
