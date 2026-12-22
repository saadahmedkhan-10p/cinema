"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type {
  AuditoriumConfig,
  CameraPreset,
  SeatRuntimeState,
} from "@/types/cinema";

interface CameraRigProps {
  config: AuditoriumConfig;
  preset: CameraPreset;
  activeSeat: SeatRuntimeState | null;
  resetNonce: number;
  reducedMotion?: boolean;
}

const HEAD_PIVOT_DISTANCE = 0.22;

function stepCameraTransition(
  camera: THREE.Camera,
  controls: OrbitControlsImpl,
  targetPos: THREE.Vector3,
  targetLook: THREE.Vector3,
  targetFov: number,
  delta: number,
  immediate: boolean,
): boolean {
  const factor = immediate ? 1 : 1 - Math.exp(-5.4 * Math.min(delta, 0.05));
  camera.position.lerp(targetPos, factor);
  controls.target.lerp(targetLook, factor);

  if (camera instanceof THREE.PerspectiveCamera) {
    const fovDiff = Math.abs(camera.fov - targetFov);
    if (fovDiff > 0.05) {
      camera.fov = immediate
        ? targetFov
        : THREE.MathUtils.lerp(camera.fov, targetFov, factor);
      camera.updateProjectionMatrix();
    }
  }

  controls.update();

  const posDist = camera.position.distanceTo(targetPos);
  const tgtDist = controls.target.distanceTo(targetLook);

  if (immediate || (posDist < 0.015 && tgtDist < 0.015)) {
    camera.position.copy(targetPos);
    controls.target.copy(targetLook);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
    controls.update();
    return true;
  }

  return false;
}

export function CameraRig({
  config,
  preset,
  activeSeat,
  resetNonce,
  reducedMotion = false,
}: CameraRigProps) {
  const invalidate = useThree((s) => s.invalidate);
  const size = useThree((s) => s.size);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const desiredPosition = useRef(new THREE.Vector3(8.0, 6.4, 9.4));
  const desiredTarget = useRef(
    new THREE.Vector3(0, config.screenCenterY * 0.65, -2.2),
  );
  const desiredFov = useRef(48);
  const isTransitioning = useRef(true);

  useEffect(() => {
    const screenTargetY = config.screenCenterY;
    const screenTargetZ = config.screenZ;
    const aspect = Math.max(0.75, size.width / Math.max(1, size.height));

    if (preset === "seat" && activeSeat) {
      const [ex, ey, ez] = activeSeat.eyePosition;
      const eyeVec = new THREE.Vector3(ex, ey, ez);

      // Frame the full screen height (+ bottom stage/masking margin) without clipping
      const dz = Math.max(2.0, ez - screenTargetZ);
      const bottomEdgeY = screenTargetY - config.screenHeight / 2 - 0.55;
      const topEdgeY = screenTargetY + config.screenHeight / 2 + 0.45;
      const bottomAngle = Math.atan2(bottomEdgeY - ey, dz);
      const topAngle = Math.atan2(topEdgeY - ey, dz);
      const midAngle = (bottomAngle + topAngle) / 2;
      const aimY = ey + Math.tan(midAngle) * dz;

      const vertSpanDeg = ((topAngle - bottomAngle) * 180) / Math.PI;
      // Ensure comfortable breathing room vertically and horizontally across desktop & mobile
      const horizSpanRad = (activeSeat.screenFovDeg * Math.PI) / 180;
      const neededVertForHorizDeg =
        ((2 * Math.atan(Math.tan(horizSpanRad / 2) / aspect)) * 180) / Math.PI;
      const computedFov = Math.min(
        74,
        Math.max(60, vertSpanDeg + 14, neededVertForHorizDeg + 10),
      );

      const screenCenter = new THREE.Vector3(0, aimY, screenTargetZ);
      const dirToScreen = screenCenter.clone().sub(eyeVec).normalize();

      desiredPosition.current.copy(eyeVec);
      desiredTarget.current
        .copy(eyeVec)
        .addScaledVector(dirToScreen, HEAD_PIVOT_DISTANCE);
      desiredFov.current = computedFov;
    } else if (preset === "front") {
      desiredPosition.current.set(0, 2.1, -2.0);
      desiredTarget.current.set(0, screenTargetY, screenTargetZ);
      desiredFov.current = 54;
    } else if (preset === "center") {
      desiredPosition.current.set(0, 3.8, 2.4);
      desiredTarget.current.set(0, screenTargetY - 0.1, screenTargetZ);
      desiredFov.current = 52;
    } else if (preset === "rear") {
      desiredPosition.current.set(0, 5.8, 8.6);
      desiredTarget.current.set(0, screenTargetY - 0.25, screenTargetZ + 1.5);
      desiredFov.current = 50;
    } else {
      desiredPosition.current.set(8.0, 6.4, 9.4);
      desiredTarget.current.set(0, 3.0, -2.2);
      desiredFov.current = 48;
    }

    isTransitioning.current = true;
    invalidate();
  }, [preset, activeSeat, config, resetNonce, size.width, size.height, invalidate]);

  useFrame((state, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;

    const completed = stepCameraTransition(
      state.camera,
      controlsRef.current,
      desiredPosition.current,
      desiredTarget.current,
      desiredFov.current,
      delta,
      reducedMotion,
    );

    if (completed) {
      isTransitioning.current = false;
    } else {
      invalidate();
    }
  });

  const isSeatView = preset === "seat" && Boolean(activeSeat);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      enableZoom={!isSeatView}
      enablePan={!isSeatView}
      rotateSpeed={isSeatView ? 0.35 : 0.7}
      minDistance={isSeatView ? HEAD_PIVOT_DISTANCE : 3.2}
      maxDistance={isSeatView ? HEAD_PIVOT_DISTANCE : 15.2}
      minPolarAngle={isSeatView ? Math.PI * 0.38 : 0.25}
      maxPolarAngle={isSeatView ? Math.PI * 0.62 : Math.PI * 0.48}
      minAzimuthAngle={isSeatView ? -0.68 : -Math.PI * 0.65}
      maxAzimuthAngle={isSeatView ? 0.68 : Math.PI * 0.65}
      onStart={() => {
        isTransitioning.current = false;
      }}
      onChange={() => {
        invalidate();
      }}
    />
  );
}
