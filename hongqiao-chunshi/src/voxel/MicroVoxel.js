import * as THREE from 'three';
import { voxelHash } from './palette.js';

const _c = new THREE.Color();

const FACES = [
  { dir: [0, 1, 0], corners: [[0,1,1,-1,0,0,0,0,1], [1,1,1,1,0,0,0,0,1], [1,1,0,1,0,0,0,0,-1], [0,1,0,-1,0,0,0,0,-1]] },
  { dir: [0,-1, 0], corners: [[0,0,0,-1,0,0,0,0,-1], [1,0,0,1,0,0,0,0,-1], [1,0,1,1,0,0,0,0,1], [0,0,1,-1,0,0,0,0,1]] },
  { dir: [1, 0, 0], corners: [[1,0,1,0,-1,0,0,0,1], [1,0,0,0,-1,0,0,0,-1], [1,1,0,0,1,0,0,0,-1], [1,1,1,0,1,0,0,0,1]] },
  { dir:[-1, 0, 0], corners: [[0,0,0,0,-1,0,0,0,-1], [0,0,1,0,-1,0,0,0,1], [0,1,1,0,1,0,0,0,1], [0,1,0,0,1,0,0,0,-1]] },
  { dir: [0, 0, 1], corners: [[0,0,1,-1,0,0,0,-1,0], [1,0,1,1,0,0,0,-1,0], [1,1,1,1,0,0,0,1,0], [0,1,1,-1,0,0,0,1,0]] },
  { dir: [0, 0,-1], corners: [[1,0,0,1,0,0,0,-1,0], [0,0,0,-1,0,0,0,-1,0], [0,1,0,-1,0,0,0,1,0], [1,1,0,1,0,0,0,1,0]] },
];

const AO_CURVE = [1.0, 0.86, 0.72, 0.58];

/**
 * 局部精细体素网格构造器（用于 0.5 粒度市集货品、船只、人物肢体）
 * 支持局部面剔除、体素 AO 与单次合并构建 BufferGeometry
 */
export class MicroVoxelBuilder {
  constructor(scale = 0.5) {
    this.scale = scale;
    this.voxels = new Map();
  }

  _key(x, y, z) {
    return `${x},${y},${z}`;
  }

