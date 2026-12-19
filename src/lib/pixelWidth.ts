let canvas: HTMLCanvasElement | null = null;

export function measureTextPixels(text: string, font: string): number {
  if (!text) return 0;
  if (!canvas) canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return 0;
  ctx.font = font;
  return Math.round(ctx.measureText(text).width);
}

export const TITLE_FONT = '20px Arial';
export const TITLE_PX_LIMIT = 580;
export const META_FONT = '14px Arial';
export const META_PX_LIMIT = 1160;