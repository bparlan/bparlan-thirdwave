import React, { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;

/** Calls draw a few times a second. When motion is off it draws one picture, the one at stillAt seconds. */
const useFrames = (draw: (seconds: number) => void, fps: number, moving: boolean, stillAt: number, dependency: string) => {
  useEffect(() => {
    if (!moving) {
      draw(stillAt);
      return;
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
  }, [moving, dependency]);
};

const CELL = 26;
const REACH = 190;

/** Faint waves of hex digits behind the page, brighter around the mouse. */
export const HexField: React.FC<{ color: string; strength: number; moving: boolean }> = ({ color, strength, moving }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const follow = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') mouse.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener('pointermove', follow, { passive: true });
    return () => window.removeEventListener('pointermove', follow);
  }, []);

  useFrames(time => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const { innerWidth: width, innerHeight: height } = window;
    const ratio = Math.min(window.devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.font = '12px "JetBrains Mono Variable", monospace';
    context.fillStyle = color;

    for (let row = 0; row * CELL < height + CELL; row++) {
      for (let column = 0; column * CELL < width; column++) {
        const wave = (Math.sin(column * 0.35 + time * 0.4) + Math.sin(row * 0.45 - time * 0.3) + Math.sin((column + row) * 0.2 + time * 0.25)) / 3;
        const x = column * CELL;
        const y = row * CELL + wave * 8;
        const near = Math.max(0, 1 - Math.hypot(x - mouse.current.x, y - mouse.current.y) / REACH);
        const alpha = Math.max(0, wave) ** 2 * 0.36 * strength + near * 0.4;
        if (alpha < 0.02) continue;
        const seed = (column * 73 + row * 151) % 97;
        context.globalAlpha = alpha;
        context.fillText(((seed + Math.floor(time * 0.5 + seed / 97)) % 16).toString(16).toUpperCase(), x, y);
      }
    }
  }, 12, moving, 1, color + strength);

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 -z-10 w-full h-full pointer-events-none" />;
};

const COLUMNS = 46;
const ROWS = 26;
const SHADES = '.:-=+*#%@';

/** Writes one character. Marks are drawn in white on top of the page color. */
type Put = (column: number, row: number, character: string, mark?: boolean) => void;
type Scene = (time: number, put: Put) => void;

const shade = (light: number) => SHADES[Math.max(0, Math.min(SHADES.length - 1, Math.floor(light * SHADES.length)))];
const ease = (value: number) => {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
};
const write = (put: Put, column: number, row: number, text: string) =>
  [...text].forEach((character, i) => character !== ' ' && put(column + i, row, character, true));

// ---- about_me: the Earth, with signals between three cities.

// Land on a 5 degree grid, north to south: 18 hex digits per band, one bit per cell from 180 west to 180 east.
const LAND =
  '000000000000000000000007ff00000000000007dfff01c0018000001ff87f00033fff80dfffff7803ffffffff1fffce3187ffffffff' +
  '0c7f8f0012ffffff18003fff8037ffffff10001ffe001ffffffe80001ffc003bcdfffc80001ff80032fdfffd00000ff0003e9ffff200' +
  '000790007ffffff000000198007fff3fe8000001e4007ffe39880000002400fffc11c80000000f807ffc08080000000fc003f801b000' +
  '00000ff003f000ab8000000ff803f00061c000000ff803f0000280000007f003f4000f80000003f001ec001fc0000003c001e0001fe0' +
  '000007c001c0001fe00000078000000000c1000006000000000042000006000000000004000004000000000000000000000000000000' +
  '000000800000000000000003000007fffff00000ff003ffffffffcffffffffffffffffffffffffffffffffffffffffffffffffffffff';
const LAND_ROWS = Array.from({ length: 36 }, (_, band) =>
  [...LAND.slice(band * 18, band * 18 + 18)].map(digit => parseInt(digit, 16).toString(2).padStart(4, '0')).join(''),
);

const CITIES = [
  { name: 'CYP', latitude: 35, longitude: 33, label: [2, 1] },
  { name: 'IST', latitude: 41, longitude: 29, label: [-4, -1] },
  { name: 'BKK', latitude: 13.7, longitude: 100.5, label: [2, 1] },
];
const RADIUS = 11;
const TIP = 0.4;
const RADIAN = Math.PI / 180;

