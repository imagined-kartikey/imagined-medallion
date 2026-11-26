"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { folder, useControls } from "leva";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

import {
  AMBIENT_COLOR,
  AMBIENT_INTENSITY,
  BACKDROP_SIZE,
  BACKDROP_Z,
  CURSOR_INITIAL,
  CURSOR_ORIGIN,
  CURSOR_SMOOTHING,
  DISPLACEMENT_SCALE,
  HEIGHT_BASE,
  HEIGHT_MAP_URL,
  INTRO_RELIEF_DELAY,
  INTRO_RELIEF_DURATION,
  KEY_LIGHT_COLOR,
  LIGHT_FIX_FACTOR,
  LIGHT_INTENSITY_POWER,
  LIGHT_MAX_DISTANCE,
  LIGHT_MAX_INTENSITY,
  LIGHT_MIN_INTENSITY,
  LIGHT_OFFSET,
  LIGHT_Z,
  MATERIAL_COLOR,
  MATERIAL_METALNESS,
  MATERIAL_ROUGHNESS,
  MEDALLION_MAX_VIEWPORT_FILL,
  MEDALLION_SEGMENTS,
  MEDALLION_SIZE,
  NORMAL_FLIP_Y,
  NORMAL_MAP_URL,
  NORMAL_STRENGTH,
  SCENE_BACKGROUND,
  SHADOW_BIAS,
  SHADOW_CAMERA_EXTENT,
  SHADOW_CAMERA_FAR,
  SHADOW_CAMERA_NEAR,
  SHADOW_MAP_SIZE,
  SHADOW_NORMAL_BIAS,
  TONE_MAPPING_EXPOSURE,
} from "@/lib/embossed-medallion/constants";

type EmbossedMedallionSceneProps = {
  cursorDotRef: RefObject<HTMLDivElement | null>;
};

const TONE_MAPPINGS = {
  Neutral: THREE.NeutralToneMapping,
  ACES: THREE.ACESFilmicToneMapping,
  AgX: THREE.AgXToneMapping,
  Linear: THREE.LinearToneMapping,
  None: THREE.NoToneMapping,
} as const;

function useMedallionControls() {
  return useControls("Embossed Medallion", {
    Medallion: folder({
      size: { value: MEDALLION_SIZE, min: 40, max: 200, step: 1 },
      depth: { value: DISPLACEMENT_SCALE, min: 0, max: 20, step: 0.01 },
      normalStrength: { value: NORMAL_STRENGTH, min: 0, max: 6, step: 0.05 },
      flipNormalY: NORMAL_FLIP_Y,
    }),
    Material: folder({
      color: MATERIAL_COLOR,
      backdropColor: MATERIAL_COLOR,
      background: SCENE_BACKGROUND,
      roughness: { value: MATERIAL_ROUGHNESS, min: 0, max: 1, step: 0.01 },
      metalness: { value: MATERIAL_METALNESS, min: 0, max: 1, step: 0.01 },
    }),
    Lighting: folder({
      ambientColor: AMBIENT_COLOR,
      ambientIntensity: { value: AMBIENT_INTENSITY, min: 0, max: 5, step: 0.05 },
      keyColor: KEY_LIGHT_COLOR,
      keyMinIntensity: { value: LIGHT_MIN_INTENSITY, min: 0, max: 15, step: 0.1 },
      keyMaxIntensity: { value: LIGHT_MAX_INTENSITY, min: 0, max: 15, step: 0.1 },
      keyFalloffDistance: { value: LIGHT_FIX_FACTOR, min: 10, max: 300, step: 1 },
      keyHeight: { value: LIGHT_Z, min: 1, max: 200, step: 1 },
      keyOffset: { value: { x: LIGHT_OFFSET[0], y: LIGHT_OFFSET[1] }, step: 1 },
      cursorTravel: { value: LIGHT_MAX_DISTANCE, min: 0, max: 200, step: 1 },
    }),
    Shadows: folder({
      castShadows: true,
      shadowBias: { value: SHADOW_BIAS, min: -0.01, max: 0.01, step: 0.0001 },
      shadowNormalBias: { value: SHADOW_NORMAL_BIAS, min: 0, max: 1, step: 0.005 },
      shadowRadius: { value: 1, min: 0, max: 10, step: 0.1 },
    }),
    Renderer: folder({
      toneMapping: { value: "Neutral", options: Object.keys(TONE_MAPPINGS) },
      exposure: { value: TONE_MAPPING_EXPOSURE, min: 0, max: 3, step: 0.01 },
    }),
  });
}

type Controls = ReturnType<typeof useMedallionControls>;

/**
 * Relief built from a height map (real geometry via displacement, so it casts
 * and receives shadows) plus a normal map for the fine surface detail.
 */
