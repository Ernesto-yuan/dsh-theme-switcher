// Keep the shader on WebGL. Only the visible destination uses a raster
// backing on Windows, so its contents reach the window as an sRGB bitmap.
// Offscreen snapshots and shader inputs keep their existing GPU paths.
export const outputOptions: CanvasRenderingContext2DSettings = {
  colorSpace: 'srgb',
  desynchronized: false,
  willReadFrequently: typeof navigator !== 'undefined' && navigator.platform.startsWith('Win'),
}

// Replace the previous bitmap in one operation. 'copy' clears pixels outside
// the source rectangle too, including the previous bounds of a moving lens.
export function presentGlass(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement,
  x: number, y: number, width: number, height: number, targetY: number) {
  ctx.save()
  try {
    ctx.globalCompositeOperation = 'copy'
    ctx.drawImage(source, x, y, width, height, x, targetY, width, height)
  } finally {
    ctx.restore()
  }
}
