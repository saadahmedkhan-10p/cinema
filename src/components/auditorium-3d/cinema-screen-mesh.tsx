"use client";

import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { AuditoriumConfig, Movie, ScreenPreviewMode } from "@/types/cinema";

interface CinemaScreenMeshProps {
  config: AuditoriumConfig;
  movie: Movie;
  previewMode: ScreenPreviewMode;
}

/**
 * Generates a curved cylindrical cinema screen geometry so side and front seats
 * experience authentic wrap-around projection depth.
 */
function createCurvedScreenGeometry(
  width: number,
  height: number,
  curveDepth: number,
): THREE.BufferGeometry {
  const segX = 36;
  const segY = 1;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normX = x / (width / 2); // -1 .. 1
    // Parabolic curve bowing slightly away at center and curving forward at edges
    const zOffset = Math.pow(normX, 2) * curveDepth;
    pos.setZ(i, zOffset);
  }

  geo.computeVertexNormals();
  return geo;
}

function drawCalibrationTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  config: AuditoriumConfig,
) {
  ctx.fillStyle = "#0B0D12";
  ctx.fillRect(0, 0, w, h);

  // Subtle radial glow
  const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6);
  grad.addColorStop(0, "rgba(212, 175, 55, 0.14)");
  grad.addColorStop(1, "rgba(11, 13, 18, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  const step = 64;
  for (let x = 0; x <= w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Scope 2.39:1 safe frame
  ctx.strokeStyle = "rgba(212, 175, 55, 0.72)";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  // Flat 1.85:1 inner guide
  const flatW = h * 1.85;
  const flatX = (w - flatW) / 2;
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "rgba(200, 30, 43, 0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(flatX, 24, flatW, h - 48);
  ctx.setLineDash([]);

  // Center optical reticle
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 95, 0, Math.PI * 2);
  ctx.moveTo(w / 2 - 140, h / 2);
  ctx.lineTo(w / 2 + 140, h / 2);
  ctx.moveTo(w / 2, h / 2 - 140);
  ctx.lineTo(w / 2, h / 2 + 140);
  ctx.stroke();

  ctx.fillStyle = "#E8CC75";
  ctx.font = "600 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    `CINÉVIEW OPTICAL CALIBRATION · ${config.screenWidth}m × ${config.screenHeight}m (2.35:1 SCOPE)`,
    w / 2,
    h / 2 - 135,
  );
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = "500 17px monospace";
  ctx.fillText(
    `${config.name.toUpperCase()} · ILLUSTRATIVE PROJECTION PLANE`,
    w / 2,
    h / 2 + 165,
  );
}

function drawMovieBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  movie: Movie,
  posterImg?: HTMLImageElement | null,
) {
  // Base cinema dark gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#09090D");
  bg.addColorStop(0.5, "#141118");
  bg.addColorStop(1, "#08080C");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ambient accent halo from movie palette
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.48, w * 0.58);
  halo.addColorStop(0, `${movie.accentColor}55`);
  halo.addColorStop(0.5, `${movie.accentColor}1C`);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  if (posterImg && posterImg.complete && posterImg.naturalWidth > 0) {
    // Draw subtle blurred/dimmed atmospheric widescreen fill from the poster
    ctx.save();
    ctx.globalAlpha = 0.28;
    const scaleFill = Math.max(w / posterImg.naturalWidth, h / posterImg.naturalHeight);
    const drawW = posterImg.naturalWidth * scaleFill;
    const drawH = posterImg.naturalHeight * scaleFill;
    ctx.drawImage(posterImg, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
    ctx.restore();

    // Vignette over widescreen fill
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.14, w / 2, h / 2, w * 0.62);
    vig.addColorStop(0, "rgba(8,8,12,0.12)");
    vig.addColorStop(1, "rgba(6,6,9,0.92)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Crisp center framed key-art still
    const cardH = h * 0.72;
    const cardW = cardH * (posterImg.naturalWidth / posterImg.naturalHeight);
    const cardX = w * 0.28 - cardW / 2;
    const cardY = (h - cardH) / 2;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 32;
    ctx.drawImage(posterImg, cardX, cardY, cardW, cardH);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);
    ctx.restore();
  }

  // Right-side editorial title lockup on the widescreen canvas
  const textX = posterImg ? w * 0.44 : w * 0.5;
  ctx.textAlign = posterImg ? "left" : "center";

  ctx.fillStyle = "#D4AF37";
  ctx.font = "600 18px sans-serif";
  ctx.fillText(`NOW PREVIEWING · ${movie.formats[0]?.toUpperCase() ?? "IMAX"}`, textX, h * 0.34);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 54px Georgia, serif";
  ctx.fillText(movie.title.toUpperCase(), textX, h * 0.48);

  ctx.fillStyle = "rgba(244, 244, 246, 0.78)";
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText(`“${movie.tagline}”`, textX, h * 0.58);

  ctx.fillStyle = "rgba(255, 255, 255, 0.46)";
  ctx.font = "500 16px monospace";
  ctx.fillText(
    `${movie.genre.toUpperCase()}  ·  ${movie.ageRating}  ·  ${movie.language.toUpperCase()}`,
    textX,
    h * 0.69,
  );

  // Subtle anamorphic horizon streak
  const streak = ctx.createLinearGradient(0, h * 0.51, w, h * 0.51);
  streak.addColorStop(0, "rgba(255,255,255,0)");
  streak.addColorStop(0.5, "rgba(255,240,210,0.16)");
  streak.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = streak;
  ctx.fillRect(0, h * 0.505, w, 3);
}

