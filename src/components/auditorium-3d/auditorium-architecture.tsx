"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { computeSeatX } from "@/lib/auditorium-math";
import type { AuditoriumConfig } from "@/types/cinema";

interface AuditoriumArchitectureProps {
  config: AuditoriumConfig;
  accentHex?: string;
  isMovieMode?: boolean;
}

function createRowBadgeTexture(label: string, isVip: boolean): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0B0B0F";
  ctx.fillRect(0, 0, 64, 64);

  ctx.strokeStyle = isVip ? "#D4AF37" : "rgba(232, 184, 88, 0.72)";
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 56, 56);

  ctx.fillStyle = isVip ? "#FBE08E" : "#F4F4F6";
  ctx.font = "700 34px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 32, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createExitSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 48;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#180406";
  ctx.fillRect(0, 0, 128, 48);

  ctx.strokeStyle = "#FF3344";
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, 122, 42);

  ctx.fillStyle = "#FF4D5A";
  ctx.font = "700 26px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EXIT", 64, 25);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function AuditoriumArchitecture({
  config,
  accentHex = "#C81E2B",
  isMovieMode = false,
}: AuditoriumArchitectureProps) {
  const aislePositions = useMemo(() => {
    const firstRow = config.rows[0];
    if (!firstRow) return [];
    return config.aisleAfterColumns.map((colAfter) => {
      const leftSeatX = computeSeatX(
        colAfter,
        firstRow.seatCount,
        config.seatSpacing,
        config.aisleWidth,
        config.aisleAfterColumns,
      );
      const rightSeatX = computeSeatX(
        colAfter + 1,
        firstRow.seatCount,
        config.seatSpacing,
        config.aisleWidth,
        config.aisleAfterColumns,
      );
      return (leftSeatX + rightSeatX) / 2;
    });
  }, [config]);

  const rowBadgeTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    for (const rowCfg of config.rows) {
      const tex = createRowBadgeTexture(
        rowCfg.rowLabel,
        rowCfg.category === "vip",
      );
      if (tex) map.set(rowCfg.rowLabel, tex);
    }
    return map;
  }, [config.rows]);

  const exitSignTexture = useMemo(() => createExitSignTexture(), []);

  useEffect(() => {
    return () => {
      rowBadgeTextures.forEach((tex) => tex.dispose());
      exitSignTexture?.dispose();
    };
  }, [rowBadgeTextures, exitSignTexture]);

  const sconceZPositions = useMemo(() => [-6.5, -2.5, 1.5, 5.5], []);
  const speakerZPositions = useMemo(() => [-5.0, -0.8, 3.4, 7.2], []);
  const totalRoomLength = config.length;
  const roomCenterZ = config.screenZ + totalRoomLength / 2 - 1.0;

  return (
    <group>
      {/* Front orchestra flat floor */}
      <mesh position={[0, -0.08, -8.2]} receiveShadow>
        <boxGeometry args={[config.width, 0.16, 7.6]} />
        <meshStandardMaterial color="#0A0A0E" roughness={0.92} />
      </mesh>

      {/* Stage / screen apron + center acoustic sub grille */}
      <mesh position={[0, 0.36, config.screenZ + 0.85]} receiveShadow>
        <boxGeometry args={[config.screenWidth + 1.8, 0.72, 1.5]} />
        <meshStandardMaterial color="#121116" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.38, config.screenZ + 1.61]}>
        <boxGeometry args={[config.screenWidth * 0.65, 0.42, 0.04]} />
        <meshStandardMaterial color="#08080A" roughness={0.95} />
      </mesh>
      {/* Warm stage edge accent strip */}
      <mesh position={[0, 0.73, config.screenZ + 1.58]}>
        <boxGeometry args={[config.screenWidth + 1.2, 0.028, 0.04]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#D4AF37"
          emissiveIntensity={0.9}
        />
      </mesh>

      {/* Stadium tiered risers, illuminated step nosings & 3D row badges */}
      {config.rows.map((rowCfg) => {
        const y = rowCfg.rowIndex * config.stepHeight;
        const z = config.firstRowZ + rowCfg.rowIndex * config.rowPitch;
        const riserHeight = y + 0.24;
        const badgeTex = rowBadgeTextures.get(rowCfg.rowLabel);

        return (
          <group key={rowCfg.rowLabel}>
            {/* Row carpet deck */}
            <mesh position={[0, y - riserHeight / 2, z]} receiveShadow>
              <boxGeometry
                args={[config.width - 0.6, riserHeight, config.rowPitch + 0.02]}
              />
              <meshStandardMaterial
                color={rowCfg.category === "vip" ? "#171116" : "#111116"}
                roughness={0.94}
              />
            </mesh>

            {/* Illuminated aisle step nosing strips + row letter badges */}
            {aislePositions.map((aisleX, idx) => (
              <React.Fragment key={`${rowCfg.rowLabel}-step-${idx}`}>
                <mesh
                  position={[
                    aisleX,
                    y + 0.012,
                    z - config.rowPitch / 2 + 0.04,
                  ]}
                >
                  <boxGeometry args={[config.aisleWidth - 0.28, 0.018, 0.045]} />
                  <meshStandardMaterial
                    color="#E8B858"
                    emissive="#D99B38"
                    emissiveIntensity={1.25}
                  />
                </mesh>

                {badgeTex && (
                  <mesh
                    position={[
                      aisleX + (idx === 0 ? -0.44 : 0.44),
                      y + 0.016,
                      z,
                    ]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <planeGeometry args={[0.24, 0.24]} />
                    <meshStandardMaterial
                      map={badgeTex}
                      emissiveMap={badgeTex}
                      emissive="#FFFFFF"
                      emissiveIntensity={0.65}
                      roughness={0.4}
                    />
                  </mesh>
                )}
              </React.Fragment>
            ))}
          </group>
        );
      })}

      {/* Rear walkway behind Row I */}
      <mesh
        position={[
          0,
          (config.rows.length - 1) * config.stepHeight - 0.15,
          config.firstRowZ + config.rows.length * config.rowPitch + 0.85,
        ]}
        receiveShadow
      >
        <boxGeometry args={[config.width, 0.3, 2.4]} />
        <meshStandardMaterial color="#0F0F14" roughness={0.94} />
      </mesh>

      {/* Left & Right inward-facing acoustic walls (cull cleanly when orbiting outside) */}
      <mesh
        position={[-config.width / 2, config.ceilingHeight / 2, roomCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[totalRoomLength, config.ceilingHeight]} />
        <meshStandardMaterial color="#0C0C10" roughness={0.9} />
      </mesh>
      <mesh
        position={[config.width / 2, config.ceilingHeight / 2, roomCenterZ]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[totalRoomLength, config.ceilingHeight]} />
        <meshStandardMaterial color="#0C0C10" roughness={0.9} />
      </mesh>

      {/* Rear inward-facing wall */}
      <mesh
        position={[
          0,
          config.ceilingHeight / 2,
          config.screenZ + totalRoomLength - 1.0,
        ]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[config.width, config.ceilingHeight]} />
        <meshStandardMaterial color="#0A0A0D" roughness={0.9} />
      </mesh>

      {/* Front inward-facing wall behind screen */}
      <mesh position={[0, config.ceilingHeight / 2, config.screenZ - 0.6]}>
        <planeGeometry args={[config.width, config.ceilingHeight]} />
        <meshStandardMaterial color="#070709" roughness={0.95} />
      </mesh>

      {/* Projection booth glass port at rear top */}
      <mesh
        position={[
          0,
          config.ceilingHeight - 2.1,
          config.screenZ + totalRoomLength - 1.15,
        ]}
      >
        <boxGeometry args={[2.8, 0.9, 0.08]} />
        <meshStandardMaterial
          color="#1D2230"
          emissive="#A6C8FF"
          emissiveIntensity={0.45}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>

      {/* Inward-facing acoustic ceiling */}
      <mesh
        position={[0, config.ceilingHeight, roomCenterZ]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[config.width, totalRoomLength]} />
        <meshStandardMaterial color="#070709" roughness={0.95} />
      </mesh>

      {/* Ceiling ribs & subtle warm cove accent strips */}
      {[-7, -3, 1, 5, 9].map((ribZ) => (
        <React.Fragment key={`rib-${ribZ}`}>
          <mesh position={[0, config.ceilingHeight - 0.22, ribZ]}>
            <boxGeometry args={[config.width - 0.5, 0.22, 0.35]} />
            <meshStandardMaterial color="#121218" roughness={0.85} />
          </mesh>
          <mesh position={[0, config.ceilingHeight - 0.34, ribZ]}>
            <boxGeometry args={[config.width - 4.0, 0.02, 0.06]} />
            <meshStandardMaterial
              color="#E6A145"
              emissive="#D99B38"
              emissiveIntensity={isMovieMode ? 0.14 : 0.45}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Vertical warm crimson acoustic baffles & wall sconces */}
      {sconceZPositions.map((zPos, i) => (
        <React.Fragment key={`wall-bay-${i}`}>
          {/* Left baffle & warm sconce */}
          <mesh position={[-config.width / 2 + 0.24, 4.1, zPos]}>
            <boxGeometry args={[0.14, 7.2, 1.4]} />
            <meshStandardMaterial color="#341218" roughness={0.82} />
          </mesh>
          <mesh position={[-config.width / 2 + 0.34, 4.6, zPos]}>
            <boxGeometry args={[0.07, 0.72, 0.12]} />
            <meshStandardMaterial
              color="#FFD79A"
              emissive="#E6A145"
              emissiveIntensity={isMovieMode ? 0.22 : 1.8}
            />
          </mesh>

          {/* Right baffle & warm sconce */}
          <mesh position={[config.width / 2 - 0.24, 4.1, zPos]}>
            <boxGeometry args={[0.14, 7.2, 1.4]} />
            <meshStandardMaterial color="#341218" roughness={0.82} />
          </mesh>
          <mesh position={[config.width / 2 - 0.34, 4.6, zPos]}>
            <boxGeometry args={[0.07, 0.72, 0.12]} />
            <meshStandardMaterial
              color="#FFD79A"
              emissive="#E6A145"
              emissiveIntensity={isMovieMode ? 0.22 : 1.8}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Wall-mounted cinema surround speakers */}
      {speakerZPositions.map((zPos, i) => (
        <React.Fragment key={`speaker-${i}`}>
          <group
            position={[-config.width / 2 + 0.42, 4.2, zPos]}
            rotation={[0, 0, -0.24]}
          >
            <mesh>
              <boxGeometry args={[0.28, 0.52, 0.38]} />
              <meshStandardMaterial color="#181820" roughness={0.55} metalness={0.35} />
            </mesh>
            <mesh position={[0.145, 0, 0]}>
              <boxGeometry args={[0.02, 0.42, 0.28]} />
              <meshStandardMaterial color="#3B3D4A" roughness={0.45} metalness={0.5} />
            </mesh>
          </group>
          <group
            position={[config.width / 2 - 0.42, 4.2, zPos]}
            rotation={[0, 0, 0.24]}
          >
            <mesh>
              <boxGeometry args={[0.28, 0.52, 0.38]} />
              <meshStandardMaterial color="#181820" roughness={0.55} metalness={0.35} />
            </mesh>
            <mesh position={[-0.145, 0, 0]}>
              <boxGeometry args={[0.02, 0.42, 0.28]} />
              <meshStandardMaterial color="#3B3D4A" roughness={0.45} metalness={0.5} />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* Glowing red EXIT signs flanking the front screen wall */}
      {[-(config.screenWidth / 2 + 1.05), config.screenWidth / 2 + 1.05].map(
        (exitX, idx) => (
          <group
            key={`exit-sign-${idx}`}
            position={[exitX, config.screenCenterY - 1.15, config.screenZ + 0.55]}
          >
            <mesh>
              <boxGeometry args={[0.64, 0.25, 0.07]} />
              <meshStandardMaterial color="#0A0A0D" roughness={0.5} />
            </mesh>
            {exitSignTexture && (
              <mesh position={[0, 0, 0.04]}>
                <planeGeometry args={[0.56, 0.2]} />
                <meshStandardMaterial
                  map={exitSignTexture}
                  emissiveMap={exitSignTexture}
                  emissive="#FF2A3A"
                  emissiveIntensity={1.6}
                />
              </mesh>
            )}
          </group>
        ),
      )}

      {/* Velvet side curtain drapes framing the proscenium */}
      <mesh position={[-config.width / 2 + 1.0, config.screenCenterY, config.screenZ + 0.35]}>
        <boxGeometry args={[1.6, config.screenHeight + 1.4, 0.26]} />
        <meshStandardMaterial color={accentHex} roughness={0.88} />
      </mesh>
      <mesh position={[config.width / 2 - 1.0, config.screenCenterY, config.screenZ + 0.35]}>
        <boxGeometry args={[1.6, config.screenHeight + 1.4, 0.26]} />
        <meshStandardMaterial color={accentHex} roughness={0.88} />
      </mesh>
    </group>
  );
}
