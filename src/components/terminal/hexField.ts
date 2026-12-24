// The moving background, without React, because blog pages use it too.

const CELL = 26;
const REACH = 190;

export const HEX_FIELD_CLASS = 'fixed inset-0 -z-10 w-full h-full pointer-events-none';

/** Calls draw a few times a second until the returned function is called. When motion is off it draws one picture. */
export const runFrames = (draw: (seconds: number) => void, fps: number, moving: boolean, stillAt: number) => {
  if (!moving) {
    draw(stillAt);
    return () => {};
  }
  const start = performance.now();
  let request = 0;
  let last = 0;
  const tick = (now: number) => {
    if (now - last >= 1000 / fps) {
      last = now;
      // The first frame can carry a time from just before the start.
      draw(Math.max(0, now - start) / 1000);
    }
    request = requestAnimationFrame(tick);
  };
  request = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(request);
};

let mouse = { x: -999, y: -999 };

/** Brightens the background around the mouse until the returned function is called. */
export const followMouse = () => {
  const follow = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') mouse = { x: event.clientX, y: event.clientY };
  };
  window.addEventListener('pointermove', follow, { passive: true });
  return () => window.removeEventListener('pointermove', follow);
};

export const drawHexField = (canvas: HTMLCanvasElement, time: number) => {
  const context = canvas.getContext('2d');
  if (!context) return;

  const { innerWidth: width, innerHeight: height } = window;
  const ratio = Math.min(window.devicePixelRatio, 2);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.font = '12px "JetBrains Mono Variable", monospace';
  // The canvas carries the page's color, so it follows the light and dark mode.
  context.fillStyle = getComputedStyle(canvas).color;

  for (let row = 0; row * CELL < height + CELL; row++) {
    for (let column = 0; column * CELL < width; column++) {
      const wave = (Math.sin(column * 0.35 + time * 0.4) + Math.sin(row * 0.45 - time * 0.3) + Math.sin((column + row) * 0.2 + time * 0.25)) / 3;
      const x = column * CELL;
      const y = row * CELL + wave * 8;
      const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / REACH);
      const alpha = Math.max(0, wave) ** 2 * 0.36 + near * 0.4;
      if (alpha < 0.02) continue;
      const seed = (column * 73 + row * 151) % 97;
      context.globalAlpha = alpha;
      context.fillText(((seed + Math.floor(time * 0.5 + seed / 97)) % 16).toString(16).toUpperCase(), x, y);
    }
  }
};
