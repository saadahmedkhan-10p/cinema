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
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const desiredPosition = useRef(new THREE.Vector3(7.8, 5.4, 8.6));
  const desiredTarget = useRef(
    new THREE.Vector3(0, config.screenCenterY * 0.65, -2.5),
  );
  const desiredFov = useRef(46);
  const isTransitioning = useRef(true);

  useEffect(() => {
    const screenTargetY = config.screenCenterY;
    const screenTargetZ = config.screenZ;

    if (preset === "seat" && activeSeat) {
      const [ex, ey, ez] = activeSeat.eyePosition;
      const eyeVec = new THREE.Vector3(ex, ey, ez);
      const screenCenter = new THREE.Vector3(0, screenTargetY - 0.1, screenTargetZ);
      const dirToScreen = screenCenter.clone().sub(eyeVec).normalize();

      desiredPosition.current.copy(eyeVec);
      desiredTarget.current
        .copy(eyeVec)
        .addScaledVector(dirToScreen, HEAD_PIVOT_DISTANCE);
      desiredFov.current = 58;
    } else if (preset === "front") {
      desiredPosition.current.set(0, 1.85, -2.4);
      desiredTarget.current.set(0, screenTargetY, screenTargetZ);
      desiredFov.current = 48;
    } else if (preset === "center") {
      desiredPosition.current.set(0, 3.2, 2.2);
      desiredTarget.current.set(0, screenTargetY - 0.2, screenTargetZ);
      desiredFov.current = 48;
    } else if (preset === "rear") {
      desiredPosition.current.set(0, 5.2, 7.6);
      desiredTarget.current.set(0, screenTargetY - 0.4, screenTargetZ + 1.5);
      desiredFov.current = 46;
    } else {
      desiredPosition.current.set(7.8, 5.4, 8.6);
      desiredTarget.current.set(0, 2.2, -2.8);
      desiredFov.current = 46;
    }

    isTransitioning.current = true;
    invalidate();
  }, [preset, activeSeat, config, resetNonce, invalidate]);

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
