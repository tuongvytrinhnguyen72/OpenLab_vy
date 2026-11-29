import * as THREE from 'three';
import { SceneInstance } from '../domain/types';
import { createContactShadowTexture } from './dungcu/textures';
import { createWoodBlock, WoodBlockRig } from './dungcu/woodBlock';
import {
  createRollsRoycePhantom,
  RollsRoyceRig,
} from './dungcu/rollsRoycePhantom';

/**
 * 1 cm in dungcu.git model space = 0.01 m in OpenLab 3D world space (1:1 metric scale).
 * - Khối gỗ: 12 × 6 × 3 cm  =>  0.12 × 0.06 × 0.03 m
 * - Rolls-Royce 1:20: 27 × 10 × 8 cm  =>  0.27 × 0.10 × 0.08 m
 */
export const FRICTION_WORLD_SCALE = 0.01;

// Exact friction decelerations from dungcu.git (converted from cm/s² to m/s²)
export const WOOD_SLIDE_DECEL_MPS2 = 0.38; // 38.0 cm/s² (sliding friction)
export const CAR_ROLL_DECEL_MPS2 = 0.064; // 6.4 cm/s² (rolling friction)
export const CAR_MAX_PULLBACK_M = 0.14; // 14 cm max pull-back windup
export const CAR_MAX_LAUNCH_SPEED_MPS = 0.72; // 72 cm/s peak launch velocity

export interface WoodBlockRuntimeData {
  rig: WoodBlockRig;
  onEdge: boolean;
  tiltAngleRad: number;
  velocityX: number; // m/s along world X
  velocityZ: number; // m/s along world Z
  lastSlideDistanceCm: number;
  lastSpeedCmps: number;
  sliding: boolean;
}

export interface RollsRoyceRuntimeData {
  rig: RollsRoyceRig;
  doorsOpen: boolean;
  doorProgress: number;
  pullbackRatio: number; // 0..1 while winding spring
  windingActive: boolean;
  velocityForward: number; // m/s along car's local +X forward axis
  lastRollDistanceCm: number;
  lastSpeedCmps: number;
  rolling: boolean;
  pullBarGroup: THREE.Group;
  pullBarFill: THREE.Mesh;
  pullBarMat: THREE.MeshStandardMaterial;
}

export interface FrictionToolTelemetry {
  archetype: 'friction-wood-block' | 'rolls-royce-phantom';
  // Wood block fields
  woodOnEdge?: boolean;
  contactAreaCm2?: number;
  // Car fields
  doorsOpen?: boolean;
  pullbackPct?: number;
  // Motion telemetry
  isMoving: boolean;
  speedCmps: number;
  distanceCm: number;
}

const frictionTelemetryMap = new Map<string, FrictionToolTelemetry>();

export function getFrictionToolTelemetry(
  instanceId: string,
): FrictionToolTelemetry | undefined {
  return frictionTelemetryMap.get(instanceId);
}

let cachedDungcuShadowTex: THREE.CanvasTexture | null = null;
function getDungcuShadowTexture(): THREE.CanvasTexture {
  if (!cachedDungcuShadowTex) {
    cachedDungcuShadowTex = createContactShadowTexture();
  }
  return cachedDungcuShadowTex;
}

/**
 * Build Khối gỗ (12×6×3 cm) using verbatim woodBlock.ts geometry & textures.
 * Dimensions are strictly provided as caption notes (chú thích) in UI, never as 3D cages.
 */
export function buildFrictionWoodBlockModel(): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = 'friction_wood_block_root';

  const rig = createWoodBlock(8, getDungcuShadowTexture());
  rig.root.scale.setScalar(FRICTION_WORLD_SCALE);
  // Hide inner contact shadow if desired or keep subtle so it sits cleanly on OpenLab bench
  rig.contactShadow.raycast = () => {};
  rig.contactShadow.userData.nonPickable = true;

  // Tag sub-parts for direct mouse interaction (tap/click to flip 90°, drag/flick to slide)
  rig.bodyPivot.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const isHook =
        child.parent?.name === 'BrassEyeletHook' ||
        child.name === 'BrassEyeletHook';
      child.userData.frictionSubPart = isHook ? 'wood-hook' : 'wood-body';
    }
  });

  wrapper.add(rig.root);

  const rt: WoodBlockRuntimeData = {
    rig,
    onEdge: false,
    tiltAngleRad: 0,
    velocityX: 0,
    velocityZ: 0,
    lastSlideDistanceCm: 0,
    lastSpeedCmps: 0,
    sliding: false,
  };
  wrapper.userData.woodRuntime = rt;
  return wrapper;
}

