"use client";

import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { Leva } from "leva";
import { Suspense, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";

import {
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_NEAR,
  CAMERA_Z,
  CURSOR_INITIAL,
  CURSOR_ORIGIN,
  INTRO_FADE_DURATION,
  TONE_MAPPING_EXPOSURE,
} from "@/lib/embossed-medallion/constants";

import { EmbossedMedallionScene } from "./embossed-medallion-scene";

const subscribeToNothing = () => () => {};

/** Controls always show in dev; in production only with `?controls` in the URL. */
function useShowControls() {
  return useSyncExternalStore(
    subscribeToNothing,
    () =>
      process.env.NODE_ENV !== "production" ||
      new URLSearchParams(window.location.search).has("controls"),
    () => false,
  );
}

export function EmbossedMedallionSection() {
  const showControls = useShowControls();
  const sectionRef = useRef<HTMLElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const tween = gsap.fromTo(
      section,
      { opacity: 0 },
      { opacity: 1, duration: INTRO_FADE_DURATION, ease: "power1.inOut" },
    );

    return () => {
      tween.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Embossed medallion"
      className="relative h-screen w-screen overflow-hidden bg-[#f2f2f0]"
    >
      <Leva hidden={!showControls} collapsed={false} />
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: TONE_MAPPING_EXPOSURE,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{
          fov: CAMERA_FOV,
          near: CAMERA_NEAR,
          far: CAMERA_FAR,
          position: [0, 0, CAMERA_Z],
        }}
      >
        <Suspense fallback={null}>
          <EmbossedMedallionScene cursorDotRef={cursorDotRef} />
        </Suspense>
      </Canvas>
      <div
        ref={cursorDotRef}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 size-2 rounded-full bg-neutral-400 will-change-transform"
        style={{
          transform: `translate3d(${(CURSOR_INITIAL[0] + CURSOR_ORIGIN) * 100}vw, ${(CURSOR_INITIAL[1] + CURSOR_ORIGIN) * 100}vh, 0) translate(-50%, -50%)`,
        }}
      />
    </section>
  );
}
