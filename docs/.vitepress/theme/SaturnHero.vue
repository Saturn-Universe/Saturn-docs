<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useData } from 'vitepress';

const { isDark } = useData();
const canvasRef = ref<HTMLCanvasElement | null>(null);

const TAU = Math.PI * 2;
const CAMERA_DISTANCE = 12;
const DEFAULT_YAW = 0.25;
const DEFAULT_PITCH = 0.36;
const TILT_Z = -0.32;
const COS_T = Math.cos(TILT_Z);
const SIN_T = Math.sin(TILT_Z);

const RING_RADII = [1.38, 1.48, 1.58, 1.68, 1.92, 2.04, 2.16] as const;
const OUTER_RING_START = 4;
const RING_SAMPLES = 220;
const RING_LIGHT = { x: -0.54, y: -0.42, z: 0.73 };
const RING_LIGHT_LEN = Math.hypot(RING_LIGHT.x, RING_LIGHT.y, RING_LIGHT.z);

interface ThemePalette {
  ambient: number;
  diffuse: number;
  limbExp: number;
  glyphs: readonly string[];
  planetColors: readonly string[];
  fallbackBg: string;
  ringFill: (i: number, outer: boolean) => string;
}

const THEMES: Record<'dark' | 'light', ThemePalette> = {
  dark: {
    ambient: 0.15,
    diffuse: 0.85,
    limbExp: 0.35,
    glyphs: [' ', '·', ':', ';', '+', '*', '#'],
    planetColors: ['#33251f', '#58382b', '#8b593d', '#bd8155', '#e7b584', '#ffe0af'],
    fallbackBg: '#1b1b1f',
    ringFill: (i, outer) => {
      const r = outer ? 80 + 75 * i : 109 + 136 * i;
      const g = outer ? 109 + 82 * i : 70 + 124 * i;
      const b = outer ? 139 + 90 * i : 51 + 108 * i;
      return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${(0.28 + 0.7 * i).toFixed(3)})`;
    },
  },
  light: {
    ambient: 0.3,
    diffuse: 0.7,
    limbExp: 0.32,
    glyphs: ['·', '·', ':', ';', '+', '*', '#'],
    planetColors: ['#a87c59', '#a36c46', '#985731', '#874521', '#753716', '#642e0f'],
    fallbackBg: '#ffffff',
    ringFill: (i, outer) => {
      const ink = clamp(0.28 + 0.72 * i, 0, 1);
      const r = outer ? 114 - 64 * ink : 177 - 80 * ink;
      const g = outer ? 146 - 52 * ink : 115 - 64 * ink;
      const b = outer ? 174 - 41 * ink : 73 - 45 * ink;
      return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${(0.32 + 0.64 * ink).toFixed(3)})`;
    },
  },
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(lo: number, hi: number, v: number): number {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface RingPoint {
  pt: Vec3;
  brightness: number;
  radius: number;
}

function buildRingLayers(ringPhase: number): RingPoint[][] {
  return RING_RADII.map((r, layer) =>
    Array.from({ length: RING_SAMPLES }, (_, i) => {
      const a = ((i + layer * 0.19) * TAU) / RING_SAMPLES + ringPhase;
      const x0 = r * Math.cos(a);
      const pt = { x: x0 * COS_T, y: x0 * SIN_T, z: r * Math.sin(a) };
      const projSun = pt.x * RING_LIGHT.x + pt.y * RING_LIGHT.y + pt.z * RING_LIGHT.z;
      const perpDist = Math.sqrt(Math.max(0, r * r - (projSun / RING_LIGHT_LEN) ** 2));
      const shadowFactor = projSun < 0 ? 0.28 + 0.72 * smoothstep(0.74, 1.28, perpDist) : 1;
      const sunBias = 0.86 + 0.14 * (projSun / r);
      const shimmer = i % 17 === 0 ? 1.12 : 1.0;
      return {
        pt,
        brightness: clamp(shadowFactor * sunBias * (layer < OUTER_RING_START ? 0.9 : 0.74) * shimmer, 0, 1),
        radius: i % 17 === 0 ? 1.12 : 0.86,
      };
    }),
  );
}

let rafId = 0;
let observer: ResizeObserver | null = null;
let redrawNow: (() => void) | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cw = 420;
  let ch = 320;
  let camYaw = DEFAULT_YAW;
  let camPitch = DEFAULT_PITCH;
  let targetYaw = DEFAULT_YAW;
  let targetPitch = DEFAULT_PITCH;
  let spin = 0.4;
  let ringPhase = 0;
  let lastTs = 0;
  let pointer: { id: number; x: number; y: number } | null = null;

  const getDiscBg = (palette: ThemePalette): string => {
    const cssBg = getComputedStyle(document.documentElement).getPropertyValue('--vp-c-bg').trim();
    return cssBg || palette.fallbackBg;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    cw = Math.max(1, rect.width);
    ch = Math.max(1, rect.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = () => {
    const palette = isDark.value ? THEMES.dark : THEMES.light;
    ctx.clearRect(0, 0, cw, ch);

    const cx = cw / 2;
    const cy = ch / 2;
    const r = Math.max(52, Math.min(cw * 0.215, ch * 0.34, 112));

    const cosY = Math.cos(camYaw);
    const sinY = Math.sin(camYaw);
    const cosP = Math.cos(camPitch);
    const sinP = Math.sin(camPitch);

    const rotate = ({ x, y, z }: Vec3): Vec3 => {
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      return { x: x1, y: y * cosP + z1 * sinP, z: -y * sinP + z1 * cosP };
    };

    const project = (p: Vec3) => {
      const scale = CAMERA_DISTANCE / Math.max(3.5, CAMERA_DISTANCE - p.z);
      return { x: cx + p.x * r * scale, y: cy + p.y * r * scale, z: p.z };
    };

    const layers = buildRingLayers(ringPhase);
    const rear: Array<{ x: number; y: number; i: number; radius: number; outer: boolean }> = [];
    const front: typeof rear = [];

    for (const [index, layer] of layers.entries()) {
      const outer = index >= OUTER_RING_START;
      for (const { pt, brightness, radius } of layer) {
        const p = project(rotate(pt));
        const depthEase = 0.44 + 0.56 * (0.5 + 0.5 * Math.tanh(p.z * 0.85));
        (p.z < 0 ? rear : front).push({ x: p.x, y: p.y, i: depthEase * brightness, radius, outer });
      }
    }

    const paintRings = (pts: typeof rear) => {
      for (const { x, y, i, radius, outer } of pts) {
        ctx.fillStyle = palette.ringFill(i, outer);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
      }
    };

    // 1. Rear rings
    paintRings(rear);

    // 2. Occluding planet disc matched seamlessly to page background
    ctx.fillStyle = getDiscBg(palette);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.99, 0, TAU);
    ctx.fill();

    // 3. CTF Mode ASCII sphere shading
    const cell = clamp(r / 12, 7.6, 10);
    ctx.font = `${(cell * 1.15).toFixed(1)}px ui-monospace, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const axis = rotate({ x: -SIN_T, y: COS_T, z: 0 });
    const meridian = rotate({ x: COS_T, y: SIN_T, z: 0 });
    const equator = rotate({ x: 0, y: 0, z: 1 });
    const cosS = Math.cos(spin);
    const sinS = Math.sin(spin);
    const bound = Math.floor(r / cell) * cell;

    for (let dy = -bound; dy <= bound; dy += cell) {
      for (let dx = -bound; dx <= bound; dx += cell) {
        const nx = dx / r;
        const ny = dy / r;
        const rr = nx * nx + ny * ny;
        if (rr > 1) continue;
        const nz = Math.sqrt(1 - rr);
        const light = Math.max(0, -0.52 * nx - 0.44 * ny + 0.73 * nz);
        const lat = axis.x * nx + axis.y * ny + axis.z * nz;
        const lon =
          (meridian.x * nx + meridian.y * ny + meridian.z * nz) * cosS +
          (equator.x * nx + equator.y * ny + equator.z * nz) * sinS;
        const belts =
          0.071 * Math.sin(lat * 29 + 0.38 * Math.sin(lon * 8)) + 0.032 * Math.cos(lat * 61 + lon);

        const tone = clamp(
          (palette.ambient + palette.diffuse * light + belts) * Math.pow(nz, palette.limbExp),
          0,
          1,
        );
        const glyph = palette.glyphs[Math.round(tone * (palette.glyphs.length - 1))];
        if (glyph === ' ') continue;
        ctx.fillStyle =
          palette.planetColors[Math.round(tone * (palette.planetColors.length - 1))];
        ctx.fillText(glyph, cx + dx, cy + dy);
      }
    }

    // 4. Front rings
    paintRings(front);
  };

  redrawNow = render;

  const onPointerDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    targetYaw += (e.clientX - pointer.x) * 0.008;
    targetPitch = clamp(targetPitch + (e.clientY - pointer.y) * 0.008, -1.1, 1.1);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (reducedMotion) {
      camYaw = targetYaw;
      camPitch = targetPitch;
      render();
    }
  };
  const stopDrag = (e: PointerEvent) => {
    if (pointer && e.pointerId === pointer.id) pointer = null;
  };
  const onDoubleClick = () => {
    targetYaw = DEFAULT_YAW;
    targetPitch = DEFAULT_PITCH;
    if (reducedMotion) {
      camYaw = DEFAULT_YAW;
      camPitch = DEFAULT_PITCH;
      render();
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);
  canvas.addEventListener('dblclick', onDoubleClick);

  observer = new ResizeObserver(() => {
    resize();
    render();
  });
  observer.observe(canvas);
  resize();

  if (reducedMotion) {
    render();
  } else {
    const tick = (ts: number) => {
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      spin = (spin + dt * 0.35) % TAU;
      ringPhase = (ringPhase + dt * 0.08) % TAU;
      camYaw += (targetYaw - camYaw) * Math.min(1, dt * 10);
      camPitch += (targetPitch - camPitch) * Math.min(1, dt * 10);
      render();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  onUnmounted(() => {
    cancelAnimationFrame(rafId);
    observer?.disconnect();
    observer = null;
    redrawNow = null;
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', stopDrag);
    canvas.removeEventListener('pointercancel', stopDrag);
    canvas.removeEventListener('dblclick', onDoubleClick);
  });
});

watch(isDark, () => {
  requestAnimationFrame(() => redrawNow?.());
});
</script>

<template>
  <div class="saturn-hero-wrap">
    <canvas
      ref="canvasRef"
      class="saturn-hero-canvas"
      role="img"
      aria-label="Saturn 3D ASCII planet with rings"
      title="Drag to rotate · Double-click to reset"
    />
  </div>
</template>