const globe: Scene = (time, put) => {
  // Turns slowly while the three cities face us, faster over the Pacific.
  const phase = time * 0.22 - 0.6;
  const facing = 65 * RADIAN + phase - 0.75 * Math.sin(phase);

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const x = ((column - COLUMNS / 2) * 0.6) / RADIUS;
      const y = (ROWS / 2 - row) / RADIUS;
      const edge = 1 - x * x - y * y;
      if (edge < 0.01) continue;
      const z = Math.sqrt(edge);
      const latitude = Math.asin(y * Math.cos(TIP) + z * Math.sin(TIP));
      const longitude = Math.atan2(x, z * Math.cos(TIP) - y * Math.sin(TIP)) + facing;
      const band = Math.min(35, Math.floor((90 - latitude / RADIAN) / 5));
      const cell = Math.floor(((((longitude / RADIAN + 180) % 360) + 360) % 360) / 5) % 72;
      const light = x * -0.4 + y * 0.45 + z * 0.8;
      put(column, row, LAND_ROWS[band][cell] === '1' ? shade(0.35 + light * 0.65) : light > 0.25 ? '.' : ' ');
    }
  }

  const place = ([x, y, z]: number[], height = 1) => {
    const [side, up, near] = [x * height, y * height, z * height];
    const [screenY, depth] = [up * Math.cos(TIP) - near * Math.sin(TIP), up * Math.sin(TIP) + near * Math.cos(TIP)];
    return {
      column: Math.round(COLUMNS / 2 + (side * RADIUS) / 0.6),
      row: Math.round(ROWS / 2 - screenY * RADIUS),
      visible: depth > 0 || Math.hypot(side, screenY) > 1,
    };
  };
  const points = CITIES.map(({ latitude, longitude }) => {
    const [a, b] = [latitude * RADIAN, longitude * RADIAN - facing];
    return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
  });

  // One signal after another, each leaving a dotted trail.
  const trip = Math.floor(time / 2.5);
  const progress = (time / 2.5) % 1;
  const [from, to] = [points[trip % 3], points[(trip + 1) % 3]];
  const angle = Math.acos(from[0] * to[0] + from[1] * to[1] + from[2] * to[2]);
  for (let step = 0; step <= 1; step += 0.04) {
    const reached = Math.min(1, progress * 1.4);
    if (step > reached || step < progress * 2.4 - 1.4) continue;
    const mix = from.map((value, i) => (value * Math.sin((1 - step) * angle) + to[i] * Math.sin(step * angle)) / Math.sin(angle));
    const { column, row, visible } = place(mix, 1 + Math.sin(step * Math.PI) * angle * 0.25);
    if (visible) put(column, row, reached - step < 0.05 && reached < 1 ? '*' : '\u00b7', true);
  }
  CITIES.forEach(({ name, label }, i) => {
    const { column, row, visible } = place(points[i]);
    if (!visible) return;
    put(column, row, '@', true);
    write(put, column + label[0], row + label[1], name);
  });
};

// ---- digiTale: a double helix made of story words. A cut travels down it, opens it and leaves new words behind.

const WORDS = ['REMIX', 'STORY', 'CUT', 'MEMORY', 'SAMPLE', 'SCENE', 'PASTE', 'VOICE', 'FRAME', 'LOOP', 'MYTH', 'EDIT'];
const NOISE = '#%&/\\<>=+*?';
const PASS = 9;

const remix: Scene = (time, put) => {
  const round = Math.floor(time / PASS);
  // The cut starts above the picture and leaves below it, so each round flows into the next.
  const cut = -6 + ((time % PASS) / PASS) * (ROWS + 12);
  const middle = COLUMNS / 2;

  for (let row = 1; row < ROWS - 1; row++) {
    const distance = row - cut;
    const opening = Math.exp(-((distance / 3) ** 2));
    const turn = row * 0.36 + time * 0.8;
    const [swing, depth] = [Math.cos(turn), Math.sin(turn)];
    const reach = 13 + opening * 5;

    if (row % 2 === 1) {
      const rung = (row - 1) / 2;
      const word = WORDS[(rung + (round + (distance < 0 ? 1 : 0)) * 5) % WORDS.length];
      const width = Math.abs(swing) * 26;
      if (width > word.length + 5) {
        const gap = (width - 4) / word.length;
        [...word].forEach((letter, i) => {
          const mixed = Math.abs(distance) < 2.5;
          const noise = NOISE[(Math.floor(time * 10) + i * 7 + row * 3) % NOISE.length];
          put(Math.round(middle - width / 2 + 2 + gap * (i + 0.5)), row, mixed ? noise : letter, true);
        });
      }
    }
    for (const side of [1, -1]) {
      const light = 0.55 - depth * side * 0.45;
      const centre = Math.round(middle + swing * side * reach + side * opening * 2 * Math.sign(swing));
      for (let i = -1; i <= 1; i++) put(centre + i, row, shade(i ? light - 0.15 : light));
    }
  }

  const line = Math.round(cut);
  if (line > 0 && line < ROWS - 1) {
    write(put, 0, line, '8<');
    for (let column = 3; column < COLUMNS; column += 2) put(column, line, '-', true);
  }
};

