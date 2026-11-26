export const HEIGHT_MAP_URL = "/medallion_height_16bit.png";
export const NORMAL_MAP_URL = "/medallion_normal.png";

export const CAMERA_FOV = 45;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 1e4;
export const CAMERA_Z = 200;

/** World-space width/height of the square medallion texture (default; tweakable in leva). */
export const MEDALLION_SIZE = 75;
/** Fraction of the viewport the medallion may fill on narrow screens. */
export const MEDALLION_MAX_VIEWPORT_FILL = 0.92;
/** Plane subdivisions — the displacement map needs dense geometry. */
export const MEDALLION_SEGMENTS = 768;
/** World-space depth of the full 0..1 height range. */
export const DISPLACEMENT_SCALE = 0.1;
/**
 * Height value of the flat area outside the medallion (25413 / 65535 in the
 * 16-bit source, quantised to 8-bit as the browser decodes it). Used to offset
 * the displacement so the outer surface sits exactly at z = 0.
 */
export const HEIGHT_BASE = Math.round(25413 / 257) / 255;
/** Normal map strength. */
export const NORMAL_STRENGTH = 2;
/** Flip if the relief looks lit from the wrong side. */
export const NORMAL_FLIP_Y = false;
/** Size of the flat backdrop plane surrounding the medallion. */
export const BACKDROP_SIZE = 4000;
/** Backdrop sits a hair below z = 0 to avoid z-fighting with the medallion border. */
export const BACKDROP_Z = -0.25;

export const LIGHT_Z = 40;
export const LIGHT_MAX_DISTANCE = 90;
/** Light position when the cursor is centered — keeps a top-left raking light. */
export const LIGHT_OFFSET: [number, number] = [-35, 35];
export const LIGHT_FIX_FACTOR = 130;
export const LIGHT_MAX_INTENSITY = 4.5;
export const LIGHT_MIN_INTENSITY = 2.5;
export const LIGHT_INTENSITY_POWER = 1.3;

export const SHADOW_CAMERA_EXTENT = 100;
export const SHADOW_MAP_SIZE = 2048;
export const SHADOW_CAMERA_NEAR = 0.1;
export const SHADOW_CAMERA_FAR = 500;
export const SHADOW_BIAS = -0.0005;
export const SHADOW_NORMAL_BIAS = 0.02;

export const SCENE_BACKGROUND = "#f2f2f0";

export const MATERIAL_COLOR = "#ecebe8";
export const MATERIAL_ROUGHNESS = 0.9;
export const MATERIAL_METALNESS = 0;

export const AMBIENT_COLOR = "#ffffff";
export const AMBIENT_INTENSITY = 1.1;
export const KEY_LIGHT_COLOR = "#ffffff";

export const TONE_MAPPING_EXPOSURE = 1;

export const CURSOR_ORIGIN = 0.5;
export const CURSOR_SMOOTHING = 16;
export const CURSOR_INITIAL: [number, number] = [-0.5, -0.5];

export const INTRO_FADE_DURATION = 0.5;
export const INTRO_RELIEF_DURATION = 1;
export const INTRO_RELIEF_DELAY = 0.25;
