import * as THREE from 'three';

/**
 * 春日微风动态氛围：
 * - 临水垂柳外梢轻轻拂动
 * - 街市与桥头布招幌子/酒旗随风飘曳
 * - 稀疏轻柔的春日柳絮/桃花瓣飘落（克制点缀，不干扰主体观察）
 */
export function createAtmosphereSystem(swayNodes) {
  const group = new THREE.Group();
  const banners = [];
  const willows = [];

  const bannerGeoUnit = new THREE.BoxGeometry(1, 1, 0.18);
  const willowGeoUnit = new THREE.BoxGeometry(0.45, 1, 0.45);
  const willowMat = new THREE.MeshStandardMaterial({
    color: 0x9ec05c,
    roughness: 0.85,
    metalness: 0.0,
  });

  for (const node of swayNodes) {
    if (node.type === 'banner') {
      const pivot = new THREE.Group();
      pivot.position.set(node.x, node.y, node.z);
      const mat = new THREE.MeshStandardMaterial({
        color: node.color,
        roughness: 0.88,
        metalness: 0.0,
      });
      const mesh = new THREE.Mesh(bannerGeoUnit, mat);
      mesh.scale.set(node.width, node.height, 1);
      mesh.position.set(0, -node.height * 0.5, 0);
      mesh.castShadow = true;
      pivot.add(mesh);

      // 幌子底部米白色饰边（宋式酒旗/茶幡特征）
      const hemMat = new THREE.MeshStandardMaterial({ color: 0xefe5cc, roughness: 0.9 });
      const hem = new THREE.Mesh(bannerGeoUnit, hemMat);
      hem.scale.set(node.width * 1.02, 0.35, 1.05);
      hem.position.set(0, -node.height + 0.2, 0);
      pivot.add(hem);

      group.add(pivot);
      banners.push({ pivot, phase: node.phase });
    } else if (node.type === 'willow') {
      const pivot = new THREE.Group();
      pivot.position.set(node.x, node.y, node.z);
      const mesh = new THREE.Mesh(willowGeoUnit, willowMat);
      mesh.scale.set(1, node.len, 1);
      mesh.position.set(0, -node.len * 0.5, 0);
      pivot.add(mesh);
      group.add(pivot);
      willows.push({ pivot, phase: node.phase });
    }
  }

  // 稀疏春日飞絮/花瓣（42 枚微小暖色体素粒子，慢速拂过虹桥与河面）
  const moteCount = 42;
  const moteGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xfae6e0,
    transparent: true,
    opacity: 0.72,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const moteData = [];
  for (let i = 0; i < moteCount; i++) {
    moteData.push({
      x: ((i * 37.3) % 160) - 80,
      y: 12 + ((i * 19.7) % 24),
      z: ((i * 53.1) % 130) - 65,
      vx: 1.1 + (i % 4) * 0.28,
      vy: -0.45 - (i % 3) * 0.14,
      vz: 0.35 + (i % 5) * 0.12,
      phase: i * 1.17,
    });
  }
  group.add(motes);
  const dummy = new THREE.Object3D();

  return {
    group,
    update(simTime, dt) {
      for (const b of banners) {
        const w = Math.sin(simTime * 2.1 + b.phase);
        const w2 = Math.cos(simTime * 3.4 + b.phase * 1.3);
        b.pivot.rotation.z = 0.08 + w * 0.14;
        b.pivot.rotation.x = w2 * 0.08;
      }
      for (const w of willows) {
        w.pivot.rotation.z = 0.06 + Math.sin(simTime * 1.65 + w.phase) * 0.15;
        w.pivot.rotation.x = Math.cos(simTime * 1.3 + w.phase) * 0.09;
      }
      for (let i = 0; i < moteCount; i++) {
        const m = moteData[i];
        m.x += m.vx * dt;
        m.y += (m.vy + Math.sin(simTime * 1.8 + m.phase) * 0.25) * dt;
        m.z += (m.vz + Math.cos(simTime * 1.4 + m.phase) * 0.22) * dt;
        if (m.x > 85) m.x = -85;
        if (m.y < 7.5) m.y = 34;
        if (m.z > 70) m.z = -70;

        dummy.position.set(m.x, m.y, m.z);
        dummy.rotation.set(simTime + m.phase, simTime * 0.7 + m.phase, 0);
        dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    },
  };
}