/**
 * Build Rolls-Royce 1:20 (27×10×8 cm) using verbatim rollsRoycePhantom.ts geometry & textures.
 * Includes subtle pull-back tension indicator behind rear bumper (visible ONLY while pulling back).
 */
export function buildRollsRoycePhantomModel(): THREE.Group {
  const wrapper = new THREE.Group();
  wrapper.name = 'rolls_royce_phantom_root';

  const rig = createRollsRoycePhantom(8, getDungcuShadowTexture());
  rig.root.scale.setScalar(FRICTION_WORLD_SCALE);
  rig.contactShadow.raycast = () => {};
  rig.contactShadow.userData.nonPickable = true;

  // Tag coach doors vs body so clicking any door smoothly opens/closes all 4 coach doors!
  rig.root.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    let cur: THREE.Object3D | null = child;
    let isDoor = false;
    while (cur && cur !== rig.root) {
      if (
        cur.name === 'FrontRightDoor' ||
        cur.name === 'FrontLeftDoor' ||
        cur.name === 'RearRightDoor' ||
        cur.name === 'RearLeftDoor'
      ) {
        isDoor = true;
        break;
      }
      cur = cur.parent;
    }
    child.userData.frictionSubPart = isDoor ? 'car-door' : 'car-body';
  });

  wrapper.add(rig.root);

  // Pull-back spring visual bar behind rear bumper (-X in car space), hidden unless winding
  const pullBarGroup = new THREE.Group();
  pullBarGroup.name = 'pullback_indicator';
  pullBarGroup.visible = false;
  pullBarGroup.position.set(-0.155, 0.006, 0);

  const trackBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.022),
    new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  trackBg.rotation.x = -Math.PI / 2;
  trackBg.position.x = -0.07;
  trackBg.raycast = () => {};
  pullBarGroup.add(trackBg);

  const pullBarMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.6,
    roughness: 0.35,
    metalness: 0.2,
  });
  const pullBarFill = new THREE.Mesh(
    new THREE.BoxGeometry(0.132, 0.004, 0.014),
    pullBarMat,
  );
  pullBarFill.position.set(-0.004, 0.003, 0);
  pullBarFill.raycast = () => {};
  pullBarGroup.add(pullBarFill);

  wrapper.add(pullBarGroup);

  const rt: RollsRoyceRuntimeData = {
    rig,
    doorsOpen: false,
    doorProgress: 0,
    pullbackRatio: 0,
    windingActive: false,
    velocityForward: 0,
    lastRollDistanceCm: 0,
    lastSpeedCmps: 0,
    rolling: false,
    pullBarGroup,
    pullBarFill,
    pullBarMat,
  };
  wrapper.userData.carRuntime = rt;
  return wrapper;
}

export function applyFrictionToolState(
  instanceRoot: THREE.Object3D,
  instance: SceneInstance,
): void {
  let woodRt: WoodBlockRuntimeData | null = null;
  let carRt: RollsRoyceRuntimeData | null = null;

  instanceRoot.traverse((child) => {
    if (!woodRt && child.userData?.woodRuntime) {
      woodRt = child.userData.woodRuntime as WoodBlockRuntimeData;
    }
    if (!carRt && child.userData?.carRuntime) {
      carRt = child.userData.carRuntime as RollsRoyceRuntimeData;
    }
  });

  if (woodRt) {
    const rt = woodRt as WoodBlockRuntimeData;
    rt.onEdge = Boolean(instance.instanceState.woodOnEdge);
  }
  if (carRt) {
    const rt = carRt as RollsRoyceRuntimeData;
    rt.doorsOpen = Boolean(instance.instanceState.carDoorsOpen);
  }
}

export function getWoodBlockRuntime(
  instanceRoot: THREE.Object3D,
): WoodBlockRuntimeData | null {
  let found: WoodBlockRuntimeData | null = null;
  instanceRoot.traverse((child) => {
    if (!found && child.userData?.woodRuntime) {
      found = child.userData.woodRuntime as WoodBlockRuntimeData;
    }
  });
  return found;
}

export function getRollsRoyceRuntime(
  instanceRoot: THREE.Object3D,
): RollsRoyceRuntimeData | null {
  let found: RollsRoyceRuntimeData | null = null;
  instanceRoot.traverse((child) => {
    if (!found && child.userData?.carRuntime) {
      found = child.userData.carRuntime as RollsRoyceRuntimeData;
    }
  });
  return found;
}

