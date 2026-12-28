"use client";

import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { AuditoriumConfig, Movie, ScreenPreviewMode } from "@/types/cinema";

interface CinemaScreenMeshProps {
  config: AuditoriumConfig;
  movie: Movie;
  previewMode: ScreenPreviewMode;
  isPlaying?: boolean;
  isSeatView?: boolean;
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

  const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.6);
  grad.addColorStop(0, "rgba(212, 175, 55, 0.14)");
  grad.addColorStop(1, "rgba(11, 13, 18, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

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

  ctx.strokeStyle = "rgba(212, 175, 55, 0.72)";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  const flatW = h * 1.85;
  const flatX = (w - flatW) / 2;
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "rgba(200, 30, 43, 0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(flatX, 24, flatW, h - 48);
  ctx.setLineDash([]);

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
  ctx.font = "600 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText(
    `CINÉVIEW OPTICAL CALIBRATION · ${config.screenWidth}m × ${config.screenHeight}m (2.35:1 SCOPE)`,
    w / 2,
    h / 2 - 135,
  );
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = "500 15px monospace";
  ctx.fillText(
    `${config.name.toUpperCase()} · ILLUSTRATIVE PROJECTION PLANE`,
    w / 2,
    h / 2 + 165,
  );
}

/**
 * Renders a live 2.35:1 widescreen animated film sequence tailored to each movie
 * and returns an approximate frame luminance (0..1) for realistic screen bounce light.
 */
function drawAnimatedMovieFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  movie: Movie,
  timeSec: number,
  isPlaying: boolean,
  posterImg?: HTMLImageElement | null,
): number {
  // Deep cinema black base
  ctx.fillStyle = "#06070B";
  ctx.fillRect(0, 0, w, h);

  // Slow cinematic camera pan/zoom factor
  const panX = Math.sin(timeSec * 0.22) * 28;
  const panY = Math.cos(timeSec * 0.16) * 14;

  // Background atmospheric sky/grade per movie
  const skyGrad = ctx.createLinearGradient(0, 0, w, h);
  if (movie.id === "mov-solaris") {
    skyGrad.addColorStop(0, "#050814");
    skyGrad.addColorStop(0.55, "#15111B");
    skyGrad.addColorStop(1, "#2A150E");
  } else if (movie.id === "mov-horizon") {
    skyGrad.addColorStop(0, "#07131E");
    skyGrad.addColorStop(0.55, "#13293A");
    skyGrad.addColorStop(1, "#0B1620");
  } else if (movie.id === "mov-chronicle") {
    skyGrad.addColorStop(0, "#120B08");
    skyGrad.addColorStop(0.55, "#28190E");
    skyGrad.addColorStop(1, "#090708");
  } else if (movie.id === "mov-danse") {
    skyGrad.addColorStop(0, "#130914");
    skyGrad.addColorStop(0.5, "#251120");
    skyGrad.addColorStop(1, "#0A0912");
  } else {
    // Velvet Archive / default noir
    skyGrad.addColorStop(0, "#120609");
    skyGrad.addColorStop(0.55, "#1E0B11");
    skyGrad.addColorStop(1, "#08070B");
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle Ken Burns poster layer blended as film cinematography backdrop
  if (posterImg && posterImg.complete && posterImg.naturalWidth > 0) {
    ctx.save();
    const zoom = 1.08 + Math.sin(timeSec * 0.18) * 0.04;
    const scaleFill = Math.max(w / posterImg.naturalWidth, h / posterImg.naturalHeight) * zoom;
    const drawW = posterImg.naturalWidth * scaleFill;
    const drawH = posterImg.naturalHeight * scaleFill;
    ctx.globalAlpha = 0.34;
    ctx.drawImage(
      posterImg,
      (w - drawW) / 2 + panX * 0.6,
      (h - drawH) / 2 + panY * 0.6,
      drawW,
      drawH,
    );
    ctx.restore();
  }

  // Movie-specific live motion cinematography
  if (movie.id === "mov-solaris") {
    // Drifting starfield
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97 + timeSec * (4 + (i % 5) * 1.4)) % (w + 40)) - 20;
      const sy = ((i * 53 + Math.sin(timeSec * 0.3 + i) * 6) % h);
      const r = (i % 3 === 0 ? 1.8 : 1.0);
      ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(timeSec * 0.8 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Glowing ringed planet on horizon
    const px = w * 0.62 + panX * 0.8;
    const py = h * 0.48 + panY * 0.5;
    const pr = h * 0.28;
    const planetGlow = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr * 1.7);
    planetGlow.addColorStop(0, "rgba(255, 196, 120, 0.88)");
    planetGlow.addColorStop(0.45, "rgba(217, 119, 54, 0.42)");
    planetGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = planetGlow;
    ctx.beginPath();
    ctx.arc(px, py, pr * 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Planet body
    const bodyGrad = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
    bodyGrad.addColorStop(0, "#F5BA78");
    bodyGrad.addColorStop(0.5, "#6E351A");
    bodyGrad.addColorStop(1, "#0B0A10");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Orbital ring
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.24 + Math.sin(timeSec * 0.12) * 0.03);
    ctx.strokeStyle = "rgba(248, 212, 152, 0.55)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, pr * 2.05, pr * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (movie.id === "mov-horizon") {
    // Sweeping northern aurora & fjord light trail
    for (let b = 0; b < 3; b++) {
      const waveY = h * (0.34 + b * 0.14) + Math.sin(timeSec * 0.5 + b) * 18;
      const aurora = ctx.createLinearGradient(0, waveY - 60, 0, waveY + 80);
      aurora.addColorStop(0, "rgba(107, 143, 163, 0)");
      aurora.addColorStop(0.5, "rgba(128, 206, 232, 0.24)");
      aurora.addColorStop(1, "rgba(107, 143, 163, 0)");
      ctx.fillStyle = aurora;
      ctx.fillRect(0, waveY - 60, w, 140);
    }
    // Glowing viaduct arc
    ctx.strokeStyle = "rgba(195, 232, 255, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.5 + panX, h * 0.56, w, h * 0.7);
    ctx.stroke();
  } else {
    // Sweeping theatrical spotlight / volumetric light beams
    for (let i = 0; i < 3; i++) {
      const angle = Math.sin(timeSec * (0.35 + i * 0.12) + i * 1.7) * 0.45;
      const originX = w * (0.25 + i * 0.25);
      ctx.save();
      ctx.translate(originX, -20);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 0, h * 1.2);
      beam.addColorStop(0, `${movie.accentColor}55`);
      beam.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(24, 0);
      ctx.lineTo(150, h * 1.2);
      ctx.lineTo(-150, h * 1.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Floating atmospheric dust / embers
    for (let i = 0; i < 28; i++) {
      const ex = ((i * 83 + Math.sin(timeSec * 0.6 + i) * 30) % w + w) % w;
      const ey = ((h - ((timeSec * (18 + (i % 4) * 6) + i * 41) % h)) + h) % h;
      ctx.fillStyle = movie.accentColor;
      ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(timeSec + i));
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Anamorphic horizontal lens flare sweep
  const flareX = w * (0.5 + Math.sin(timeSec * 0.35) * 0.32);
  const flareY = h * 0.46 + panY * 0.3;
  const flare = ctx.createLinearGradient(flareX - 320, flareY, flareX + 320, flareY);
  flare.addColorStop(0, "rgba(255,255,255,0)");
  flare.addColorStop(0.5, "rgba(255, 238, 210, 0.34)");
  flare.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = flare;
  ctx.fillRect(0, flareY - 2, w, 4);

  // Subtle cinematic vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.18, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(4,4,7,0.78)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Subtle 2.39:1 letterbox bars
  ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
  ctx.fillRect(0, 0, w, 18);
  ctx.fillRect(0, h - 18, w, 18);

  // Minimal unobtrusive title & live timecode watermark in lower corners
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = "600 18px Georgia, serif";
  ctx.fillText(movie.title.toUpperCase(), 32, h - 34);

  const secs = Math.floor(timeSec % 60)
    .toString()
    .padStart(2, "0");
  const mins = Math.floor((timeSec / 60) % 60)
    .toString()
    .padStart(2, "0");
  ctx.textAlign = "right";
  ctx.fillStyle = isPlaying ? "rgba(232, 204, 117, 0.82)" : "rgba(255, 255, 255, 0.5)";
  ctx.font = "500 13px monospace";
  ctx.fillText(
    `${isPlaying ? "● PLAYING" : "❚❚ PAUSED"} · 00:${mins}:${secs}`,
    w - 32,
    h - 34,
  );

  // Return dynamic luminance factor (0.55 .. 1.0) for screen bounce light
  return 0.68 + 0.32 * Math.sin(timeSec * 1.15);
}

export function CinemaScreenMesh({
  config,
  movie,
  previewMode,
  isPlaying = true,
  isSeatView = false,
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
  const bounceLightRef = useRef<THREE.PointLight | null>(null);
  const canvasTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const videoTextureRef = useRef<THREE.VideoTexture | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const posterImgRef = useRef<HTMLImageElement | null>(null);
  const playTimeRef = useRef(0);
  const lastDrawRef = useRef(0);

  // Initialize CanvasTexture once
  useEffect(() => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 436;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    canvasTextureRef.current = tex;

    if (matRef.current && !videoTextureRef.current) {
      matRef.current.map = tex;
      matRef.current.emissiveMap = tex;
      matRef.current.needsUpdate = true;
    }

    return () => {
      tex.dispose();
      canvasTextureRef.current = null;
    };
  }, []);

  // Optional HTML5 <video> VideoTexture when movie.trailerVideoUrl is provided
  useEffect(() => {
    if (typeof document === "undefined" || !movie.trailerVideoUrl || previewMode !== "trailer") {
      if (videoTextureRef.current) {
        videoTextureRef.current.dispose();
        videoTextureRef.current = null;
      }
      if (videoElRef.current) {
        videoElRef.current.pause();
        videoElRef.current.src = "";
        videoElRef.current = null;
      }
      if (matRef.current && canvasTextureRef.current) {
        matRef.current.map = canvasTextureRef.current;
        matRef.current.emissiveMap = canvasTextureRef.current;
        matRef.current.needsUpdate = true;
      }
      return;
    }

    const video = document.createElement("video");
    video.src = movie.trailerVideoUrl;
    video.crossOrigin = "anonymous";
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    videoElRef.current = video;

    const vTex = new THREE.VideoTexture(video);
    vTex.colorSpace = THREE.SRGBColorSpace;
    videoTextureRef.current = vTex;

    if (matRef.current) {
      matRef.current.map = vTex;
      matRef.current.emissiveMap = vTex;
      matRef.current.needsUpdate = true;
    }

    if (isPlaying) {
      video.play().catch(() => {
        // Fallback silently to canvas reel if autoplay is blocked
      });
    }

    return () => {
      video.pause();
      video.src = "";
      vTex.dispose();
      videoTextureRef.current = null;
      videoElRef.current = null;
    };
  }, [movie.trailerVideoUrl, previewMode]);

  // Sync HTML5 video play/pause
  useEffect(() => {
    const video = videoElRef.current;
    if (!video) return;
    if (isPlaying && previewMode === "trailer") {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isPlaying, previewMode]);

  // Load poster image & redraw immediately on movie / mode / pause changes
  useEffect(() => {
    const tex = canvasTextureRef.current;
    if (!tex) return;
    const canvas = tex.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (previewMode === "calibration") {
      if (matRef.current) {
        matRef.current.map = tex;
        matRef.current.emissiveMap = tex;
        matRef.current.needsUpdate = true;
      }
      drawCalibrationTexture(ctx, canvas.width, canvas.height, config);
      tex.needsUpdate = true;
      invalidate();
      return;
    }

    let cancelled = false;
    posterImgRef.current = null;
    drawAnimatedMovieFrame(
      ctx,
      canvas.width,
      canvas.height,
      movie,
      playTimeRef.current,
      isPlaying,
      null,
    );
    tex.needsUpdate = true;
    invalidate();

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      posterImgRef.current = img;
      drawAnimatedMovieFrame(
        ctx,
        canvas.width,
        canvas.height,
        movie,
        playTimeRef.current,
        isPlaying,
        img,
      );
      tex.needsUpdate = true;
      invalidate();
    };
    img.src = movie.posterUrl;

    return () => {
      cancelled = true;
    };
  }, [config, movie, previewMode, isPlaying, invalidate]);

  // Drive 30-60fps video animation & dynamic theater bounce light while playing
  useFrame((_, delta) => {
    if (previewMode !== "trailer" || !isPlaying) return;

    playTimeRef.current += Math.min(delta, 0.05);

    if (videoTextureRef.current && videoElRef.current && !videoElRef.current.paused) {
      if (bounceLightRef.current) {
        const pulse = 0.8 + 0.25 * Math.sin(playTimeRef.current * 2.1);
        bounceLightRef.current.intensity = (isSeatView ? 14 : 10) * pulse;
      }
      invalidate();
      return;
    }

    // Throttle 2D canvas redraws slightly (~30fps) for crisp, smooth playback without excess CPU
    if (playTimeRef.current - lastDrawRef.current >= 1 / 30) {
      lastDrawRef.current = playTimeRef.current;
      const tex = canvasTextureRef.current;
      if (tex) {
        const canvas = tex.image as HTMLCanvasElement;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const lum = drawAnimatedMovieFrame(
            ctx,
            canvas.width,
            canvas.height,
            movie,
            playTimeRef.current,
            true,
            posterImgRef.current,
          );
          tex.needsUpdate = true;
          if (bounceLightRef.current) {
            bounceLightRef.current.intensity = (isSeatView ? 14 : 10) * lum;
          }
        }
      }
    }

    invalidate();
  });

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
          emissiveIntensity={previewMode === "trailer" ? 1.05 : 0.92}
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

      {/* Dynamic screen bounce illumination onto the front apron & rows */}
      <pointLight
        ref={bounceLightRef}
        position={[0, 0, 3.2]}
        color={previewMode === "calibration" ? "#E8CC75" : movie.accentColor}
        intensity={isSeatView ? 14 : 10}
        distance={18}
        decay={1.7}
      />
    </group>
  );
}
