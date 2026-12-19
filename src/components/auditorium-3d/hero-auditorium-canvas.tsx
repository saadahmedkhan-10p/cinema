"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AuditoriumArchitecture } from "@/components/auditorium-3d/auditorium-architecture";
import { createSeatSharedResources } from "@/components/auditorium-3d/auditorium-geometries";
import { CinemaScreenMesh } from "@/components/auditorium-3d/cinema-screen-mesh";
import { FLAGSHIP_AUDITORIUM, MOVIES } from "@/data/mock-cinema-data";
import { buildAuditoriumSeats } from "@/lib/auditorium-math";
import {
  useIsMobileDevice,
  usePrefersReducedMotion,
  useWebGLSupport,
} from "@/lib/use-client-capabilities";

function HeroDollyCamera({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  const startTime = useRef<number | null>(null);

  useFrame(({ camera, clock }) => {
    if (prefersReducedMotion) {
      camera.position.set(5.4, 3.8, 7.8);
      camera.lookAt(0, 3.2, -10.8);
      return;
    }

    if (startTime.current === null) {
      startTime.current = clock.elapsedTime;
    }

    const t = clock.elapsedTime - startTime.current;
    // Gentle continuous breathing dolly through the luxury auditorium
    const swayX = Math.sin(t * 0.22) * 2.2;
    const swayZ = 7.4 - Math.sin(t * 0.16) * 2.4;
    const swayY = 3.6 + Math.cos(t * 0.2) * 0.35;

    camera.position.set(swayX, swayY, swayZ);
    camera.lookAt(0, 3.3, -10.8);
  });

  return null;
}

function HeroStaticSeats() {
  const seats = useMemo(() => buildAuditoriumSeats(FLAGSHIP_AUDITORIUM), []);
  const resources = useMemo(() => createSeatSharedResources("#C81E2B", "#D4AF37"), []);

  useEffect(() => {
    return () => resources.dispose();
  }, [resources]);

  return (
    <group>
      {seats.map((seat) => {
        const isVip = seat.category === "vip";
        const mat =
          seat.row === "F" && (seat.number === 7 || seat.number === 8)
            ? resources.matSelected
            : isVip
              ? resources.matVipAvailable
              : resources.matPremiumAvailable;
        const ind =
          seat.row === "F" && (seat.number === 7 || seat.number === 8)
            ? resources.indSelected
            : isVip
              ? resources.indVip
              : resources.indPremium;

        return (
          <group key={seat.id} position={seat.position} scale={[isVip ? 1.1 : 1, 1, 1]}>
            <mesh geometry={resources.cushionGeo} material={mat} position={[0, 0.34, -0.04]} />
            <mesh
              geometry={resources.backrestGeo}
              material={mat}
              position={[0, 0.68, 0.21]}
              rotation={[-0.18, 0, 0]}
            />
            <mesh
              geometry={resources.headrestGeo}
              material={mat}
              position={[0, 1.03, 0.27]}
              rotation={[-0.12, 0, 0]}
            />
            <mesh
              geometry={resources.indicatorStripGeo}
              material={ind}
              position={[0, 1.145, 0.275]}
              rotation={[-0.12, 0, 0]}
            />
          </group>
        );
      })}
    </group>
  );
}

export default function HeroAuditoriumCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const webglReady = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobileDevice();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!webglReady) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(200,30,43,0.18)_0%,rgba(8,8,11,0.96)_65%)]" />
    );
  }

  return (
    <div ref={containerRef} className="absolute inset-0">
      <Canvas
        frameloop={isVisible ? (reducedMotion ? "demand" : "always") : "never"}
        dpr={isMobile ? [1, 1.2] : [1, 1.5]}
        camera={{ position: [4.2, 3.8, 7.6], fov: 48, near: 0.1, far: 70 }}
        gl={{
          antialias: !isMobile,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <color attach="background" args={["#060609"]} />
        <fog attach="fog" args={["#060609", 14, 34]} />
        <ambientLight intensity={0.38} color="#B8B8CE" />
        <directionalLight position={[2, 9, 5]} intensity={0.85} color="#FFE5C0" />
        <pointLight position={[-8.2, 4.2, -1]} color="#E69A3D" intensity={11} distance={18} decay={1.8} />
        <pointLight position={[8.2, 4.2, -1]} color="#E69A3D" intensity={11} distance={18} decay={1.8} />

        <AuditoriumArchitecture config={FLAGSHIP_AUDITORIUM} />
        <CinemaScreenMesh
          config={FLAGSHIP_AUDITORIUM}
          movie={MOVIES[0]}
          previewMode="trailer"
        />
        <HeroStaticSeats />
        <HeroDollyCamera prefersReducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