// ---- peaceDrop: a drop falls, its rings spread, and the water turns to face us as a peace sign.
// The sign zooms endlessly: a smaller one inside it grows and takes its place, over a turning kaleidoscope.

const FALL = 1.3;
const DROP_CYCLE = 16;
const NESTING = 3;

const toLine = (x: number, y: number, endX: number, endY: number) => {
  const along = Math.max(0, Math.min(1, (x * endX + y * endY) / (endX * endX + endY * endY)));
  return Math.hypot(x - endX * along, y - endY * along);
};

/** A fractal: the plane is folded into six mirrored slices, then folded and turned onto itself three times. */
const kaleidoscope = (distance: number, angle: number, time: number) => {
  const slice = Math.PI / 3;
  const turned = angle + time * 0.35;
  const folded = Math.abs((((turned % slice) + slice) % slice) - slice / 2);
  let [x, y] = [distance * Math.cos(folded), distance * Math.sin(folded)];
  const [sin, cos] = [Math.sin(0.6 + time * 0.13), Math.cos(0.6 + time * 0.13)];
  let glow = 0;
  for (let i = 0; i < 3; i++) {
    [x, y] = [Math.abs(x) * 1.75 - 0.62 - Math.sin(time * 0.7) * 0.12, Math.abs(y) * 1.75 - 0.4];
    [x, y] = [x * cos - y * sin, x * sin + y * cos];
    glow += Math.exp(-7 * Math.abs(Math.hypot(x, y) - 0.45 - Math.sin(time * 1.3 + i) * 0.1));
  }
  return glow;
};

const drop: Scene = (time, put) => {
  const moment = time % DROP_CYCLE;
  const since = moment - FALL;
  const facing = ease((moment - 3) / 1.6) - ease((moment - 14.2) / 1.4);
  const flat = 0.36 + facing * 0.64;
  const centre = 17 - facing * 4;

  // Each sign rests a moment, then opens while the next one grows out of its middle.
  const visit = Math.max(0, moment - 4.4) / 2.6;
  const zoom = NESTING ** ease(((visit % 1) - 0.4) / 0.6);

  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const x = ((column - COLUMNS / 2) * 0.6) / 10.5;
      const y = (centre - row) / (10.5 * flat);
      const distance = Math.hypot(x, y);
      if (distance > 1.22) continue;
      const angle = Math.atan2(y, x);

      const reached = since * 0.55;
      const ripple = since > 0 && distance < reached ? Math.sin(distance * 17 - since * 7) * Math.exp(-since * 0.16) * (1 - distance * 0.35) : 0;

      if (facing > 0.35 && distance < (facing - 0.35) * 2.2) {
        // The sign sways, twists towards its edge and breathes.
        const twist = Math.sin(time * 0.9) * 0.16 + Math.sin(time * 1.4) * 0.3 * (distance - 0.4);
        const breath = 1 + Math.sin(angle * 6 + time * 2.6) * 0.035 + Math.sin(time * 2) * 0.03;
        const [sx, sy] = [distance * Math.cos(angle + twist), distance * Math.sin(angle + twist)];
        const spokes = Math.min(toLine(sx, sy, 0, 2), toLine(sx, sy, 0, -2), toLine(sx, sy, 1.4, -1.4), toLine(sx, sy, -1.4, -1.4));
        let [sign, width] = [spokes, 0.065];
        for (let depth = 0; depth < 3; depth++) {
          const ring = Math.abs(distance - 0.95 * zoom * NESTING ** -depth * breath);
          if (ring < sign) [sign, width] = [ring, distance > 0.6 ? 0.075 : 0.05];
        }
        // Outside the largest visible ring there is no sign, only the pattern.
        const rim = zoom < 1.25 ? 0.95 * zoom * breath + 0.075 : 9;
        if (sign < width && distance < rim) {
          put(column, row, '@@%#*#%'[Math.floor((Math.sin(angle * 3 - time * 4 + distance * 7) + 1) * 3.49)], true);
          continue;
        }
        const glow = kaleidoscope(distance, angle, time) * facing;
        if (glow > 0.55 && (sign > width + 0.05 || distance >= rim)) put(column, row, shade(glow * 0.42));
        continue;
      }
      if (ripple > 0.08) put(column, row, shade(0.15 + ripple * 0.8));
      else if ((column + row * 3) % 4 === 0) put(column, row, '.');
    }
  }

  if (since < 0) {
    const row = Math.round(1 + (moment / FALL) ** 2 * 15);
    put(COLUMNS / 2, row, 'O', true);
    if (row > 2) put(COLUMNS / 2, row - 1, "'", true);
  } else if (since < 0.7) {
    const jump = Math.round(Math.sin((since / 0.7) * Math.PI) * 4);
    for (const side of [-1, 1]) put(COLUMNS / 2 + side * (2 + Math.round(since * 6)), 16 - jump, 'o', true);
  }
};