function Medallion({ controls }: { controls: Controls }) {
  const gl = useThree((state) => state.gl);
  const viewport = useThree((state) => state.viewport);
  const [heightMap, normalMap] = useTexture([HEIGHT_MAP_URL, NORMAL_MAP_URL]);
  const meshRef = useRef<
    THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>
  >(null);
  const intro = useRef({ value: 0 });

  useMemo(() => {
    const anisotropy = gl.capabilities.getMaxAnisotropy();
    for (const texture of [heightMap, normalMap]) {
      texture.colorSpace = THREE.NoColorSpace;
      texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    }
  }, [gl, heightMap, normalMap]);

  // Intro: grow the relief out of the flat surface.
  useLayoutEffect(() => {
    const progress = intro.current;
    progress.value = 0;
    const tween = gsap.to(progress, {
      value: 1,
      duration: INTRO_RELIEF_DURATION,
      delay: INTRO_RELIEF_DELAY,
      ease: "power1.inOut",
    });
    return () => {
      tween.kill();
    };
  }, []);

  // Relief strength = leva value × intro progress, applied every frame.
  useFrame(() => {
    const mat = meshRef.current?.material;
    if (!mat) return;
    const p = intro.current.value;
    const depth = controls.depth * p;
    const normal = controls.normalStrength * p;
    mat.displacementScale = depth;
    mat.displacementBias = -HEIGHT_BASE * depth;
    mat.normalScale.set(normal, controls.flipNormalY ? -normal : normal);
  });

  const fit = Math.min(
    1,
    (Math.min(viewport.width, viewport.height) * MEDALLION_MAX_VIEWPORT_FILL) /
      controls.size,
  );

  return (
    <>
      <mesh position-z={BACKDROP_Z} receiveShadow>
        <planeGeometry args={[BACKDROP_SIZE, BACKDROP_SIZE]} />
        <meshStandardMaterial
          color={controls.backdropColor}
          roughness={controls.roughness}
          metalness={controls.metalness}
        />
      </mesh>
      <mesh
        ref={meshRef}
        scale={(controls.size / MEDALLION_SIZE) * fit}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <planeGeometry
          args={[
            MEDALLION_SIZE,
            MEDALLION_SIZE,
            MEDALLION_SEGMENTS,
            MEDALLION_SEGMENTS,
          ]}
        />
        <meshStandardMaterial
          color={controls.color}
          roughness={controls.roughness}
          metalness={controls.metalness}
          displacementMap={heightMap}
          normalMap={normalMap}
          normalMapType={THREE.TangentSpaceNormalMap}
        />
      </mesh>
    </>
  );
}

function MouseLight({
  cursorDotRef,
  controls,
}: {
  cursorDotRef: EmbossedMedallionSceneProps["cursorDotRef"];
  controls: Controls;
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const gl = useThree((state) => state.gl);
  const value = useRef(new THREE.Vector2(...CURSOR_INITIAL));
  const target = useRef(new THREE.Vector2(...CURSOR_INITIAL));
  const rect = useRef({ left: 0, top: 0, width: 1, height: 1 });

  useEffect(() => {
    const canvas = gl.domElement;
    const updateRect = () => {
      const next = canvas.getBoundingClientRect();
      rect.current = {
        left: next.left,
        top: next.top,
        width: next.width || 1,
        height: next.height || 1,
      };
    };

    updateRect();
    const observer = new ResizeObserver(updateRect);
    observer.observe(canvas);
    window.addEventListener("scroll", updateRect, { passive: true });

    const onPointerMove = (event: PointerEvent) => {
      const { left, top, width, height } = rect.current;
      target.current.set(
        (event.clientX - left) / width - CURSOR_ORIGIN,
        (event.clientY - top) / height - CURSOR_ORIGIN,
      );
    };

    canvas.addEventListener("pointerdown", onPointerMove, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      canvas.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", updateRect);
      observer.disconnect();
    };
  }, [gl]);

  useFrame((state, delta) => {
    const t = 1 - Math.exp(-CURSOR_SMOOTHING * Math.min(delta, 0.05));
    value.current.x += (target.current.x - value.current.x) * t;
    value.current.y += (target.current.y - value.current.y) * t;

    const x = controls.keyOffset.x + value.current.x * controls.cursorTravel;
    const y = controls.keyOffset.y - value.current.y * controls.cursorTravel;
    const falloff =
      Math.min(Math.hypot(x, y) / controls.keyFalloffDistance, 1) **
      LIGHT_INTENSITY_POWER;

    const light = lightRef.current;
    if (light) {
      light.intensity =
        (controls.keyMaxIntensity - controls.keyMinIntensity) * falloff +
        controls.keyMinIntensity;
      light.position.set(x, y, controls.keyHeight);
    }

    // Renderer settings live on the GL context, so sync them here.
    state.gl.toneMapping =
      TONE_MAPPINGS[controls.toneMapping as keyof typeof TONE_MAPPINGS];
    state.gl.toneMappingExposure = controls.exposure;

    const dot = cursorDotRef.current;
    if (dot) {
      const { width, height } = state.size;
      const px = (value.current.x + CURSOR_ORIGIN) * width;
      const py = (value.current.y + CURSOR_ORIGIN) * height;
      dot.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
    }
  });

  return (
    <directionalLight
      ref={lightRef}
      color={controls.keyColor}
      intensity={controls.keyMinIntensity}
      position={[LIGHT_OFFSET[0], LIGHT_OFFSET[1], LIGHT_Z]}
      castShadow={controls.castShadows}
      shadow-camera-top={SHADOW_CAMERA_EXTENT}
      shadow-camera-right={SHADOW_CAMERA_EXTENT}
      shadow-camera-bottom={-SHADOW_CAMERA_EXTENT}
      shadow-camera-left={-SHADOW_CAMERA_EXTENT}
      shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
      shadow-camera-near={SHADOW_CAMERA_NEAR}
      shadow-camera-far={SHADOW_CAMERA_FAR}
      shadow-bias={controls.shadowBias}
      shadow-normalBias={controls.shadowNormalBias}
      shadow-radius={controls.shadowRadius}
    />
  );
}

export function EmbossedMedallionScene({
  cursorDotRef,
}: EmbossedMedallionSceneProps) {
  const controls = useMedallionControls();

  return (
    <>
      <color attach="background" args={[controls.background]} />
      <ambientLight
        color={controls.ambientColor}
        intensity={controls.ambientIntensity}
      />
      <MouseLight cursorDotRef={cursorDotRef} controls={controls} />
      <Medallion controls={controls} />
    </>
  );
}

useTexture.preload([HEIGHT_MAP_URL, NORMAL_MAP_URL]);
