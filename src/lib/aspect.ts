export const FPS = 30;
export const MAX_DURATION_SECONDS = 90;
export const BASE_WIDTH = 576;

export const ASPECT_RATIOS = {
  "1:1": { w: BASE_WIDTH, h: BASE_WIDTH },
  "9:16": { w: BASE_WIDTH, h: Math.round(BASE_WIDTH * (16 / 9)) },
  "4:5": { w: BASE_WIDTH, h: Math.round(BASE_WIDTH * (5 / 4)) },
  "3:4": { w: BASE_WIDTH, h: Math.round(BASE_WIDTH * (4 / 3)) },
} as const;

export type AspectRatio = keyof typeof ASPECT_RATIOS;
