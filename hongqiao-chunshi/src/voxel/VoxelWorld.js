import * as THREE from 'three';
import { LINEAR_RGB, JITTER_LUT, EMISSIVE_LUT, voxelHash } from './palette.js';

/**
 * 静态体素世界网格（带面剔除 + 4邻域逐顶点环境光遮蔽 AO + 各向同性对角线翻转）
 * 坐标约定：体素 (x, y, z) 占据空间 [x, x+1] x [y, y+1] x [z, z+1]
 */
export class VoxelWorld {
  constructor(minX = -102, maxX = 102, minY = 0, maxY = 63, minZ = -86, maxZ = 86) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;

    this.sx = maxX - minX + 1;
    this.sy = maxY - minY + 1;
    this.sz = maxZ - minZ + 1;
    this.strideY = this.sx * this.sz;
    this.strideZ = this.sx;

    this.data = new Uint16Array(this.sx * this.sy * this.sz);
  }

  inBounds(x, y, z) {
    return (
      x >= this.minX && x <= this.maxX &&
      y >= this.minY && y <= this.maxY &&
      z >= this.minZ && z <= this.maxZ
    );
  }

  _idx(x, y, z) {
    return (y - this.minY) * this.strideY + (z - this.minZ) * this.strideZ + (x - this.minX);
  }

  set(x, y, z, matId, overwrite = true) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this._idx(ix, iy, iz);
    if (!overwrite && this.data[idx] !== 0) return;
    this.data[idx] = matId;
  }

  get(x, y, z) {
    if (
      x < this.minX || x > this.maxX ||
      y < this.minY || y > this.maxY ||
      z < this.minZ || z > this.maxZ
    ) {
      return 0;
    }
    return this.data[this._idx(x, y, z)];
  }

  fillBox(x0, y0, z0, x1, y1, z1, matOrFn, overwrite = true) {
    const ax = Math.max(this.minX, Math.floor(Math.min(x0, x1)));
    const bx = Math.min(this.maxX, Math.floor(Math.max(x0, x1)));
    const ay = Math.max(this.minY, Math.floor(Math.min(y0, y1)));
    const by = Math.min(this.maxY, Math.floor(Math.max(y0, y1)));
    const az = Math.max(this.minZ, Math.floor(Math.min(z0, z1)));
    const bz = Math.min(this.maxZ, Math.floor(Math.max(z0, z1)));
    const isFn = typeof matOrFn === 'function';

    for (let y = ay; y <= by; y++) {
      const yOff = (y - this.minY) * this.strideY;
      for (let z = az; z <= bz; z++) {
        const zOff = yOff + (z - this.minZ) * this.strideZ;
        for (let x = ax; x <= bx; x++) {
          const idx = zOff + (x - this.minX);
          if (!overwrite && this.data[idx] !== 0) continue;
          const v = isFn ? matOrFn(x, y, z) : matOrFn;
          if (v !== undefined && v !== null) this.data[idx] = v;
        }
      }
    }
  }

  /** 绘制 3D 体素木梁/斜撑（支持粗细 radiusY / radiusZ） */
  drawBeam(x0, y0, z0, x1, y1, z1, matId, thickY = 0, thickZ = 0, overwrite = true) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dz = z1 - z0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(x0 + dx * t);
      const cy = Math.round(y0 + dy * t);
      const cz = Math.round(z0 + dz * t);
      for (let oy = 0; oy <= thickY; oy++) {
        for (let oz = -thickZ; oz <= thickZ; oz++) {
          this.set(cx, cy + oy, cz + oz, matId, overwrite);
        }
      }
    }
  }

  /**
   * 网格化为 { opaqueGeometry, emissiveGeometry }
   * 所有可见面经过邻接剔除，且每个顶点计算 4 邻域体素 AO
   */
  buildGeometries() {
    const AO_CURVE = [1.0, 0.85, 0.70, 0.54];
    // 6 个面的标准 CCW 顶点、法线与切面 AO 偏移
    const FACES = [
      { // +Y 顶面
        dir: [0, 1, 0],
        corners: [
          { pos: [0, 1, 1], u: [-1, 0, 0], v: [0, 0, 1] },
          { pos: [1, 1, 1], u: [ 1, 0, 0], v: [0, 0, 1] },
          { pos: [1, 1, 0], u: [ 1, 0, 0], v: [0, 0,-1] },
          { pos: [0, 1, 0], u: [-1, 0, 0], v: [0, 0,-1] },
        ],
      },
      { // -Y 底面
        dir: [0, -1, 0],
        corners: [
          { pos: [0, 0, 0], u: [-1, 0, 0], v: [0, 0,-1] },
          { pos: [1, 0, 0], u: [ 1, 0, 0], v: [0, 0,-1] },
          { pos: [1, 0, 1], u: [ 1, 0, 0], v: [0, 0, 1] },
          { pos: [0, 0, 1], u: [-1, 0, 0], v: [0, 0, 1] },
        ],
      },
      { // +X 东面
        dir: [1, 0, 0],
        corners: [
          { pos: [1, 0, 1], u: [0, -1, 0], v: [0, 0, 1] },
          { pos: [1, 0, 0], u: [0, -1, 0], v: [0, 0,-1] },
          { pos: [1, 1, 0], u: [0,  1, 0], v: [0, 0,-1] },
          { pos: [1, 1, 1], u: [0,  1, 0], v: [0, 0, 1] },
        ],
      },
      { // -X 西面
        dir: [-1, 0, 0],
        corners: [
          { pos: [0, 0, 0], u: [0, -1, 0], v: [0, 0,-1] },
          { pos: [0, 0, 1], u: [0, -1, 0], v: [0, 0, 1] },
          { pos: [0, 1, 1], u: [0,  1, 0], v: [0, 0, 1] },
          { pos: [0, 1, 0], u: [0,  1, 0], v: [0, 0,-1] },
        ],
      },
      { // +Z 南面
        dir: [0, 0, 1],
        corners: [
          { pos: [0, 0, 1], u: [-1, 0, 0], v: [0, -1, 0] },
          { pos: [1, 0, 1], u: [ 1, 0, 0], v: [0, -1, 0] },
          { pos: [1, 1, 1], u: [ 1, 0, 0], v: [0,  1, 0] },
          { pos: [0, 1, 1], u: [-1, 0, 0], v: [0,  1, 0] },
        ],
      },
      { // -Z 北面
        dir: [0, 0, -1],
        corners: [
          { pos: [1, 0, 0], u: [ 1, 0, 0], v: [0, -1, 0] },
          { pos: [0, 0, 0], u: [-1, 0, 0], v: [0, -1, 0] },
          { pos: [0, 1, 0], u: [-1, 0, 0], v: [0,  1, 0] },
          { pos: [1, 1, 0], u: [ 1, 0, 0], v: [0,  1, 0] },
        ],
      },
    ];

    const op = { pos: [], norm: [], col: [], idx: [], vCount: 0 };
    const em = { pos: [], norm: [], col: [], idx: [], vCount: 0 };

    const { minX, maxX, minY, maxY, minZ, maxZ, data, strideY, strideZ } = this;

    const isSolid = (x, y, z) => {
      if (x < minX || x > maxX || y < minY || y > maxY || z < minZ || z > maxZ) return 0;
      return data[(y - minY) * strideY + (z - minZ) * strideZ + (x - minX)] !== 0 ? 1 : 0;
    };

    const aoVals = [1, 1, 1, 1];

    for (let y = minY; y <= maxY; y++) {
      const yOff = (y - minY) * strideY;
      for (let z = minZ; z <= maxZ; z++) {
        const zOff = yOff + (z - minZ) * strideZ;
        for (let x = minX; x <= maxX; x++) {
          const mat = data[zOff + (x - minX)];
          if (mat === 0) continue;

          const isEmissive = EMISSIVE_LUT[mat] === 1;
          const bucket = isEmissive ? em : op;

          const rBase = LINEAR_RGB[mat * 3 + 0];
          const gBase = LINEAR_RGB[mat * 3 + 1];
          const bBase = LINEAR_RGB[mat * 3 + 2];
          const jit = JITTER_LUT[mat];
          const h = jit > 0 ? 1.0 + voxelHash(x, y, z) * jit : 1.0;

          for (let f = 0; f < 6; f++) {
            const face = FACES[f];
            const dx = face.dir[0];
            const dy = face.dir[1];
            const dz = face.dir[2];

            // 隐藏底面最底层 y === minY 可跳过，节省面数
            if (f === 1 && y === minY) continue;

            const nx = x + dx;
            const ny = y + dy;
            const nz = z + dz;
            if (isSolid(nx, ny, nz)) continue;

            const baseV = bucket.vCount;
            const corners = face.corners;

            for (let c = 0; c < 4; c++) {
              const cn = corners[c];
              let ao = 1.0;
              if (!isEmissive) {
                const s1 = isSolid(nx + cn.u[0], ny + cn.u[1], nz + cn.u[2]);
                const s2 = isSolid(nx + cn.v[0], ny + cn.v[1], nz + cn.v[2]);
                let occ;
                if (s1 && s2) {
                  occ = 3;
                } else {
                  const cr = isSolid(
                    nx + cn.u[0] + cn.v[0],
                    ny + cn.u[1] + cn.v[1],
                    nz + cn.u[2] + cn.v[2]
                  );
                  occ = s1 + s2 + cr;
                }
                ao = AO_CURVE[occ];
              }
              aoVals[c] = ao;

              bucket.pos.push(x + cn.pos[0], y + cn.pos[1], z + cn.pos[2]);
              bucket.norm.push(dx, dy, dz);
              const mul = h * ao;
              bucket.col.push(
                Math.min(1, rBase * mul),
                Math.min(1, gBase * mul),
                Math.min(1, bBase * mul)
              );
            }

            // 翻转对角线以消除 AO 插值伪影
            if (aoVals[0] + aoVals[2] > aoVals[1] + aoVals[3]) {
              bucket.idx.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
            } else {
              bucket.idx.push(baseV + 1, baseV + 2, baseV + 3, baseV + 1, baseV + 3, baseV);
            }
            bucket.vCount += 4;
          }
        }
      }
    }

    const toBufferGeo = (b) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
      geo.setIndex(b.idx);
      geo.computeBoundingSphere();
      return geo;
    };

    return {
      opaqueGeometry: toBufferGeo(op),
      emissiveGeometry: toBufferGeo(em),
    };
  }
}
