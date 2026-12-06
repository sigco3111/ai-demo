import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import type { TiangongAssembly } from '../models/tiangongAssembly';

export interface ExportGlbOptions {
  /** Whether to exclude hidden nodes. Defaults to true for full-scene export; pass false for single-part export. */
  onlyVisible?: boolean;
}

/**
 * 将 Three.js 场景节点序列化为标准二进制 .glb ArrayBuffer
 */
export async function serializeObjectToGlb(
  target: THREE.Object3D,
  options: ExportGlbOptions = {}
): Promise<ArrayBuffer> {
  const exporter = new GLTFExporter();
  const onlyVisible = options.onlyVisible ?? true;

  return new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      target,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const jsonStr = JSON.stringify(result);
          resolve(new TextEncoder().encode(jsonStr).buffer);
        }
      },
      (error) => reject(error),
      {
        binary: true,
        onlyVisible,
        includeCustomExtensions: false
      }
    );
  });
}

/**
 * 以干净的原始 PBR 材质（临时剥离选中/悬停高亮覆写）导出整站或指定单件的二进制 .glb
 * 单件导出时自动忽略当前표시숨김状态，确保숨김藏分件也能导出完整几何体而非空文件
 */
export async function buildCleanStationGlb(
  assembly: TiangongAssembly,
  partId?: string
): Promise<ArrayBuffer> {
  return assembly.withCleanMaterials(async () => {
    if (!partId) {
      return serializeObjectToGlb(assembly.partsGroup, { onlyVisible: true });
    }

    const part = assembly.partMap.get(partId);
    if (!part) {
      throw new Error(`Unknown part id for GLB export: ${partId}`);
    }

    const prevVisible = part.group.visible;
    part.group.visible = true;
    try {
      return await serializeObjectToGlb(part.group, { onlyVisible: false });
    } finally {
      part.group.visible = prevVisible;
    }
  });
}

/**
 * 触发浏览器下载二进制 .glb 文件（整站或单件均使用干净原始材质）
 */
export async function exportCleanStationGlb(
  assembly: TiangongAssembly,
  filename: string,
  partId?: string
): Promise<ArrayBuffer> {
  const safeName = filename.endsWith('.glb') ? filename : `${filename}.glb`;
  const buffer = await buildCleanStationGlb(assembly, partId);

  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  return buffer;
}