export function launchWoodBlockSlide(
  instanceRoot: THREE.Object3D,
  vxMps: number,
  vzMps: number,
): void {
  const rt = getWoodBlockRuntime(instanceRoot);
  if (!rt) return;
  const maxSpeed = 0.65;
  const mag = Math.hypot(vxMps, vzMps);
  const scale = mag > maxSpeed ? maxSpeed / mag : 1;
  rt.velocityX = vxMps * scale;
  rt.velocityZ = vzMps * scale;
  rt.lastSlideDistanceCm = 0;
  rt.sliding = mag > 0.04;
}

export function launchRollsRoycePullback(
  instanceRoot: THREE.Object3D,
  pullbackRatio: number,
): void {
  const rt = getRollsRoyceRuntime(instanceRoot);
  if (!rt) return;
  const clamped = THREE.MathUtils.clamp(pullbackRatio, 0, 1);
  rt.windingActive = false;
  rt.pullbackRatio = 0;
  rt.pullBarGroup.visible = false;
  if (clamped >= 0.06) {
    rt.velocityForward = clamped * CAR_MAX_LAUNCH_SPEED_MPS;
    rt.lastRollDistanceCm = 0;
    rt.rolling = true;
  }
}

export function updateRollsRoyceWindupVisual(
  instanceRoot: THREE.Object3D,
  pullbackRatio: number,
  active: boolean,
): void {
  const rt = getRollsRoyceRuntime(instanceRoot);
  if (!rt) return;
  const ratio = THREE.MathUtils.clamp(pullbackRatio, 0, 1);
  rt.windingActive = active;
  rt.pullbackRatio = ratio;
  rt.pullBarGroup.visible = active && ratio > 0.02;
  if (rt.pullBarGroup.visible) {
    const fillLen = Math.max(0.01, ratio * 0.132);
    rt.pullBarFill.scale.x = fillLen / 0.132;
    rt.pullBarFill.position.x = -fillLen * 0.5 - 0.004;
    if (ratio > 0.72) {
      rt.pullBarMat.color.setHex(0xef4444);
      rt.pullBarMat.emissive.setHex(0xdc2626);
    } else if (ratio > 0.35) {
      rt.pullBarMat.color.setHex(0xf59e0b);
      rt.pullBarMat.emissive.setHex(0xd97706);
    } else {
      rt.pullBarMat.color.setHex(0x10b981);
      rt.pullBarMat.emissive.setHex(0x059669);
    }
  }
}

/**
 * Launch model car with direct hand-push velocity (positive = forward, negative = reverse).
 */
export function launchRollsRoyceVelocity(
  instanceRoot: THREE.Object3D,
  forwardSpeedMps: number,
): void {
  const rt = getRollsRoyceRuntime(instanceRoot);
  if (!rt) return;
  rt.windingActive = false;
  rt.pullbackRatio = 0;
  rt.pullBarGroup.visible = false;
  const clamped = THREE.MathUtils.clamp(
    forwardSpeedMps,
    -CAR_MAX_LAUNCH_SPEED_MPS,
    CAR_MAX_LAUNCH_SPEED_MPS,
  );
  if (Math.abs(clamped) >= 0.06) {
    rt.velocityForward = clamped;
    rt.lastRollDistanceCm = 0;
    rt.rolling = true;
  }
}

/**
 * Immediately stop model car motion and reset pullback gauge.
 */
export function stopRollsRoyce(instanceRoot: THREE.Object3D): void {
  const rt = getRollsRoyceRuntime(instanceRoot);
  if (!rt) return;
  rt.velocityForward = 0;
  rt.rolling = false;
  rt.windingActive = false;
  rt.pullbackRatio = 0;
  rt.lastSpeedCmps = 0;
  rt.pullBarGroup.visible = false;
}

// Bench bounds in OpenLab 3D world meters (keeps sliding/rolling objects safely on the lab bench)
const BENCH_LIMIT_X = 0.86;
const BENCH_LIMIT_Z = 0.36;

/**
 * Smooth 60FPS keyboard/direct steering & throttle driving on the lab bench.
 * throttle: -1..1 (S/Down = -1, W/Up = +1), steer: -1..1 (D/Right = -1, A/Left = +1).
 */
