import * as THREE from 'three';
import { DIMS, MM, computeHingeKinematics } from '../config/specs';

/**
 * Continuous deformable 7.6" Inner Foldable OLED Display + Titanium Backing Plate +
 * Protective Perimeter Bezel Trim.
 *
 * Uses constant-arc-length teardrop/circular-arc bending across the central hinge zone
 * so UVs NEVER stretch, NEVER split, NEVER mirror, and stay continuously flush with both
 * titanium halves from 0° (closed) through 180° (completely flat).
 */
export class FlexibleInnerScreen {
  readonly group = new THREE.Group();
  readonly displayMesh: THREE.Mesh;
  readonly bezelMesh: THREE.Mesh;
  readonly backingMesh: THREE.Mesh;

  private readonly cols = 72;
  private readonly rows = 28;
  private readonly halfW = (DIMS.innerDisplayW * 0.5) * MM;
  private readonly halfH = (DIMS.innerDisplayH * 0.5) * MM;
  private readonly outerHalfW = ((DIMS.unfoldedWidth - 1.8) * 0.5) * MM;
  private readonly outerHalfH = ((DIMS.unfoldedHeight - 1.8) * 0.5) * MM;

  // Store normalized (s in [-halfW, +halfW], y in [-halfH, +halfH]) for crisp O(N) deformation
  private displayGridS: Float32Array;
  private displayGridY: Float32Array;
  private bezelGridS: Float32Array;
  private bezelGridY: Float32Array;
  private backingGridS: Float32Array;
  private backingGridY: Float32Array;

  private cornerR = (DIMS.outerCornerRadius - DIMS.innerBorder) * MM;
  private bezelCornerR = (DIMS.outerCornerRadius - 0.9) * MM;

