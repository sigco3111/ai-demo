import * as THREE from 'three';
import {
  ExplodeRegistry,
  ExplodeTrackOptions,
  InstancedExplodeTrackOptions,
} from '../types/architecture';

interface InternalObjectTrack {
  id: string;
  object: THREE.Object3D;
  basePosition: THREE.Vector3;
  baseRotation: THREE.Euler;
  offset: THREE.Vector3;
  rotationOffset?: THREE.Euler;
  start: number;
  end: number;
}

interface InternalInstancedTrack {
  id: string;
  mesh: THREE.InstancedMesh;
  instances: InstancedExplodeTrackOptions['instances'];
  start: number;
  end: number;
}

/** Smooth architectural ease-in-out quintic/cubic blend */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Code-driven staggered Explode / Reassemble choreography engine.
 * Animates both hierarchical Object3D groups and per-instance radial/vertical InstancedMesh matrices
 * with zero teleportation and bit-exact return to base positions at progress = 0.
 */
export class ExplodeController implements ExplodeRegistry {
  private readonly objectTracks: InternalObjectTrack[] = [];
  private readonly instancedTracks: InternalInstancedTrack[] = [];

  private progress = 0;
  private target = 0;
  private lastAppliedProgress = -1;
  private readonly durationSeconds: number;
  private readonly onProgressChange?: (progress: number, isExplodedTarget: boolean) => void;

  // Scratch math objects to avoid per-frame allocations
  private readonly tempPos = new THREE.Vector3();
  private readonly tempMat = new THREE.Matrix4();

  constructor(
    durationSeconds = 2.45,
    onProgressChange?: (progress: number, isExplodedTarget: boolean) => void
  ) {
    this.durationSeconds = durationSeconds;
    this.onProgressChange = onProgressChange;
  }

  public addObject(track: ExplodeTrackOptions): void {
    this.objectTracks.push({
      id: track.id,
      object: track.object,
      basePosition: track.object.position.clone(),
      baseRotation: track.object.rotation.clone(),
      offset: track.offset.clone(),
      rotationOffset: track.rotationOffset?.clone(),
      start: track.start,
      end: Math.max(track.start + 0.05, track.end),
    });
  }

  public addInstanced(track: InstancedExplodeTrackOptions): void {
    this.instancedTracks.push({
      id: track.id,
      mesh: track.mesh,
      instances: track.instances,
      start: track.start,
      end: Math.max(track.start + 0.05, track.end),
    });
  }

  public getProgress(): number {
    return this.progress;
  }

  public isExplodedTarget(): boolean {
    return this.target >= 0.5;
  }

  public setTarget(exploded: boolean): void {
    this.target = exploded ? 1 : 0;
    this.onProgressChange?.(this.progress, this.isExplodedTarget());
  }

  public toggle(): boolean {
    const next = !this.isExplodedTarget();
    this.setTarget(next);
    return next;
  }

  /** Directly scrub progress to any value in [0, 1] (used by slider control). */
  public scrubTo(value: number): void {
    const clamped = Math.max(0, Math.min(1, value));
    this.progress = clamped;
    this.target = clamped;
    this.applyTransforms(clamped);
    this.onProgressChange?.(this.progress, this.isExplodedTarget());
  }

  public update(deltaSeconds: number): void {
    const diff = this.target - this.progress;
    if (Math.abs(diff) > 1e-5) {
      const step = Math.min(Math.abs(diff), deltaSeconds / this.durationSeconds);
      this.progress += Math.sign(diff) * step;
      if (Math.abs(this.target - this.progress) <= 1e-4) {
        this.progress = this.target;
      }
      this.applyTransforms(this.progress);
      this.onProgressChange?.(this.progress, this.isExplodedTarget());
    } else if (this.lastAppliedProgress !== this.progress) {
      this.applyTransforms(this.progress);
    }
  }

  private applyTransforms(p: number): void {
    this.lastAppliedProgress = p;

    for (let i = 0; i < this.objectTracks.length; i++) {
      const tr = this.objectTracks[i];
      const localT = THREE.MathUtils.clamp((p - tr.start) / (tr.end - tr.start), 0, 1);
      const eased = localT <= 0 ? 0 : localT >= 1 ? 1 : easeInOutCubic(localT);

      if (eased === 0) {
        tr.object.position.copy(tr.basePosition);
        if (tr.rotationOffset) {
          tr.object.rotation.copy(tr.baseRotation);
        }
      } else {
        tr.object.position.set(
          tr.basePosition.x + tr.offset.x * eased,
          tr.basePosition.y + tr.offset.y * eased,
          tr.basePosition.z + tr.offset.z * eased
        );
        if (tr.rotationOffset) {
          tr.object.rotation.set(
            tr.baseRotation.x + tr.rotationOffset.x * eased,
            tr.baseRotation.y + tr.rotationOffset.y * eased,
            tr.baseRotation.z + tr.rotationOffset.z * eased
          );
        }
      }
    }

    for (let i = 0; i < this.instancedTracks.length; i++) {
      const tr = this.instancedTracks[i];
      const localT = THREE.MathUtils.clamp((p - tr.start) / (tr.end - tr.start), 0, 1);
      const eased = localT <= 0 ? 0 : localT >= 1 ? 1 : easeInOutCubic(localT);

      const count = tr.instances.length;
      for (let j = 0; j < count; j++) {
        const inst = tr.instances[j];
        if (eased === 0) {
          this.tempPos.copy(inst.basePosition);
        } else {
          this.tempPos.set(
            inst.basePosition.x + inst.offset.x * eased,
            inst.basePosition.y + inst.offset.y * eased,
            inst.basePosition.z + inst.offset.z * eased
          );
        }
        this.tempMat.compose(this.tempPos, inst.baseQuaternion, inst.baseScale);
        tr.mesh.setMatrixAt(j, this.tempMat);
      }
      tr.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