export function driveRollsRoyceStep(
  instanceRoot: THREE.Object3D,
  throttle: number,
  steer: number,
  dt: number,
): boolean {
  const rt = getRollsRoyceRuntime(instanceRoot);
  if (!rt) return false;
  const safeDt = Math.min(Math.max(dt, 0.001), 0.05);

  // Smooth steering (works even while stationary so user can aim the car effortlessly!)
  if (Math.abs(steer) > 0.01) {
    const steerSign = throttle < -0.05 ? -1 : 1;
    const turnRateRadPerSec = 2.15;
    instanceRoot.rotation.y += steer * steerSign * turnRateRadPerSec * safeDt;
  }

  // Smooth throttle acceleration along local +X
  if (Math.abs(throttle) > 0.01) {
    const targetSpeed = throttle * 0.42; // 42 cm/s comfortable lab bench cruise speed
    rt.velocityForward = THREE.MathUtils.damp(
      rt.velocityForward,
      targetSpeed,
      8.5,
      safeDt,
    );
    rt.rolling = true;
    rt.windingActive = false;
    rt.pullBarGroup.visible = false;
  }

  return Math.abs(throttle) > 0.01 || Math.abs(steer) > 0.01;
}

/**
 * Per-frame 60FPS update for all Friction tools (`friction-wood-block`, `rolls-royce-phantom`)
 * on the OpenLab 3D bench.
 */
