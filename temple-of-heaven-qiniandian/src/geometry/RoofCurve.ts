import * as THREE from 'three';

export interface RoofCurveParams {
  /** Radius at top inner neck (meeting drum wall or finial) */
  innerRadius: number;
  /** Y elevation at top inner neck */
  innerY: number;
  /** Radius at outer eave tip */
  outerRadius: number;
  /** Final upturned Y elevation right at the eave tip (起翘) */
  eaveY: number;
  /** Lowest dip Y just inside the upturned eave tip */
  eaveDipY: number;
  /** Concave juzhe (举折) sag depth controlling graceful sweeping curvature */
  curveSag: number;
}

export interface RoofProfilePoint {
  r: number;
  y: number;
  dr: number;
  dy: number;
}

/**
 * Evaluates a cubic-Bezier-like Qing architectural juzhe (举折) profile with
 * sweeping concave upper slope and gently upturned eaves (微翘屋檐).
 * t = 0 => top inner ridge/neck; t = 1 => outer eave tip.
 */
export function evaluateRoofProfile(params: RoofCurveParams, tRaw: number): RoofProfilePoint {
  const t = Math.max(0, Math.min(1, tRaw));
  const { innerRadius, innerY, outerRadius, eaveY, eaveDipY, curveSag } = params;

  // Radial span progresses slightly faster near the sweeping lower skirt
  const r = THREE.MathUtils.lerp(innerRadius, outerRadius, t);

  // Control points for cubic Bezier in Y:
  // P0 = innerY (steep start), P1 creates graceful juzhe concavity,
  // P2 settles cleanly near eaveDipY, P3 flares gently upward to eaveY (起翘)
  const p0 = innerY;
  const p1 = THREE.MathUtils.lerp(innerY, eaveDipY, 0.52) - curveSag * 0.55;
  const p2 = eaveDipY - curveSag * 0.04;
  const p3 = eaveY;

  const u = 1 - t;
  const y =
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3;

  // Analytical derivative dy/dt and dr/dt for smooth tangent alignment
  const dr = outerRadius - innerRadius;
  const dy =
    3 * u * u * (p1 - p0) +
    6 * u * t * (p2 - p1) +
    3 * t * t * (p3 - p2);

  return { r, y, dr, dy };
}

/**
 * Builds the glazed outer roof surface using LatheGeometry driven by the juzhe profile.
 * Also returns a separate matching underside soffit LatheGeometry so the roof has crisp architectural thickness.
 */
export function createCurvedRoofGeometries(
  params: RoofCurveParams,
  radialSegments = 72,
  profileSegments = 26,
  soffitInnerRadius?: number,
  soffitInnerY?: number
): {
  topGeometry: THREE.BufferGeometry;
  soffitGeometry: THREE.BufferGeometry;
  fasciaGeometry: THREE.BufferGeometry;
} {
  // 1. Upper glazed roof shell (profile from inner neck -> outer eave -> thin lip return)
  const topPoints: THREE.Vector2[] = [];
  for (let i = 0; i <= profileSegments; i++) {
    const t = i / profileSegments;
    const pt = evaluateRoofProfile(params, t);
    topPoints.push(new THREE.Vector2(pt.r, pt.y));
  }
  // Small upturned tile lip at the outer edge
  topPoints.push(new THREE.Vector2(params.outerRadius + 0.04, params.eaveY - 0.09));
  topPoints.push(new THREE.Vector2(params.outerRadius - 0.06, params.eaveY - 0.16));

  // Reverse points so LatheGeometry outward normals point UPWARD (skyward)
  const orderedTop = [...topPoints].reverse();
  const topGeometry = new THREE.LatheGeometry(orderedTop, radialSegments);
  topGeometry.computeVertexNormals();

  // 2. Underside painted soffit shell spanning the ENTIRE roof from innerRadius to outer eave
  // so exploded underside views are 100% solid and opaque with zero gaps!
  const innerR = Math.min(params.innerRadius, soffitInnerRadius ?? params.innerRadius);
  const soffitPoints: THREE.Vector2[] = [];
  const soffitSegs = profileSegments;
  for (let i = 0; i <= soffitSegs; i++) {
    const t = i / soffitSegs;
    const r = THREE.MathUtils.lerp(innerR, params.outerRadius - 0.05, t);
    const roofT = (r - params.innerRadius) / Math.max(0.001, params.outerRadius - params.innerRadius);
    const roofPt = evaluateRoofProfile(params, Math.max(0, Math.min(1, roofT)));
    const thickness = THREE.MathUtils.lerp(0.28, 0.16, t);
    soffitPoints.push(new THREE.Vector2(r, roofPt.y - thickness));
  }
  // Suppress unused warning if caller passed soffitInnerY for API compatibility
  void soffitInnerY;
  // Forward order (inner -> outer) gives downward-facing outward normals in Three.js LatheGeometry
  const soffitGeometry = new THREE.LatheGeometry(soffitPoints, radialSegments);
  soffitGeometry.computeVertexNormals();

  // 3. Gold/wooden upturned eave fascia trim ring (瓦口连檐)
  const fasciaPoints: THREE.Vector2[] = [
    new THREE.Vector2(params.outerRadius - 0.04, params.eaveY - 0.18),
    new THREE.Vector2(params.outerRadius + 0.05, params.eaveY - 0.12),
    new THREE.Vector2(params.outerRadius + 0.05, params.eaveY - 0.02),
    new THREE.Vector2(params.outerRadius - 0.02, params.eaveY + 0.02),
  ];
  const fasciaGeometry = new THREE.LatheGeometry(fasciaPoints, radialSegments);
  fasciaGeometry.computeVertexNormals();

  return { topGeometry, soffitGeometry, fasciaGeometry };
}

/**
 * Builds a single curved 3D barrel-tile rib (筒瓦 / 垂脊) aligned along the +X radial axis
 * following the exact roof curve, ready to be instanced around Y via InstancedMesh.
 */
export function createCurvedRoofRibGeometry(
  params: RoofCurveParams,
  ribRadius: number,
  yOffset: number,
  segments = 18,
  radialSides = 5
): THREE.BufferGeometry {
  const curvePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = evaluateRoofProfile(params, t);
    // Offset slightly perpendicular/upward above the glazed roof surface
    const len = Math.hypot(pt.dr, pt.dy) || 1;
    const nx = -pt.dy / len;
    const ny = pt.dr / len;
    curvePoints.push(new THREE.Vector3(pt.r + nx * yOffset, pt.y + ny * yOffset, 0));
  }
  const path = new THREE.CatmullRomCurve3(curvePoints);
  return new THREE.TubeGeometry(path, segments, ribRadius, radialSides, false);
}
