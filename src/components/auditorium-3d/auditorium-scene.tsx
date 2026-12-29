"use client";

import { Canvas, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AuditoriumArchitecture } from "@/components/auditorium-3d/auditorium-architecture";
import { createSeatSharedResources } from "@/components/auditorium-3d/auditorium-geometries";
import { CameraRig } from "@/components/auditorium-3d/camera-rig";
import { CinemaScreenMesh } from "@/components/auditorium-3d/cinema-screen-mesh";
import { CinemaSeatMesh } from "@/components/auditorium-3d/cinema-seat-mesh";
import {
  useIsMobileDevice,
  usePrefersReducedMotion,
} from "@/lib/use-client-capabilities";
import type {
  AuditoriumConfig,
  CameraPreset,
  Movie,
  ScreenPreviewMode,
  SeatRuntimeState,
} from "@/types/cinema";

interface AuditoriumSceneProps {
  config: AuditoriumConfig;
  seats: SeatRuntimeState[];
  movie: Movie;
  selectedSeatIds: string[];
  hoveredSeatId: string | null;
  activePreviewSeatId: string | null;
  cameraPreset: CameraPreset;
  cameraResetNonce: number;
  screenPreviewMode: ScreenPreviewMode;
  isScreenVideoPlaying: boolean;
  isGazeLocked: boolean;
  accentHex: string;
  goldHex: string;
  onHoverSeat: (seatId: string | null) => void;
  onSelectSeat: (seatId: string) => void;
}

function ProjectionBeam({
  config,
  isSeatView,
  isPlaying,
}: {
  config: AuditoriumConfig;
  isSeatView: boolean;
  isPlaying: boolean;
}) {
  const beamLength = config.length - 3.6;
  const boothY = config.ceilingHeight - 2.1;
  const boothZ = config.screenZ + config.length - 1.3;
  const targetY = config.screenCenterY;
  const targetZ = config.screenZ + 0.5;

  const midY = (boothY + targetY) / 2;
  const midZ = (boothZ + targetZ) / 2;
  const pitch = Math.atan2(boothY - targetY, boothZ - targetZ);

  return (
    <mesh position={[0, midY, midZ]} rotation={[Math.PI / 2 - pitch, 0, 0]}>
      <coneGeometry args={[config.screenWidth * 0.42, beamLength, 24, 1, true]} />
      <meshBasicMaterial
        color="#E6F0FF"
        transparent
        opacity={isSeatView && isPlaying ? 0.018 : 0.014}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function SceneInvalidator({
  deps,
}: {
  deps: readonly unknown[];
}) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate, deps]);
  return null;
}

export default function AuditoriumScene({
  config,
  seats,
  movie,
  selectedSeatIds,
  hoveredSeatId,
  activePreviewSeatId,
  cameraPreset,
  cameraResetNonce,
  screenPreviewMode,
  isScreenVideoPlaying,
  isGazeLocked,
  accentHex,
  goldHex,
  onHoverSeat,
  onSelectSeat,
}: AuditoriumSceneProps) {
  const isMobile = useIsMobileDevice();
  const reducedMotion = usePrefersReducedMotion();

  const resources = useMemo(
    () => createSeatSharedResources(accentHex, goldHex),
    [accentHex, goldHex],
  );

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);

  const activePreviewSeat = useMemo(
    () =>
      activePreviewSeatId
        ? seats.find((s) => s.id === activePreviewSeatId) ?? null
        : null,
    [seats, activePreviewSeatId],
  );

  const invalidationDeps = useMemo(
    () => [
      config,
      seats,
      movie.id,
      selectedSeatIds,
      hoveredSeatId,
      activePreviewSeatId,
      cameraPreset,
      screenPreviewMode,
      isScreenVideoPlaying,
      accentHex,
      goldHex,
    ],
    [
      config,
      seats,
      movie.id,
      selectedSeatIds,
      hoveredSeatId,
      activePreviewSeatId,
      cameraPreset,
      screenPreviewMode,
      isScreenVideoPlaying,
      accentHex,
      goldHex,
    ],
  );

  const isMovieMode =
    cameraPreset === "seat" &&
    screenPreviewMode === "trailer" &&
    isScreenVideoPlaying;

  return (
    <Canvas
      shadows={!isMobile}
      frameloop="demand"
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [8.0, 6.4, 9.4], fov: 48, near: 0.1, far: 80 }}
      gl={{
        antialias: !isMobile,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onPointerMissed={() => onHoverSeat(null)}
    >
      <SceneInvalidator deps={invalidationDeps} />
      <color attach="background" args={["#07070A"]} />
      <fog attach="fog" args={["#07070A", 18, 38]} />

      {/* Budgeted cinematic lighting (dims automatically in seat movie mode) */}
      <ambientLight intensity={isMovieMode ? 0.16 : 0.48} color="#B8B8CE" />
      <hemisphereLight args={["#C4CCE0", "#2A181B", isMovieMode ? 0.18 : 0.52]} />
      <directionalLight
        position={[3, 10, 6]}
        intensity={isMovieMode ? 0.24 : 0.95}
        color="#FFE7C4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
      />
      {/* Warm architectural fill from left & right walls */}
      <pointLight position={[-8.4, 4.4, -1]} color="#F2A84B" intensity={isMovieMode ? 3.2 : 12} distance={18} decay={1.8} />
      <pointLight position={[8.4, 4.4, -1]} color="#F2A84B" intensity={isMovieMode ? 3.2 : 12} distance={18} decay={1.8} />
      <pointLight position={[0, 6.8, 5.5]} color="#C81E2B" intensity={isMovieMode ? 1.8 : 5} distance={16} decay={2} />

      <AuditoriumArchitecture config={config} accentHex={accentHex} isMovieMode={isMovieMode} />
      <CinemaScreenMesh
        config={config}
        movie={movie}
        previewMode={screenPreviewMode}
        isPlaying={isScreenVideoPlaying && !reducedMotion}
        isSeatView={cameraPreset === "seat"}
      />
      <ProjectionBeam
        config={config}
        isSeatView={cameraPreset === "seat"}
        isPlaying={isScreenVideoPlaying && screenPreviewMode === "trailer"}
      />

      {/* Interactive 3D seats */}
      <group>
        {seats.map((seat) => (
          <CinemaSeatMesh
            key={seat.id}
            seat={seat}
            isSelected={selectedSet.has(seat.id)}
            isHovered={hoveredSeatId === seat.id}
            isActivePreview={activePreviewSeatId === seat.id}
            isMovieMode={isMovieMode}
            resources={resources}
            onHover={onHoverSeat}
            onSelect={onSelectSeat}
          />
        ))}
      </group>

      <CameraRig
        config={config}
        preset={cameraPreset}
        activeSeat={activePreviewSeat}
        resetNonce={cameraResetNonce}
        isGazeLocked={isGazeLocked}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
