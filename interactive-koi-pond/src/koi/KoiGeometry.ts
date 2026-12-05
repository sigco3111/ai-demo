import * as THREE from 'three';

/**
 * Part IDs encoded in vertex attribute `aPartData` = (bodyU, partId, finFactor, side):
 *  0 = main body
 *  1 = left pectoral fin
 *  2 = right pectoral fin
 *  3 = left pelvic fin
 *  4 = right pelvic fin
 *  5 = dorsal fin
 *  6 = flowing forked caudal tail
 *  7 = eyes
 *  8 = barbels (whiskers)
 */

interface MeshBuilder {
  positions: number[];
  normals: number[];
  uvs: number[];
  partData: number[]; // vec4: bodyU, partId, finFactor, side
  indices: number[];
}

function createBuilder(): MeshBuilder {
  return {
    positions: [],
    normals: [],
    uvs: [],
    partData: [],
    indices: [],
  };
}

function addVertex(
  b: MeshBuilder,
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
  u: number,
  v: number,
  bodyU: number,
  partId: number,
  finFactor: number,
  side: number,
): number {
  const idx = b.positions.length / 3;
  b.positions.push(x, y, z);
  const len = Math.hypot(nx, ny, nz) || 1;
  b.normals.push(nx / len, ny / len, nz / len);
  b.uvs.push(u, v);
  b.partData.push(bodyU, partId, finFactor, side);
  return idx;
}

/**
 * Smooth Nishikigoi horizontal half-width profile along normalized body parameter t in [0..1]
 * (t = 0 snout tip, t = 1 caudal peduncle base).
 */
function bodyHalfWidth(t: number): number {
  if (t <= 0) return 0.002;
  if (t >= 1) return 0.036;
  // Smooth plump koi torpedo: rounded snout, generous shoulder around t = 0.27, sleek taper to tail
  const snout = Math.pow(Math.sin(Math.min(1, t / 0.28) * Math.PI * 0.5), 0.72);
  const taper = t < 0.28 ? 1.0 : Math.pow(1.0 - (t - 0.28) / 0.72, 1.38);
  return 0.032 + 0.232 * snout * (0.14 + 0.86 * taper);
}

/**
 * Dorsal (+Y) and ventral (-Y) vertical profile along t in [0..1].
 */
function bodyHeightProfile(t: number): { top: number; bottom: number } {
  if (t <= 0) return { top: 0.004, bottom: 0.004 };
  const front = Math.pow(Math.sin(Math.min(1, t / 0.32) * Math.PI * 0.5), 0.68);
  const back = t < 0.32 ? 1.0 : Math.pow(1.0 - (t - 0.32) / 0.68, 1.18);
  const top = 0.042 + 0.175 * front * (0.22 + 0.78 * back);
  const bottom = 0.036 + 0.145 * front * (0.2 + 0.8 * back);
  return { top, bottom };
}

/**
 * Builds the unified sculpted 3D Koi BufferGeometry (snout at +Z, tail at -Z, dorsal +Y).
 * Total length ~2.2 units; scale per fish controls actual size in the pond.
 */