export function stepFrictionToolsWorld(
  entries: Array<{
    instanceId: string;
    archetype: string;
    group: THREE.Object3D;
    isBeingDragged: boolean;
  }>,
  dt: number,
  onPersistPosition?: (instanceId: string, pos: [number, number, number]) => void,
): void {
  const safeDt = Math.min(Math.max(dt, 0.001), 0.05);

  for (const entry of entries) {
    if (entry.archetype === 'friction-wood-block') {
      const rt = getWoodBlockRuntime(entry.group);
      if (!rt) continue;

      // Smooth 90° tilt animation between flat (12×6 = 72 cm²) and edge (12×3 = 36 cm²)
      const targetTilt = rt.onEdge ? Math.PI / 2 : 0;
      if (Math.abs(rt.tiltAngleRad - targetTilt) > 0.0005) {
        rt.tiltAngleRad = THREE.MathUtils.damp(
          rt.tiltAngleRad,
          targetTilt,
          12,
          safeDt,
        );
        if (Math.abs(rt.tiltAngleRad - targetTilt) <= 0.001) {
          rt.tiltAngleRad = targetTilt;
        }
        rt.rig.setTiltAngle(rt.tiltAngleRad);
      }

      // Sliding friction deceleration (38 cm/s² = 0.38 m/s²)
      if (rt.sliding && !entry.isBeingDragged) {
        const speed = Math.hypot(rt.velocityX, rt.velocityZ);
        if (speed <= 0.005) {
          rt.velocityX = 0;
          rt.velocityZ = 0;
          rt.sliding = false;
          rt.lastSpeedCmps = 0;
          onPersistPosition?.(entry.instanceId, [
            entry.group.position.x,
            entry.group.position.y,
            entry.group.position.z,
          ]);
        } else {
          const decelStep = WOOD_SLIDE_DECEL_MPS2 * safeDt;
          const nextSpeed = Math.max(0, speed - decelStep);
          const ratio = nextSpeed / speed;
          const avgSpeed = (speed + nextSpeed) * 0.5;
          const dirX = rt.velocityX / speed;
          const dirZ = rt.velocityZ / speed;

          const nextX = entry.group.position.x + dirX * avgSpeed * safeDt;
          const nextZ = entry.group.position.z + dirZ * avgSpeed * safeDt;

          const clampedX = THREE.MathUtils.clamp(nextX, -BENCH_LIMIT_X, BENCH_LIMIT_X);
          const clampedZ = THREE.MathUtils.clamp(nextZ, -BENCH_LIMIT_Z, BENCH_LIMIT_Z);
          const movedM = Math.hypot(
            clampedX - entry.group.position.x,
            clampedZ - entry.group.position.z,
          );
          entry.group.position.x = clampedX;
          entry.group.position.z = clampedZ;
          rt.lastSlideDistanceCm += movedM * 100;

          if (clampedX !== nextX || clampedZ !== nextZ || nextSpeed <= 0.005) {
            rt.velocityX = 0;
            rt.velocityZ = 0;
            rt.sliding = false;
            rt.lastSpeedCmps = 0;
            onPersistPosition?.(entry.instanceId, [
              entry.group.position.x,
              entry.group.position.y,
              entry.group.position.z,
            ]);
          } else {
            rt.velocityX *= ratio;
            rt.velocityZ *= ratio;
            rt.lastSpeedCmps = nextSpeed * 100;
          }
        }
      } else if (entry.isBeingDragged) {
        rt.velocityX = 0;
        rt.velocityZ = 0;
        rt.sliding = false;
        rt.lastSpeedCmps = 0;
      }

      frictionTelemetryMap.set(entry.instanceId, {
        archetype: 'friction-wood-block',
        woodOnEdge: rt.onEdge,
        contactAreaCm2: rt.onEdge ? 36 : 72,
        isMoving: rt.sliding,
        speedCmps: rt.lastSpeedCmps,
        distanceCm: rt.lastSlideDistanceCm,
      });
    } else if (entry.archetype === 'rolls-royce-phantom') {
      const rt = getRollsRoyceRuntime(entry.group);
      if (!rt) continue;

      // Smooth 4-door coach opening/closing animation
      const targetDoor = rt.doorsOpen ? 1 : 0;
      if (Math.abs(rt.doorProgress - targetDoor) > 0.0005) {
        rt.doorProgress = THREE.MathUtils.damp(
          rt.doorProgress,
          targetDoor,
          9,
          safeDt,
        );
        if (Math.abs(rt.doorProgress - targetDoor) <= 0.001) {
          rt.doorProgress = targetDoor;
        }
        rt.rig.setDoorOpenProgress(rt.doorProgress);
      }

      // Low rolling-friction glide (6.4 cm/s² = 0.064 m/s²) along car's local +X forward direction
      if (rt.rolling && !entry.isBeingDragged && !rt.windingActive) {
        const speed = rt.velocityForward;
        if (Math.abs(speed) <= 0.004) {
          rt.velocityForward = 0;
          rt.rolling = false;
          rt.lastSpeedCmps = 0;
          onPersistPosition?.(entry.instanceId, [
            entry.group.position.x,
            entry.group.position.y,
            entry.group.position.z,
          ]);
        } else {
          const sign = Math.sign(speed);
          const nextMag = Math.max(0, Math.abs(speed) - CAR_ROLL_DECEL_MPS2 * safeDt);
          const avgMag = (Math.abs(speed) + nextMag) * 0.5;
          const stepDistM = sign * avgMag * safeDt;

          // Car local +X in world XZ plane: (cos(rotY), -sin(rotY))
          const yaw = entry.group.rotation.y;
          const fwdX = Math.cos(yaw);
          const fwdZ = -Math.sin(yaw);

          const nextX = entry.group.position.x + fwdX * stepDistM;
          const nextZ = entry.group.position.z + fwdZ * stepDistM;

          const clampedX = THREE.MathUtils.clamp(nextX, -BENCH_LIMIT_X, BENCH_LIMIT_X);
          const clampedZ = THREE.MathUtils.clamp(nextZ, -BENCH_LIMIT_Z, BENCH_LIMIT_Z);
          const actualDistM = Math.hypot(
            clampedX - entry.group.position.x,
            clampedZ - entry.group.position.z,
          );

          entry.group.position.x = clampedX;
          entry.group.position.z = clampedZ;

          // Spin all 4 wheels matching travel distance (model space is in cm)
          rt.rig.spinWheelsByDeltaX(sign * actualDistM * 100);
          rt.lastRollDistanceCm += actualDistM * 100;

          if (clampedX !== nextX || clampedZ !== nextZ || nextMag <= 0.004) {
            rt.velocityForward = 0;
            rt.rolling = false;
            rt.lastSpeedCmps = 0;
            onPersistPosition?.(entry.instanceId, [
              entry.group.position.x,
              entry.group.position.y,
              entry.group.position.z,
            ]);
          } else {
            rt.velocityForward = sign * nextMag;
            rt.lastSpeedCmps = nextMag * 100;
          }
        }
      } else if (entry.isBeingDragged && !rt.windingActive) {
        rt.velocityForward = 0;
        rt.rolling = false;
        rt.lastSpeedCmps = 0;
      }

      frictionTelemetryMap.set(entry.instanceId, {
        archetype: 'rolls-royce-phantom',
        doorsOpen: rt.doorsOpen,
        pullbackPct: Math.round(rt.pullbackRatio * 100),
        isMoving: rt.rolling,
        speedCmps: rt.lastSpeedCmps,
        distanceCm: rt.lastRollDistanceCm,
      });
    }
  }
}