/** The kaleidoscope runs once through all colors, and is back at the page's own color when the water calms. */
const hueOf = (scene: string, time: number) => (scene === 'drop' ? Math.round(ease(((time % DROP_CYCLE) - 3.6) / 11.4) * 360) : 0);

// ---- Articles: a turning cube.

const cube: Scene = (time, put) => {
  const depth: number[] = Array(COLUMNS * ROWS).fill(Infinity);
  const tilt = 0.45 + Math.sin(time * 0.35) * 0.35;
  const [sinA, cosA, sinB, cosB] = [Math.sin(time * 0.5), Math.cos(time * 0.5), Math.sin(tilt), Math.cos(tilt)];
  // Turn around the vertical axis, then nod slowly towards the viewer and back.
  const turn = ([x, y, z]: number[]) => {
    const [side, back] = [x * cosA + z * sinA, z * cosA - x * sinA];
    return [side, y * cosB - back * sinB, y * sinB + back * cosB];
  };

  for (let face = 0; face < 6; face++) {
    const axis = face >> 1;
    const side = face % 2 ? 1 : -1;
    const [nx, ny, nz] = turn([0, 1, 2].map(i => (i === axis ? side : 0)));
    const light = shade(Math.max(0, nx * -0.4 + ny * 0.55 - nz * 0.73));
    for (let p = -1; p <= 1; p += 0.05) {
      for (let q = -1; q <= 1; q += 0.05) {
        const [x, y, z] = turn([0, 1, 2].map(i => (i === axis ? side : i === (axis + 1) % 3 ? p : q) * 0.78));
        const scale = 58 / (z + 4);
        const [column, row] = [Math.round(COLUMNS / 2 + x * scale), Math.round(ROWS / 2 - y * scale * 0.6)];
        if (z >= depth[row * COLUMNS + column]) continue;
        depth[row * COLUMNS + column] = z;
        put(column, row, light);
      }
    }
  }
};

const SCENES = { globe, remix, drop, cube };
type SceneName = keyof typeof SCENES;
export const SCENE_NAMES = Object.keys(SCENES) as SceneName[];

/** One moment of a scene as two texts of the same size: the picture, and the white marks on top. */
export const drawScene = (scene: SceneName, time: number) => {
  const layers = [0, 1].map(() => Array.from({ length: ROWS }, () => Array<string>(COLUMNS).fill(' ')));
  SCENES[scene](time, (column, row, character, mark) => {
    if (column < 0 || column >= COLUMNS || row < 0 || row >= ROWS) return;
    layers[mark ? 1 : 0][row][column] = character;
    if (mark) layers[0][row][column] = ' ';
  });
  return layers.map(rows => rows.map(line => line.join('')).join('\n'));
};

/** An animation drawn with text characters. Shown on wide screens only. */
export const AsciiScene: React.FC<{ scene: SceneName; color: string; moving: boolean }> = ({ scene, color, moving }) => {
  const baseRef = useRef<HTMLPreElement>(null);
  const markRef = useRef<HTMLPreElement>(null);

  useFrames(time => {
    if (!baseRef.current || !markRef.current || baseRef.current.offsetParent === null) return;
    [baseRef.current.textContent, markRef.current.textContent] = drawScene(scene, time);
    baseRef.current.style.filter = `hue-rotate(${hueOf(scene, time)}deg)`;
  }, 16, moving, 5, scene);

  return (
    <div aria-hidden="true" className="hidden xl:block relative shrink-0 select-none overflow-hidden text-[11px] 2xl:text-[13px] leading-none" style={{ width: `${COLUMNS}ch`, height: `${ROWS}em` }}>
      <pre ref={baseRef} style={{ color }} />
      <pre ref={markRef} className="absolute inset-0 text-white font-bold" />
    </div>
  );
};