  constructor(
    displayMaterial: THREE.MeshPhysicalMaterial,
    bezelMaterial: THREE.MeshStandardMaterial,
    backingMaterial: THREE.MeshStandardMaterial
  ) {
    this.group.name = 'inner-display-assembly';

    // Non-uniform X sampling: pack extra resolution in the central bend zone [-0.18, +0.18]
    const sampleS = (maxHalfW: number): number[] => {
      const vals: number[] = [];
      for (let i = 0; i <= this.cols; i++) {
        const t = (i / this.cols) * 2 - 1; // -1..+1
        // Smooth cubic concentration around 0 while keeping uniform span across wings
        const concentrated = Math.sign(t) * (0.42 * Math.abs(t) + 0.58 * Math.pow(Math.abs(t), 1.65));
        vals.push(concentrated * maxHalfW);
      }
      return vals;
    };

    const buildSheet = (
      maxHalfW: number,
      maxHalfH: number,
      cRadius: number,
      isBezel: boolean
    ): { geo: THREE.BufferGeometry; sArr: Float32Array; yArr: Float32Array } => {
      const sSamples = sampleS(maxHalfW);
      const count = (this.cols + 1) * (this.rows + 1);
      const positions = new Float32Array(count * 3);
      const uvs = new Float32Array(count * 2);
      const sArr = new Float32Array(count);
      const yArr = new Float32Array(count);
      const indices: number[] = [];

      const innerCutW = this.halfW - 0.02;
      const innerCutH = this.halfH - 0.02;

      for (let r = 0; r <= this.rows; r++) {
        const vf = r / this.rows; // 0 bottom .. 1 top
        const rawY = (vf * 2 - 1) * maxHalfH;
        for (let c = 0; c <= this.cols; c++) {
          const idx = r * (this.cols + 1) + c;
          let sx = sSamples[c];
          let sy = rawY;

          // Pull outer corner vertices smoothly onto the Apple squircle perimeter!
          const ax = Math.abs(sx);
          const ay = Math.abs(sy);
          const cx0 = maxHalfW - cRadius;
          const cy0 = maxHalfH - cRadius;
          if (ax > cx0 && ay > cy0) {
            const dx = (ax - cx0) / cRadius;
            const dy = (ay - cy0) / cRadius;
            const p = 2.45; // Apple G2-like squircle exponent
            const dist = Math.pow(Math.pow(dx, p) + Math.pow(dy, p), 1 / p);
            if (dist > 1) {
              sx = Math.sign(sx) * (cx0 + (dx / dist) * cRadius);
              sy = Math.sign(sy) * (cy0 + (dy / dist) * cRadius);
            }
          }

          sArr[idx] = sx;
          yArr[idx] = sy;
          positions[idx * 3] = sx;
          positions[idx * 3 + 1] = sy;
          positions[idx * 3 + 2] = 0;

          // Map UVs strictly by arc-coordinate s / maxHalfW so texture NEVER stretches on bend!
          uvs[idx * 2] = sx / (2 * maxHalfW) + 0.5;
          uvs[idx * 2 + 1] = sy / (2 * maxHalfH) + 0.5;
        }
      }

      const stride = this.cols + 1;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const a = r * stride + c;
          const b = a + 1;
          const d = (r + 1) * stride + c;
          const e = d + 1;

          // For bezel border frame, skip quads strictly inside the active OLED window
          // (keeps clean bezel + zero z-fighting with OLED screen!)
          if (isBezel) {
            const midS = 0.25 * (sArr[a] + sArr[b] + sArr[d] + sArr[e]);
            const midY = 0.25 * (yArr[a] + yArr[b] + yArr[d] + yArr[e]);
            if (Math.abs(midS) < innerCutW - 0.14 && Math.abs(midY) < innerCutH - 0.14) {
              continue;
            }
          }

          indices.push(a, b, e, a, e, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return { geo, sArr, yArr };
    };

    const disp = buildSheet(this.halfW, this.halfH, this.cornerR, false);
    this.displayGridS = disp.sArr;
    this.displayGridY = disp.yArr;
    this.displayMesh = new THREE.Mesh(disp.geo, displayMaterial);
    this.displayMesh.name = 'inner-display-oled';
    this.displayMesh.userData.partId = 'inner-display';
    this.displayMesh.userData.screenSurface = 'inner';
    this.displayMesh.userData.noHighlight = true;

    const bez = buildSheet(this.outerHalfW, this.outerHalfH, this.bezelCornerR, true);
    this.bezelGridS = bez.sArr;
    this.bezelGridY = bez.yArr;
    this.bezelMesh = new THREE.Mesh(bez.geo, bezelMaterial);
    this.bezelMesh.name = 'inner-display-bezel';
    this.bezelMesh.userData.partId = 'inner-display';

    const back = buildSheet(this.outerHalfW - 0.06, this.outerHalfH - 0.06, this.bezelCornerR - 0.05, false);
    this.backingGridS = back.sArr;
    this.backingGridY = back.yArr;
    // Flip backing plate triangles so its outward normal faces -Z (towards internal electronics during teardown!)
    const backIdx = back.geo.getIndex()!;
    for (let i = 0; i < backIdx.count; i += 3) {
      const tmp = backIdx.getX(i + 1);
      backIdx.setX(i + 1, backIdx.getX(i + 2));
      backIdx.setX(i + 2, tmp);
    }
    back.geo.computeVertexNormals();
    this.backingMesh = new THREE.Mesh(back.geo, backingMaterial);
    this.backingMesh.name = 'inner-display-titanium-backing';
    this.backingMesh.userData.partId = 'inner-display';

    this.group.add(this.backingMesh, this.bezelMesh, this.displayMesh);
    this.updateFold(180);
  }

  /**
   * Maps arc coordinate `s` (distance from center hinge along the flexible panel)
   * into exact (x, z) coordinates matching the two rigid titanium halves joined by
   * a smooth C1-continuous circular/teardrop bend inside the hinge cavity.
   */
  private deformGeometry(
    geo: THREE.BufferGeometry,
    sArr: Float32Array,
    yArr: Float32Array,
    foldAngleDeg: number,
    normalOffset: number
  ): void {
    const kin = computeHingeKinematics(foldAngleDeg);
    const alpha = kin.halfAngleRad; // 0 (flat) -> PI/2 (closed)
    const pivotX = kin.pivotHalfGap;

    // Inner display plane sits cleanly flush atop the titanium inner frame
    const halfInnerZ = (DIMS.halfThickness * 0.5 + 0.115) * MM;
    const pos = geo.attributes.position as THREE.BufferAttribute;

    if (alpha < 0.002) {
      for (let i = 0; i < sArr.length; i++) {
        pos.setXYZ(i, sArr[i], yArr[i], halfInnerZ + normalOffset);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      return;
    }

    const localZ = halfInnerZ + normalOffset;
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);

    // Distance along local X where flat wing starts after the smooth central bend
    const bendZoneHalf = 0.62;
    const wingStartLocalX = Math.max(0.16, bendZoneHalf - pivotX);

    // Exact wing tangent anchor point on right half:
    const p1x = pivotX + wingStartLocalX * cosA - localZ * sinA;
    const p1z = wingStartLocalX * sinA + localZ * cosA;
    const t1x = cosA;
    const t1z = sinA;

    // Keep the central bend apex smoothly IN FRONT of the hinge rails across all open &
    // half-folded viewing angles (e.g. 30°-180°), and tuck smoothly into the teardrop
    // hinge pocket only as the device nears full closure (alpha -> PI/2).
    const closeFrac = alpha / (Math.PI / 2);
    const teardropDrop = Math.pow(closeFrac, 3.2) * 0.30;
    const zApex = localZ * cosA + 0.055 * Math.sin(alpha * 1.35) - teardropDrop + normalOffset * 0.4;

    // Smooth C1 Hermite-to-Bezier handles ensuring gentle, crease-free curvature
    const chord = Math.hypot(p1x, p1z - zApex);
    const h0 = Math.max(0.06, Math.min(p1x * 0.62, chord * 0.42));
    const h1 = Math.max(0.06, chord * 0.42);

    // Cubic Bezier control points for right half of bend (u in [0, 1]):
    const b0x = 0,
      b0z = zApex;
    const b1x = h0,
      b1z = zApex;
    const b2x = p1x - t1x * h1,
      b2z = p1z - t1z * h1;
    const b3x = p1x,
      b3z = p1z;

    // Pre-integrate arc length of right half of bend curve for exact arc-length parameterization!
    const N = 24;
    const arcLen = new Float32Array(N + 1);
    const bx = new Float32Array(N + 1);
    const bz = new Float32Array(N + 1);
    for (let k = 0; k <= N; k++) {
      const u = k / N;
      const mu = 1 - u;
      bx[k] = mu * mu * mu * b0x + 3 * mu * mu * u * b1x + 3 * mu * u * u * b2x + u * u * u * b3x;
      bz[k] = mu * mu * mu * b0z + 3 * mu * mu * u * b1z + 3 * mu * u * u * b2z + u * u * u * b3z;
      if (k > 0) {
        arcLen[k] = arcLen[k - 1] + Math.hypot(bx[k] - bx[k - 1], bz[k] - bz[k - 1]);
      }
    }
    const bendArcHalf = arcLen[N];

    for (let i = 0; i < sArr.length; i++) {
      const s = sArr[i];
      const absS = Math.abs(s);
      const sign = s < 0 ? -1 : 1;

      let wx: number;
      let wz: number;

      if (absS >= bendArcHalf) {
        // Rigid flat wing: exact constant arc-length continuation past the bend!
        const extra = absS - bendArcHalf;
        const localX = wingStartLocalX + extra;
        wx = sign * (pivotX + localX * cosA - localZ * sinA);
        wz = localX * sinA + localZ * cosA;
      } else {
        // Inside bend zone: interpolate by exact arc length
        let lo = 0;
        let hi = N;
        while (lo + 1 < hi) {
          const mid = (lo + hi) >> 1;
          if (arcLen[mid] <= absS) lo = mid;
          else hi = mid;
        }
        const segLen = Math.max(1e-6, arcLen[hi] - arcLen[lo]);
        const f = (absS - arcLen[lo]) / segLen;
        wx = sign * (bx[lo] + (bx[hi] - bx[lo]) * f);
        wz = bz[lo] + (bz[hi] - bz[lo]) * f;
      }

      pos.setXYZ(i, wx, yArr[i], wz);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  updateFold(foldAngleDeg: number): void {
    // Layered offsets prevent ANY Z-fighting between backing plate, perimeter bezel, and OLED panel!
    this.deformGeometry(this.backingMesh.geometry, this.backingGridS, this.backingGridY, foldAngleDeg, -0.025);
    this.deformGeometry(this.bezelMesh.geometry, this.bezelGridS, this.bezelGridY, foldAngleDeg, 0.022);
    this.deformGeometry(this.displayMesh.geometry, this.displayGridS, this.displayGridY, foldAngleDeg, 0.008);
  }

  dispose(): void {
    this.displayMesh.geometry.dispose();
    this.bezelMesh.geometry.dispose();
    this.backingMesh.geometry.dispose();
  }
}