export function createKoiGeometry(): THREE.BufferGeometry {
  const b = createBuilder();

  const zSnout = 0.86;
  const zPeduncle = -0.68;
  const bodyLen = zSnout - zPeduncle;

  // -------------------------------------------------------------------------
  // 1. LOFTED ANATOMICAL KOI BODY (partId = 0)
  // -------------------------------------------------------------------------
  const lenSegs = 34;
  const radSegs = 22;
  const ringStarts: number[] = [];

  for (let i = 0; i <= lenSegs; i++) {
    const t = i / lenSegs; // 0 snout -> 1 tail peduncle
    const z = zSnout - t * bodyLen;
    const rx = bodyHalfWidth(t);
    const { top, bottom } = bodyHeightProfile(t);
    // Subtle natural dorsal crown arch
    const spineY = Math.sin(t * Math.PI) * 0.025;
    // Map bodyU in [0.0..0.76] so tail occupies [0.76..1.0]
    const bodyU = t * 0.76;

    ringStarts.push(b.positions.length / 3);

    for (let j = 0; j <= radSegs; j++) {
      // phi = 0 bottom belly -> PI/2 right flank -> PI top dorsal spine -> 3PI/2 left flank -> 2PI belly
      const frac = j / radSegs;
      const phi = frac * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      // Slightly broad, gracefully rounded koi dorsal back (super-ellipse)
      const isUpper = cosP < 0; // wait: cos(PI) = -1 is top! Let's use ySign = -cosP so phi=PI -> +Y!
      const yUnit = -cosP;
      const xUnit = sinP;
      const ry = yUnit >= 0 ? top : bottom;

      // Subtle dorsal fullness so patterns look wide and majestic from top-down
      const dorsalFullness = isUpper ? 1.0 + 0.08 * Math.pow(Math.sin(phi), 2) : 1.0;
      const x = xUnit * rx * dorsalFullness;
      const y = spineY + yUnit * ry;

      // Smooth approximate normal
      const nx = xUnit / Math.max(0.02, rx);
      const ny = yUnit / Math.max(0.02, ry);
      const nz = t < 0.08 ? 1.6 * (1 - t / 0.08) : t > 0.92 ? -0.45 : 0.0;

      // UV: u runs 0.01..0.95 along body; v = 0.5 right along dorsal spine (phi = PI)
      const u = 0.01 + t * 0.94;
      const v = frac;
      addVertex(b, x, y, z, nx, ny, nz, u, v, bodyU, 0, 0, Math.sign(xUnit));
    }
  }

  for (let i = 0; i < lenSegs; i++) {
    const r0 = ringStarts[i];
    const r1 = ringStarts[i + 1];
    for (let j = 0; j < radSegs; j++) {
      const a = r0 + j;
      const c = r0 + j + 1;
      const d = r1 + j + 1;
      const e = r1 + j;
      b.indices.push(a, e, c);
      b.indices.push(c, e, d);
    }
  }

  // Cap snout cleanly
  const snoutTipIdx = addVertex(b, 0, 0.005, zSnout + 0.016, 0, 0.15, 1, 0.005, 0.5, 0, 0, 0, 0);
  for (let j = 0; j < radSegs; j++) {
    b.indices.push(snoutTipIdx, ringStarts[0] + j, ringStarts[0] + j + 1);
  }

  // Cap caudal peduncle cleanly
  const tailCapIdx = addVertex(b, 0, 0, zPeduncle - 0.02, 0, 0, -1, 0.96, 0.5, 0.76, 0, 0, 0);
  const lastRing = ringStarts[lenSegs];
  for (let j = 0; j < radSegs; j++) {
    b.indices.push(tailCapIdx, lastRing + j + 1, lastRing + j);
  }

  // -------------------------------------------------------------------------
  // 2. PECTORAL FINS (partId = 1 left [-X], partId = 2 right [+X])
  // -------------------------------------------------------------------------
  const addSideFin = (
    partId: number,
    side: -1 | 1,
    zAttachFront: number,
    zAttachBack: number,
    yAttach: number,
    spanOut: number,
    sweepBack: number,
    droopY: number,
    cols: number,
    rows: number,
  ) => {
    const startIdx = b.positions.length / 3;
    for (let r = 0; r <= rows; r++) {
      const finFactor = r / rows; // 0 at body root -> 1 at flowing outer edge
      for (let c = 0; c <= cols; c++) {
        const chord = c / cols; // 0 leading edge -> 1 trailing edge
        const zRoot = THREE.MathUtils.lerp(zAttachFront, zAttachBack, chord);
        const bodyT = THREE.MathUtils.clamp((zSnout - zRoot) / bodyLen, 0.05, 0.95);
        const rootX = bodyHalfWidth(bodyT) * 0.78;

        // Graceful rounded fan outline (widest around chord 0.25..0.65, softly rounded tip)
        const fanOutline =
          Math.sin(Math.pow(chord, 0.78) * Math.PI) * 0.85 +
          Math.sin(chord * Math.PI) * 0.15;
        const reach = finFactor * spanOut * (0.28 + 0.72 * fanOutline);
        const zSweep =
          finFactor *
          (-sweepBack * (0.35 + 0.65 * chord) + Math.sin(chord * Math.PI) * 0.04);

        const x = side * (rootX + reach);
        const z = zRoot + zSweep;
        // Subtle elegant upward-arched leading edge fading gently downward toward the tip
        const arch = Math.sin(finFactor * Math.PI) * 0.028 * (1 - chord * 0.6);
        const y = yAttach + arch - finFactor * droopY;

        const bodyU = THREE.MathUtils.clamp((zSnout - z) / bodyLen, 0.05, 0.95) * 0.76;
        addVertex(
          b,
          x,
          y,
          z,
          side * 0.14,
          0.98,
          0.08,
          finFactor, // UV.x = radial distance along fin ray
          chord,     // UV.y = chord position across fin
          bodyU,
          partId,
          finFactor,
          side,
        );
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = startIdx + r * (cols + 1) + c;
        const p = a + 1;
        const d = a + (cols + 1);
        const e = d + 1;
        if (side > 0) {
          b.indices.push(a, d, p);
          b.indices.push(p, d, e);
        } else {
          b.indices.push(a, p, d);
          b.indices.push(p, e, d);
        }
      }
    }
  };

  // Large iconic graceful koi pectoral fins
  addSideFin(1, -1, 0.42, 0.16, -0.055, 0.44, 0.28, 0.045, 9, 6);
  addSideFin(2, 1, 0.42, 0.16, -0.055, 0.44, 0.28, 0.045, 9, 6);

  // Smaller graceful pelvic (ventral) fins further back
  addSideFin(3, -1, -0.02, -0.22, -0.095, 0.25, 0.22, 0.035, 6, 4);
  addSideFin(4, 1, -0.02, -0.22, -0.095, 0.25, 0.22, 0.035, 6, 4);

  // -------------------------------------------------------------------------
  // 3. FLOWING DORSAL FIN (partId = 5)
  // -------------------------------------------------------------------------
  {
    const dCols = 12;
    const dRows = 5;
    const startIdx = b.positions.length / 3;
    const zFront = 0.24;
    const zBack = -0.44;
    for (let r = 0; r <= dRows; r++) {
      const finFactor = r / dRows;
      for (let c = 0; c <= dCols; c++) {
        const chord = c / dCols;
        const zBase = THREE.MathUtils.lerp(zFront, zBack, chord);
        const t = THREE.MathUtils.clamp((zSnout - zBase) / bodyLen, 0.1, 0.92);
        const { top } = bodyHeightProfile(t);
        const spineY = Math.sin(t * Math.PI) * 0.025;

        // Sweeping crest height profile: bold rounded anterior rise, tapering flowing trailing pennant
        const crestShape =
          Math.pow(Math.sin(Math.pow(chord, 0.62) * Math.PI), 0.78) * 0.195;
        const y = spineY + top * 0.86 + finFactor * crestShape;
        const z = zBase - finFactor * (0.08 + chord * 0.12);
        // Subtle organic S-ruffle so dorsal crest catches top-down light cleanly
        const x = Math.sin(chord * Math.PI * 1.4) * finFactor * 0.032;
        const bodyU = t * 0.76;

        addVertex(
          b,
          x,
          y,
          z,
          0.65,
          0.76,
          0,
          finFactor,
          chord,
          bodyU,
          5,
          finFactor,
          1,
        );
      }
    }
    for (let r = 0; r < dRows; r++) {
      for (let c = 0; c < dCols; c++) {
        const a = startIdx + r * (dCols + 1) + c;
        const p = a + 1;
        const d = a + (dCols + 1);
        const e = d + 1;
        b.indices.push(a, p, d);
        b.indices.push(p, e, d);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. FLOWING FORKED CAUDAL TAIL (partId = 6)
  // Sculpted as a graceful twin-lobe butterfly-inspired Nishikigoi veil tail
  // with subtle 3D ribbon flare so it reads luxuriously from top-down!
  // -------------------------------------------------------------------------
  {
    const tCols = 14; // across vertical fork (-1 lower lobe -> 0 center fork -> +1 upper lobe)
    const tRows = 10; // lengthwise root -> gossamer tip
    const startIdx = b.positions.length / 3;
    const zTailRoot = zPeduncle + 0.03;

    for (let r = 0; r <= tRows; r++) {
      const finFactor = r / tRows; // 0 root -> 1 trailing tip
      for (let c = 0; c <= tCols; c++) {
        const vFrac = c / tCols; // 0..1 across lobes
        const lobeCoord = vFrac * 2 - 1; // -1..+1
        const absLobe = Math.abs(lobeCoord);

        // Classic graceful koi forked tail silhouette:
        // Lush sweeping twin lobes with a soft silk notch in the center
        const forkNotch = 0.68 + 0.32 * Math.pow(absLobe, 1.15);
        const outerRound = 1.0 - 0.14 * Math.pow(Math.max(0, absLobe - 0.78) / 0.22, 2);
        const tailLen = 0.66 * forkNotch * outerRound;

        const z = zTailRoot - finFactor * tailLen;

        // Vertical fan expansion + subtle graceful silk ribbon cupping
        const verticalSpan = 0.068 + Math.pow(finFactor, 0.85) * 0.24;
        const y = lobeCoord * verticalSpan;

        const ribbonFlare =
          Math.pow(finFactor, 1.1) *
          (0.115 * Math.sin(lobeCoord * Math.PI * 0.85) + 0.028 * lobeCoord);
        const x = ribbonFlare;

        const bodyU = 0.76 + finFactor * 0.24;
        addVertex(
          b,
          x,
          y,
          z,
          0.45 * Math.sign(lobeCoord || 1),
          0.88,
          -0.12,
          finFactor,
          vFrac,
          bodyU,
          6,
          finFactor,
          lobeCoord,
        );
      }
    }

    for (let r = 0; r < tRows; r++) {
      for (let c = 0; c < tCols; c++) {
        const a = startIdx + r * (tCols + 1) + c;
        const p = a + 1;
        const d = a + (tCols + 1);
        const e = d + 1;
        b.indices.push(a, d, p);
        b.indices.push(p, d, e);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. GLOSSY 3D EYES (partId = 7)
  // -------------------------------------------------------------------------
  const addEye = (side: -1 | 1) => {
    const segU = 10;
    const segV = 6;
    const radius = 0.036;
    const cx = side * 0.148;
    const cy = 0.048;
    const cz = 0.615;
    const startIdx = b.positions.length / 3;

    for (let iv = 0; iv <= segV; iv++) {
      const theta = (iv / segV) * Math.PI * 0.62; // hemisphere + slight wrap
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      for (let iu = 0; iu <= segU; iu++) {
        const phi = (iu / segU) * Math.PI * 2;
        // Outward eye normal points sideways (+side X), slightly up (+Y) and forward (+Z)
        const localN = new THREE.Vector3(
          cosT * side * 0.82 + sinT * Math.cos(phi) * 0.45,
          cosT * 0.46 + sinT * Math.sin(phi) * 0.82,
          cosT * 0.34 - sinT * Math.cos(phi) * 0.5 * side,
        ).normalize();

        const x = cx + localN.x * radius;
        const y = cy + localN.y * radius * 0.92;
        const z = cz + localN.z * radius * 1.05;

        // UV: u = radial from pupil center (0 center -> 1 rim), v = angle
        addVertex(
          b,
          x,
          y,
          z,
          localN.x,
          localN.y,
          localN.z,
          iv / segV,
          iu / segU,
          0.11,
          7,
          0,
          side,
        );
      }
    }

    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = startIdx + iv * (segU + 1) + iu;
        const p = a + 1;
        const d = a + (segU + 1);
        const e = d + 1;
        if (side > 0) {
          b.indices.push(a, p, d);
          b.indices.push(p, e, d);
        } else {
          b.indices.push(a, d, p);
          b.indices.push(p, d, e);
        }
      }
    }
  };
  addEye(-1);
  addEye(1);

  // -------------------------------------------------------------------------
  // 6. DELICATE KOI BARBELS / WHISKERS (partId = 8)
  // -------------------------------------------------------------------------
  const addBarbel = (side: -1 | 1) => {
    const segs = 5;
    const startIdx = b.positions.length / 3;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const w = 0.011 * (1 - f * 0.78);
      const x = side * (0.062 + f * 0.082);
      const y = -0.018 - f * 0.022;
      const z = 0.79 - Math.pow(f, 1.35) * 0.115;

      addVertex(b, x, y + w, z, 0, 1, 0, f, 0, 0.04, 8, f, side);
      addVertex(b, x, y - w, z - w * 0.5, side, 0.5, 0.3, f, 1, 0.04, 8, f, side);
    }
    for (let i = 0; i < segs; i++) {
      const a = startIdx + i * 2;
      const c = a + 1;
      const d = a + 2;
      const e = a + 3;
      b.indices.push(a, d, c);
      b.indices.push(c, d, e);
    }
  };
  addBarbel(-1);
  addBarbel(1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(b.positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uvs, 2));
  geo.setAttribute('aPartData', new THREE.Float32BufferAttribute(b.partData, 4));
  geo.setIndex(b.indices);
  geo.computeBoundingSphere();

  return geo;
}