  set(x, y, z, hex, jitter = 0.025) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.voxels.set(this._key(ix, iy, iz), { x: ix, y: iy, z: iz, hex, jitter });
    return this;
  }

  del(x, y, z) {
    this.voxels.delete(this._key(Math.round(x), Math.round(y), Math.round(z)));
    return this;
  }

  box(x0, y0, z0, x1, y1, z1, hex, jitter = 0.025) {
    const ax = Math.round(Math.min(x0, x1)), bx = Math.round(Math.max(x0, x1));
    const ay = Math.round(Math.min(y0, y1)), by = Math.round(Math.max(y0, y1));
    const az = Math.round(Math.min(z0, z1)), bz = Math.round(Math.max(z0, z1));
    for (let y = ay; y <= by; y++) {
      for (let z = az; z <= bz; z++) {
        for (let x = ax; x <= bx; x++) {
          this.set(x, y, z, hex, jitter);
        }
      }
    }
    return this;
  }

  /**
   * 导出为独立 BufferGeometry（支持指定局部轴心 pivot）
   */
  toGeometry(pivotX = 0, pivotY = 0, pivotZ = 0) {
    const pos = [];
    const norm = [];
    const col = [];
    const idx = [];
    let vCount = 0;

    this._emitToBuffers(pos, norm, col, idx, () => vCount++, {
      offsetX: -pivotX * this.scale,
      offsetY: -pivotY * this.scale,
      offsetZ: -pivotZ * this.scale,
      rotY: 0,
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }

  _emitToBuffers(pos, norm, col, idx, nextVertexIndex, transform) {
    const { scale, voxels } = this;
    const { offsetX = 0, offsetY = 0, offsetZ = 0, rotY = 0 } = transform;
    const cosR = Math.cos(rotY);
    const sinR = Math.sin(rotY);

    const has = (x, y, z) => voxels.has(`${x},${y},${z}`) ? 1 : 0;
    const aoVals = [1, 1, 1, 1];

    for (const v of voxels.values()) {
      const { x, y, z, hex, jitter } = v;
      _c.setHex(hex);
      const h = jitter > 0 ? 1.0 + voxelHash(x, y, z) * jitter : 1.0;

      for (let f = 0; f < 6; f++) {
        const face = FACES[f];
        const [dx, dy, dz] = face.dir;
        const nx = x + dx, ny = y + dy, nz = z + dz;
        if (has(nx, ny, nz)) continue;

        const rnx = dx * cosR + dz * sinR;
        const rny = dy;
        const rnz = -dx * sinR + dz * cosR;

        const baseV = pos.length / 3;
        for (let c = 0; c < 4; c++) {
          const cn = face.corners[c];
          const s1 = has(nx + cn[3], ny + cn[4], nz + cn[5]);
          const s2 = has(nx + cn[6], ny + cn[7], nz + cn[8]);
          const occ = (s1 && s2) ? 3 : (s1 + s2 + has(nx + cn[3] + cn[6], ny + cn[4] + cn[7], nz + cn[5] + cn[8]));
          const ao = AO_CURVE[occ];
          aoVals[c] = ao;

          const lx = (x + cn[0]) * scale;
          const ly = (y + cn[1]) * scale;
          const lz = (z + cn[2]) * scale;

          const wx = lx * cosR + lz * sinR + offsetX;
          const wy = ly + offsetY;
          const wz = -lx * sinR + lz * cosR + offsetZ;

          pos.push(wx, wy, wz);
          norm.push(rnx, rny, rnz);
          const mul = h * ao;
          col.push(
            Math.min(1, _c.r * mul),
            Math.min(1, _c.g * mul),
            Math.min(1, _c.b * mul)
          );
          nextVertexIndex();
        }

        if (aoVals[0] + aoVals[2] > aoVals[1] + aoVals[3]) {
          idx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
        } else {
          idx.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
        }
      }
    }
  }
}

/**
 * 静态精细道具批次合并器：将全场景成百上千件微体素市集货品合并为单一 Draw Call
 */
export class StaticMicroBatch {
  constructor() {
    this.pos = [];
    this.norm = [];
    this.col = [];
    this.idx = [];
    this.vCount = 0;
  }

  addBuilder(builder, worldX, worldY, worldZ, rotY = 0) {
    builder._emitToBuffers(
      this.pos,
      this.norm,
      this.col,
      this.idx,
      () => this.vCount++,
      { offsetX: worldX, offsetY: worldY, offsetZ: worldZ, rotY }
    );
  }

  /** 快速添加一个世界空间中的微体素方块（无需新建 Builder） */
  addBox(x0, y0, z0, sx, sy, sz, hex, jitter = 0.025) {
    _c.setHex(hex);
    const h = jitter > 0 ? 1.0 + voxelHash(Math.round(x0 * 4), Math.round(y0 * 4), Math.round(z0 * 4)) * jitter : 1.0;
    const r = Math.min(1, _c.r * h);
    const g = Math.min(1, _c.g * h);
    const b = Math.min(1, _c.b * h);

    for (let f = 0; f < 6; f++) {
      const face = FACES[f];
      const [dx, dy, dz] = face.dir;
      const baseV = this.pos.length / 3;
      for (let c = 0; c < 4; c++) {
        const cn = face.corners[c];
        this.pos.push(x0 + cn[0] * sx, y0 + cn[1] * sy, z0 + cn[2] * sz);
        this.norm.push(dx, dy, dz);
        this.col.push(r, g, b);
        this.vCount++;
      }
      this.idx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
    }
  }

  toGeometry() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setIndex(this.idx);
    geo.computeBoundingSphere();
    return geo;
  }
}
