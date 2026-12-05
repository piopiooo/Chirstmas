/**
 * Deterministic snow valley heightfield shared across terrain, perimeter pines,
 * footpaths, and scattered Christmas village cottages so every mesh sits flush
 * with zero ground-clipping artifacts across plazas and promenades.
 */
export function groundHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  // Keep central plaza, market boulevard, and carnival promenade completely flat out to 28m
  if (dist <= 28.0) return 0;
  const outerFactor = Math.min(1, (dist - 28.0) / 18.0);
  const rollingHills =
    (Math.sin(x * 0.14) * Math.cos(z * 0.13) * 0.65 + Math.sin(dist * 0.2) * 0.25 + 0.45) *
    outerFactor;
  return Math.max(0, rollingHills);
}