export function CinemaScreenMesh({
  config,
  movie,
  previewMode,
}: CinemaScreenMeshProps) {
  const invalidate = useThree((s) => s.invalidate);
  const screenGeo = useMemo(
    () =>
      createCurvedScreenGeometry(
        config.screenWidth,
        config.screenHeight,
        config.screenCurveDepth,
      ),
    [config.screenWidth, config.screenHeight, config.screenCurveDepth],
  );

  const matRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 544;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textureRef.current = tex;

    if (matRef.current) {
      matRef.current.map = tex;
      matRef.current.emissiveMap = tex;
      matRef.current.needsUpdate = true;
    }

    return () => {
      tex.dispose();
      textureRef.current = null;
    };
  }, []);

  useEffect(() => {
    const tex = textureRef.current;
    if (!tex) return;
    const canvas = tex.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (previewMode === "calibration") {
      drawCalibrationTexture(ctx, canvas.width, canvas.height, config);
      tex.needsUpdate = true;
      invalidate();
      return;
    }

    drawMovieBackdrop(ctx, canvas.width, canvas.height, movie, null);
    tex.needsUpdate = true;
    invalidate();

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      drawMovieBackdrop(ctx, canvas.width, canvas.height, movie, img);
      tex.needsUpdate = true;
      invalidate();
    };
    img.src = movie.posterUrl;

    return () => {
      cancelled = true;
    };
  }, [config, movie, previewMode, invalidate]);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
    };
  }, [screenGeo]);

  return (
    <group position={[0, config.screenCenterY, config.screenZ]}>
      {/* Projection Screen */}
      <mesh geometry={screenGeo}>
        <meshStandardMaterial
          ref={matRef}
          emissive="#ffffff"
          emissiveIntensity={0.95}
          roughness={0.42}
          metalness={0.04}
        />
      </mesh>

      {/* Matte Black Velvet Masking Frame */}
      <mesh position={[0, config.screenHeight / 2 + 0.16, 0.25]}>
        <boxGeometry args={[config.screenWidth + 0.9, 0.34, 0.22]} />
        <meshStandardMaterial color="#050507" roughness={0.95} />
      </mesh>
      <mesh position={[0, -config.screenHeight / 2 - 0.16, 0.25]}>
        <boxGeometry args={[config.screenWidth + 0.9, 0.34, 0.22]} />
        <meshStandardMaterial color="#050507" roughness={0.95} />
      </mesh>
      <mesh position={[-config.screenWidth / 2 - 0.26, 0, config.screenCurveDepth * 0.8]}>
        <boxGeometry args={[0.52, config.screenHeight + 0.66, 0.24]} />
        <meshStandardMaterial color="#050507" roughness={0.95} />
      </mesh>
      <mesh position={[config.screenWidth / 2 + 0.26, 0, config.screenCurveDepth * 0.8]}>
        <boxGeometry args={[0.52, config.screenHeight + 0.66, 0.24]} />
        <meshStandardMaterial color="#050507" roughness={0.95} />
      </mesh>

      {/* Subtle screen bounce illumination onto the front apron */}
      <pointLight
        position={[0, 0, 3.2]}
        color={previewMode === "calibration" ? "#E8CC75" : movie.accentColor}
        intensity={10}
        distance={16}
        decay={1.8}
      />
    </group>
  );
}
