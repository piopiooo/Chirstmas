/**
 * Deterministic snow valley heightfield shared across terrain, perimeter pines,
 * footpaths, and scattered Christmas village cottages so every mesh sits flush.
 */
export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  // Keep central plaza and main village valley nearly flat for cozy walking & flush porches,
  // then rise gently into rolling snow hills past 24m.
  if (dist <= 4.0) return 0;
  if (dist <= 24.0) {
    const gentle = (Math.sin(x * 0.22) * Math.cos(z * 0.21) * 0.08) * Math.min(1, (dist - 4.0) / 8.0);
    return Math.max(0, gentle);
  }
  const outerFactor = Math.min(1, (dist - 24.0) / 14.0);
  const innerGentle = Math.sin(x * 0.22) * Math.cos(z * 0.21) * 0.08;
  const rollingHills =
    (Math.sin(x * 0.16) * Math.cos(z * 0.15) * 0.55 + Math.sin(dist * 0.25) * 0.22 + 0.35) * outerFactor;
  return Math.max(0, innerGentle + rollingHills);
}
