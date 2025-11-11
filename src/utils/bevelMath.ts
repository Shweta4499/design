/**
 * Calculates the extra Z-height added by bevel curvature in an extruded logo.
 * 
 * You can tweak bevelSizeFactor and multiplier whenever you change
 * bevel settings in createExtrudedMesh.
 */
export function getBevelExtraHeight(
  depth: number,
  {
    bevelSizeFactor = 15,  // matches bevelSize = depth * 15 in createExtrudedMesh
    bevelSegments = 24,    // same as bevelSegments in createExtrudedMesh
    multiplier = 3,        // curvature interpolation multiplier
    isLogo = true,         // applies only to logo extrusions
  } = {}
): number {
  if (!isLogo) return 0;

  const bevelSize = depth * bevelSizeFactor;
  const extra = bevelSize * (1 / bevelSegments) * multiplier;

  return Number(extra.toFixed(4)); // e.g., 0.199 for depth=0.1
}
