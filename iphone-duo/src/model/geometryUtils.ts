import * as THREE from 'three';

/**
 * Generates a 2D closed THREE.Shape for a rounded rectangle with independent
 * left-side corner radius (rLeft) and right-side corner radius (rRight).
 * Uses Apple-inspired superellipse (squircle) interpolation on large outer corners
 * for genuine G2-like industrial silhouette continuity.
 */
export function createAsymmetricSquircleShape(
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  rLeft: number,
  rRight: number,
  cornerSegments = 16
): THREE.Shape {
  const shape = new THREE.Shape();
  const rL = Math.min(rLeft, (yMax - yMin) * 0.48, (xMax - xMin) * 0.48);
  const rR = Math.min(rRight, (yMax - yMin) * 0.48, (xMax - xMin) * 0.48);

  // Squircle power: n=2.45 creates Apple's unmistakable smooth continuous corner transition
  const sq = (t: number) => Math.pow(Math.abs(t), 2 / 2.45) * Math.sign(t);

  const pushCorner = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    startAngle: number,
    endAngle: number,
    useSquircle: boolean,
    first = false
  ) => {
    for (let i = first ? 0 : 1; i <= cornerSegments; i++) {
      const a = startAngle + (endAngle - startAngle) * (i / cornerSegments);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = cx + rx * (useSquircle ? sq(ca) : ca);
      const py = cy + ry * (useSquircle ? sq(sa) : sa);
      if (first && i === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
  };

  // Counter-clockwise starting from bottom-right corner
  pushCorner(xMax - rR, yMin + rR, rR, rR, -Math.PI / 2, 0, rR > 0.5, true);
  shape.lineTo(xMax, yMax - rR);
  pushCorner(xMax - rR, yMax - rR, rR, rR, 0, Math.PI / 2, rR > 0.5);
  shape.lineTo(xMin + rL, yMax);
  pushCorner(xMin + rL, yMax - rL, rL, rL, Math.PI / 2, Math.PI, rL > 0.5);
  shape.lineTo(xMin, yMin + rL);
  pushCorner(xMin + rL, yMin + rL, rL, rL, Math.PI, (3 * Math.PI) / 2, rL > 0.5);
  shape.closePath();

  return shape;
}

/**
 * Generates a capsule (stadium) 2D THREE.Shape centered at (cx, cy).
 */
export function createCapsuleShape(
  cx: number,
  cy: number,
  width: number,
  height: number,
  segments = 24
): THREE.Shape {
  const r = Math.min(width, height) * 0.5;
  const straightW = Math.max(0, width - 2 * r);
  const straightH = Math.max(0, height - 2 * r);
  return createAsymmetricSquircleShape(
    cx - straightW / 2 - r,
    cx + straightW / 2 + r,
    cy - straightH / 2 - r,
    cy + straightH / 2 + r,
    r,
    r,
    segments
  );
}

/**
 * Extrudes an asymmetric squircle with proper planar UVs normalized into [0, 1] x [0, 1]
 * across the bounding box (xMin..xMax, yMin..yMax), centered in Z around 0.
 */
export function createPlanarUVExtrudeGeometry(
  shape: THREE.Shape,
  options: THREE.ExtrudeGeometryOptions,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  flipU = false
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, options);
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const zMid = (bb.min.z + bb.max.z) * 0.5;
  geo.translate(0, 0, -zMid);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanX = Math.max(1e-5, xMax - xMin);
  const spanY = Math.max(1e-5, yMax - yMin);

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    let u = (px - xMin) / spanX;
    if (flipU) u = 1 - u;
    const v = (py - yMin) / spanY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a flat 2D rounded-rect plane geometry with clean normalized UVs [0..1]
 * for displays, glass overlays, and screen masks.
 */
export function createPlanarScreenGeometry(
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  rLeft: number,
  rRight: number,
  flipU = false
): THREE.BufferGeometry {
  const shape = createAsymmetricSquircleShape(xMin, xMax, yMin, yMax, rLeft, rRight, 20);
  const geo = new THREE.ShapeGeometry(shape, 20);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const spanX = Math.max(1e-5, xMax - xMin);
  const spanY = Math.max(1e-5, yMax - yMin);

  for (let i = 0; i < pos.count; i++) {
    let u = (pos.getX(i) - xMin) / spanX;
    if (flipU) u = 1 - u;
    const v = (pos.getY(i) - yMin) / spanY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Creates a sculpted smooth-skirted camera plateau geometry (multi-tier lofted capsule)
 * matching Apple's seamless CNC/molded Ceramic Shield back-glass camera rise seen in official photos.
 */
export function createSculptedPlateauGeometry(
  cx: number,
  cy: number,
  topW: number,
  topH: number,
  skirtExpand: number,
  totalHeight: number,
  radialSegs = 64,
  heightSteps = 10
): THREE.BufferGeometry {
  // Sample perimeter of capsule using super-clean stadium parameterization
  const sampleStadium = (w: number, h: number, t: number): [number, number] => {
    const r = Math.min(w, h) * 0.5;
    const halfStraight = Math.max(0, (w - 2 * r) * 0.5);
    const perimeter = 4 * halfStraight + 2 * Math.PI * r;
    const d = ((t % 1) + 1) % 1 * perimeter;

    const s1 = halfStraight;
    const s2 = s1 + Math.PI * r;
    const s3 = s2 + 2 * halfStraight;
    const s4 = s3 + Math.PI * r;

    if (d < s1) {
      return [d, -r];
    } else if (d < s2) {
      const a = -Math.PI / 2 + ((d - s1) / (Math.PI * r)) * Math.PI;
      return [halfStraight + r * Math.cos(a), r * Math.sin(a)];
    } else if (d < s3) {
      return [halfStraight - (d - s2), r];
    } else if (d < s4) {
      const a = Math.PI / 2 + ((d - s3) / (Math.PI * r)) * Math.PI;
      return [-halfStraight + r * Math.cos(a), r * Math.sin(a)];
    } else {
      return [-halfStraight + (d - s4), -r];
    }
  };

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Rings from base (z=0) to top cap (z=totalHeight)
  for (let s = 0; s <= heightSteps; s++) {
    const frac = s / heightSteps;
    // Concave-to-convex smooth Apple fillet profile: flares smoothly out at base, rounds gently into top plateau
    const ease = 0.5 - 0.5 * Math.cos(frac * Math.PI);
    const expand = skirtExpand * (1 - ease);
    const z = totalHeight * Math.pow(frac, 0.82);
    const w = topW + 2 * expand;
    const h = topH + 2 * expand;

    for (let i = 0; i <= radialSegs; i++) {
      const u = i / radialSegs;
      const [px, py] = sampleStadium(w, h, u);
      positions.push(cx + px, cy + py, z);
      uvs.push(u, frac);
    }
  }

  const stride = radialSegs + 1;
  for (let s = 0; s < heightSteps; s++) {
    for (let i = 0; i < radialSegs; i++) {
      const a = s * stride + i;
      const b = a + 1;
      const c = (s + 1) * stride + i;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  // Flat top cap fan centered at (cx, cy, totalHeight)
  const capCenterIdx = positions.length / 3;
  positions.push(cx, cy, totalHeight);
  uvs.push(0.5, 0.5);
  const topRingStart = heightSteps * stride;
  for (let i = 0; i < radialSegs; i++) {
    indices.push(capCenterIdx, topRingStart + i, topRingStart + i + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Smoothly blend the base skirt ring's normals toward +Z so the plateau flows
  // seamlessly out of the Ceramic Shield back glass without a harsh shading line!
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i <= radialSegs; i++) {
    norm.setXYZ(i, 0, 0, 1);
    const s1 = stride + i;
    const nx = norm.getX(s1) * 0.45;
    const ny = norm.getY(s1) * 0.45;
    const nz = norm.getZ(s1) * 0.45 + 0.55;
    const len = Math.hypot(nx, ny, nz) || 1;
    norm.setXYZ(s1, nx / len, ny / len, nz / len);
  }
  norm.needsUpdate = true;
  return geo;
}

/**
 * Generates an accurate crisp Apple logo Shape centered around (0, 0) with height ~scale.
 */
export function createAppleLogoShape(scale = 1): THREE.Shape[] {
  const s = scale * 0.01;
  // Main silhouette (classic balanced minimalist fruit body)
  const body = new THREE.Shape();
  body.moveTo(0 * s, -36 * s);
  body.bezierCurveTo(-11 * s, -36 * s, -18 * s, -44 * s, -29 * s, -44 * s);
  body.bezierCurveTo(-45 * s, -44 * s, -62 * s, -21 * s, -62 * s, 6 * s);
  body.bezierCurveTo(-62 * s, 29 * s, -47 * s, 47 * s, -28 * s, 47 * s);
  body.bezierCurveTo(-18 * s, 47 * s, -10 * s, 41 * s, 0 * s, 41 * s);
  body.bezierCurveTo(10 * s, 41 * s, 19 * s, 47 * s, 29 * s, 47 * s);
  body.bezierCurveTo(41 * s, 47 * s, 52 * s, 38 * s, 58 * s, 26 * s);
  // Characteristic right bite
  body.bezierCurveTo(43 * s, 20 * s, 38 * s, 5 * s, 40 * s, -7 * s);
  body.bezierCurveTo(42 * s, -19 * s, 51 * s, -26 * s, 60 * s, -29 * s);
  body.bezierCurveTo(53 * s, -40 * s, 42 * s, -44 * s, 30 * s, -44 * s);
  body.bezierCurveTo(19 * s, -44 * s, 11 * s, -36 * s, 0 * s, -36 * s);
  body.closePath();

  // Detached tilted leaf
  const leaf = new THREE.Shape();
  leaf.moveTo(2 * s, 47 * s);
  leaf.bezierCurveTo(1 * s, 62 * s, 10 * s, 74 * s, 23 * s, 76 * s);
  leaf.bezierCurveTo(25 * s, 62 * s, 15 * s, 49 * s, 2 * s, 47 * s);
  leaf.closePath();

  return [body, leaf];
}
