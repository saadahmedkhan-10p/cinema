"use client";

import type { ThreeEvent } from "@react-three/fiber";
import React, { useMemo } from "react";
import type { SeatSharedResources } from "@/components/auditorium-3d/auditorium-geometries";
import type { SeatRuntimeState } from "@/types/cinema";

interface CinemaSeatMeshProps {
  seat: SeatRuntimeState;
  isSelected: boolean;
  isHovered: boolean;
  isActivePreview: boolean;
  isMovieMode?: boolean;
  resources: SeatSharedResources;
  onHover: (seatId: string | null) => void;
  onSelect: (seatId: string) => void;
}

export const CinemaSeatMesh = React.memo(function CinemaSeatMesh({
  seat,
  isSelected,
  isHovered,
  isActivePreview,
  isMovieMode = false,
  resources,
  onHover,
  onSelect,
}: CinemaSeatMeshProps) {
  const isInteractive = seat.status === "available";
  const isVip = seat.category === "vip";

  const bodyMaterial = useMemo(() => {
    if (isSelected) return resources.matSelected;
    if (seat.status === "occupied") return resources.matOccupied;
    if (seat.status === "unavailable") return resources.matUnavailable;
    if (seat.category === "vip") return resources.matVipAvailable;
    if (seat.category === "premium") return resources.matPremiumAvailable;
    return resources.matStandardAvailable;
  }, [isSelected, seat.status, seat.category, resources]);

  const indicatorMaterial = useMemo(() => {
    if (isSelected) return resources.indSelected;
    if (seat.status === "occupied") return resources.indOccupied;
    if (seat.status === "unavailable") return resources.indUnavailable;
    if (seat.category === "vip") return resources.indVip;
    if (seat.category === "premium") return resources.indPremium;
    return resources.indAvailable;
  }, [isSelected, seat.status, seat.category, resources]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(seat.id);
    if (typeof document !== "undefined") {
      document.body.style.cursor = isInteractive ? "pointer" : "not-allowed";
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(null);
    if (typeof document !== "undefined") {
      document.body.style.cursor = "auto";
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isInteractive) return;
    onSelect(seat.id);
  };

  const hoverScale = isHovered && isInteractive ? 1.045 : isActivePreview ? 1.025 : 1;
  const seatWidthScale = isVip ? 1.12 : 1;

  return (
    <group
      position={seat.position}
      scale={[hoverScale * seatWidthScale, hoverScale, hoverScale]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Pedestal base */}
      <mesh
        geometry={resources.pedestalGeo}
        material={resources.matFrameDark}
        position={[0, 0.13, 0]}
      />

      {/* Sculpted seat cushion */}
      <mesh
        geometry={resources.cushionGeo}
        material={bodyMaterial}
        position={[0, 0.31, -0.04]}
        castShadow
        receiveShadow
      />

      {/* Contoured backrest (angled slightly back toward +Z) */}
      <mesh
        geometry={resources.backrestGeo}
        material={bodyMaterial}
        position={[0, 0.59, 0.21]}
        rotation={[-0.18, 0, 0]}
        castShadow
        receiveShadow
      />

      {/* Plush headrest */}
      <mesh
        geometry={resources.headrestGeo}
        material={bodyMaterial}
        position={[0, 0.89, 0.265]}
        rotation={[-0.12, 0, 0]}
      />

      {/* VIP gold headrest trim bar */}
      {isVip && (
        <mesh
          geometry={resources.vipTrimGeo}
          material={resources.matBrassTrim}
          position={[0, 0.79, 0.24]}
          rotation={[-0.12, 0, 0]}
        />
      )}

      {/* VIP extended footrest */}
      {isVip && (
        <mesh
          geometry={resources.vipFootrestGeo}
          material={bodyMaterial}
          position={[0, 0.22, -0.34]}
          rotation={[0.25, 0, 0]}
        />
      )}

      {/* Left & Right armrests + cupholder ring */}
      <mesh
        geometry={resources.armrestGeo}
        material={resources.matFrameDark}
        position={[-0.31, 0.45, 0.0]}
      />
      <mesh
        geometry={resources.armrestGeo}
        material={resources.matFrameDark}
        position={[0.31, 0.45, 0.0]}
      />
      <mesh
        geometry={resources.cupholderGeo}
        material={isVip || isSelected ? resources.matBrassTrim : resources.matFrameDark}
        position={[0.31, 0.495, -0.18]}
      />

      {/* Top availability / selection crest indicator (hidden in dark movie mode) */}
      {seat.status !== "unavailable" && !isMovieMode && (
        <mesh
          geometry={resources.indicatorStripGeo}
          material={indicatorMaterial}
          position={[0, 0.99, 0.27]}
          rotation={[-0.12, 0, 0]}
        />
      )}

      {/* Seated viewer silhouette on occupied seats for realistic POV depth */}
      {seat.status === "occupied" && !isActivePreview && (
        <group
          position={[
            0,
            0.08 + ((seat.rowIndex * 7 + seat.colIndex * 13) % 5 - 2) * 0.016,
            0.03,
          ]}
          rotation={[0, ((seat.colIndex % 3) - 1) * 0.07, 0]}
        >
          <mesh
            geometry={resources.viewerTorsoGeo}
            material={resources.matViewerSilhouette}
            position={[0, 0.62, 0.04]}
            rotation={[-0.1, 0, 0]}
            castShadow
          />
          <mesh
            geometry={resources.viewerNeckGeo}
            material={resources.matViewerSilhouette}
            position={[0, 0.87, 0.03]}
          />
          <mesh
            geometry={resources.viewerHeadGeo}
            material={resources.matViewerSilhouette}
            position={[0, 1.03, 0.025]}
            scale={[0.92, 1.08, 0.98]}
            castShadow
          />
        </group>
      )}
    </group>
  );
});
