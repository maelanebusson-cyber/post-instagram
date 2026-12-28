import { EMERYS_GREEN_BRAND, INK_THEMES } from '../data/defaultReel';
import type { ReelScene, SketchMotif, WhiteboardSettings } from '../types/reel';

export const REEL_WIDTH = 1080;
export const REEL_HEIGHT = 1920;

export interface LogoVariants {
  dark: HTMLCanvasElement;
  light: HTMLCanvasElement;
}

interface Point {
  x: number;
  y: number;
}

interface StrokeSpec {
  points: Point[];
  color: string;
  width: number;
  start: number; // 0..1 within scene
  end: number;   // 0..1 within scene
  dash?: number[];
  fill?: string;
  closed?: boolean;
  seed: number;
}

interface LabelSpec {
  text: string;
  x: number;
  y: number;
  start: number;
  size: number;
  color: string;
  weight?: string;
  italic?: boolean;
  serif?: boolean;
  align?: CanvasTextAlign;
  highlightBg?: string;
}

interface RenderPalette {
  isDark: boolean;
  bg: string;
  cardFill: string;
  ink: string;
  accent: string;
  highlightBg: string;
  warn: string;
  muted: string;
  divider: string;
  penBarrel: string;
}

let cachedLightPaperCanvas: HTMLCanvasElement | null = null;
let cachedGreenPaperCanvas: HTMLCanvasElement | null = null;

function getLightPaperCanvas(): HTMLCanvasElement {
  if (cachedLightPaperCanvas) return cachedLightPaperCanvas;
  const c = document.createElement('canvas');
  c.width = 540;
  c.height = 960;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#FDFDFB';
    g.fillRect(0, 0, c.width, c.height);
    let s = 1337;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < 6500; i++) {
      const x = rand() * c.width;
      const y = rand() * c.height;
      const alpha = rand() * 0.028;
      g.fillStyle =
        rand() > 0.5 ? `rgba(23,28,26,${alpha})` : `rgba(180,174,162,${alpha * 1.4})`;
      g.fillRect(x, y, 1.5, 1.5);
    }
    g.fillStyle = 'rgba(23, 28, 26, 0.03)';
    for (let x = 36; x < c.width; x += 36) {
      for (let y = 36; y < c.height; y += 36) {
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  cachedLightPaperCanvas = c;
  return c;
}

function getGreenPaperCanvas(): HTMLCanvasElement {
  if (cachedGreenPaperCanvas) return cachedGreenPaperCanvas;
  const c = document.createElement('canvas');
  c.width = 540;
  c.height = 960;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = EMERYS_GREEN_BRAND.bg;
    g.fillRect(0, 0, c.width, c.height);
    let s = 4242;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < 6500; i++) {
      const x = rand() * c.width;
      const y = rand() * c.height;
      const alpha = rand() * 0.032;
      g.fillStyle =
        rand() > 0.5
          ? `rgba(247,246,242,${alpha})`
          : `rgba(8,25,19,${alpha * 1.6})`;
      g.fillRect(x, y, 1.5, 1.5);
    }
    g.fillStyle = 'rgba(196, 162, 91, 0.045)';
    for (let x = 36; x < c.width; x += 36) {
      for (let y = 36; y < c.height; y += 36) {
        g.fillRect(x, y, 1, 1);
      }
    }
  }
  cachedGreenPaperCanvas = c;
  return c;
}

/**
 * Loads the Émerys Conseil logo PNG, removes its near-white background cleanly,
 * trims empty margins, and generates both the original dark variant (for Fond Blanc)
 * and a crisp pure-white variant (for Fond Vert Émerys #153D30, matching post_9ddbb19d.png).
 */
export function loadTrimmedLogoVariants(url: string): Promise<LogoVariants> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const temp = document.createElement('canvas');
      temp.width = w;
      temp.height = h;
      const ctx = temp.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
          if (lum > 236 && maxDiff < 16) {
            data[idx + 3] = 0;
          } else if (lum > 210 && maxDiff < 22) {
            const alphaFactor = Math.max(0, Math.min(1, (236 - lum) / 26));
            data[idx + 3] = Math.round(data[idx + 3] * alphaFactor);
          }

          if (data[idx + 3] > 18) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      const pad = 12;
      const cropX = maxX > minX ? Math.max(0, minX - pad) : 0;
      const cropY = maxY > minY ? Math.max(0, minY - pad) : 0;
      const cropW = maxX > minX ? Math.min(w - cropX, maxX - minX + pad * 2) : w;
      const cropH = maxY > minY ? Math.min(h - cropY, maxY - minY + pad * 2) : h;

      const dark = document.createElement('canvas');
      dark.width = cropW;
      dark.height = cropH;
      const dCtx = dark.getContext('2d');
      dCtx?.drawImage(temp, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

      // Build crisp pure-white monochrome variant for dark Émerys green canvas
      const light = document.createElement('canvas');
      light.width = cropW;
      light.height = cropH;
      const lCtx = light.getContext('2d');
      if (lCtx) {
        lCtx.drawImage(dark, 0, 0);
        const lImg = lCtx.getImageData(0, 0, cropW, cropH);
        const ld = lImg.data;
        for (let i = 0; i < ld.length; i += 4) {
          if (ld[i + 3] > 0) {
            ld[i] = 247;
            ld[i + 1] = 246;
            ld[i + 2] = 242;
          }
        }
        lCtx.putImageData(lImg, 0, 0);
      }

      resolve({ dark, light });
    };
    img.onerror = () => reject(new Error('Impossible de charger le logo Émerys Conseil.'));
    img.src = url;
  });
}

function resolvePalette(settings: WhiteboardSettings): RenderPalette {
  if (settings.version === 'emerys_green') {
    return {
      isDark: true,
      bg: EMERYS_GREEN_BRAND.bg,
      cardFill: 'rgba(16, 49, 38, 0.72)',
      ink: EMERYS_GREEN_BRAND.ink,
      accent: EMERYS_GREEN_BRAND.accent,
      highlightBg: EMERYS_GREEN_BRAND.highlightBg,
      warn: EMERYS_GREEN_BRAND.warn,
      muted: EMERYS_GREEN_BRAND.muted,
      divider: EMERYS_GREEN_BRAND.divider,
      penBarrel: EMERYS_GREEN_BRAND.accent,
    };
  }

  const theme = INK_THEMES[settings.inkTheme] || INK_THEMES.emerys;
  return {
    isDark: false,
    bg: '#FFFFFF',
    cardFill: '#FFFFFF',
    ink: theme.ink,
    accent: theme.accent,
    highlightBg: theme.highlightBg,
    warn: theme.warn,
    muted: theme.muted,
    divider: 'rgba(23, 28, 26, 0.12)',
    penBarrel: theme.accent,
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function seededNoise(seed: number, i: number): number {
  const n = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453123;
  return (n - Math.floor(n)) * 2 - 1;
}

function sampleCircle(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 36,
  startAngle = 0,
  endAngle = Math.PI * 2,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / steps;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return pts;
}

function sampleLine(x1: number, y1: number, x2: number, y2: number, steps = 14): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
  }
  return pts;
}

function sampleQuad(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  steps = 22,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push({
      x: inv * inv * x1 + 2 * inv * t * cx + t * t * x2,
      y: inv * inv * y1 + 2 * inv * t * cy + t * t * y2,
    });
  }
  return pts;
}

function sampleRect(x: number, y: number, w: number, h: number, stepsPerSide = 8): Point[] {
  return [
    ...sampleLine(x, y, x + w, y, stepsPerSide),
    ...sampleLine(x + w, y, x + w, y + h, stepsPerSide).slice(1),
    ...sampleLine(x + w, y + h, x, y + h, stepsPerSide).slice(1),
    ...sampleLine(x, y + h, x, y, stepsPerSide).slice(1),
  ];
}

function drawSketchStroke(
  ctx: CanvasRenderingContext2D,
  stroke: StrokeSpec,
  sceneProgress: number,
  boilFrame: number,
  jitterEnabled: boolean,
): Point | null {
  if (sceneProgress <= stroke.start || stroke.points.length < 2) return null;

  const rawT = (sceneProgress - stroke.start) / Math.max(0.001, stroke.end - stroke.start);
  const progress = easeOutCubic(rawT);

  const jitterAmp = jitterEnabled ? 0.95 : 0.35;
  const phaseSeed = stroke.seed + (jitterEnabled ? boilFrame * 0.37 : 0);

  const wobbled: Point[] = stroke.points.map((pt, idx) => {
    const isEnd = idx === 0 || idx === stroke.points.length - 1;
    const amp = isEnd ? jitterAmp * 0.35 : jitterAmp;
    return {
      x: pt.x + seededNoise(phaseSeed, idx * 2) * amp,
      y: pt.y + seededNoise(phaseSeed, idx * 2 + 1) * amp,
    };
  });

  const segLengths: number[] = [0];
  let totalLen = 0;
  for (let i = 1; i < wobbled.length; i++) {
    const dx = wobbled[i].x - wobbled[i - 1].x;
    const dy = wobbled[i].y - wobbled[i - 1].y;
    totalLen += Math.hypot(dx, dy);
    segLengths.push(totalLen);
  }

  const targetLen = totalLen * progress;
  let tip: Point = wobbled[0];

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = Math.max(2.4, stroke.width * 0.72);
  if (stroke.dash) ctx.setLineDash(stroke.dash);

  if (stroke.fill && progress > 0.78) {
    const fillAlpha = clamp01((progress - 0.78) / 0.22);
    ctx.save();
    ctx.globalAlpha = fillAlpha;
    ctx.fillStyle = stroke.fill;
    ctx.beginPath();
    ctx.moveTo(wobbled[0].x, wobbled[0].y);
    for (let i = 1; i < wobbled.length; i++) {
      ctx.lineTo(wobbled[i].x, wobbled[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.moveTo(wobbled[0].x, wobbled[0].y);

  for (let i = 1; i < wobbled.length; i++) {
    if (segLengths[i] <= targetLen) {
      ctx.lineTo(wobbled[i].x, wobbled[i].y);
      tip = wobbled[i];
    } else {
      const prevLen = segLengths[i - 1];
      const segLen = segLengths[i] - prevLen;
      const frac = segLen > 0 ? (targetLen - prevLen) / segLen : 0;
      tip = {
        x: wobbled[i - 1].x + (wobbled[i].x - wobbled[i - 1].x) * frac,
        y: wobbled[i - 1].y + (wobbled[i].y - wobbled[i - 1].y) * frac,
      };
      ctx.lineTo(tip.x, tip.y);
      break;
    }
  }

  ctx.stroke();

  if (stroke.width >= 5 && !stroke.dash) {
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = Math.max(1.5, stroke.width * 0.36);
    ctx.translate(1.4, 1.2);
    ctx.stroke();
  }

  ctx.restore();

  return rawT < 1 ? tip : null;
}

function drawPenNib(ctx: CanvasRenderingContext2D, tip: Point, palette: RenderPalette) {
  ctx.save();
  ctx.translate(tip.x, tip.y);
  ctx.rotate(-Math.PI / 5.2);

  // Soft shadow on canvas
  ctx.fillStyle = palette.isDark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(23, 28, 26, 0.10)';
  ctx.beginPath();
  ctx.ellipse(24, 16, 26, 8, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Fineliner metal tip
  ctx.fillStyle = palette.isDark ? '#F2EFE8' : '#2B3330';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(22, -7);
  ctx.lineTo(22, 7);
  ctx.closePath();
  ctx.fill();

  // Metallic collar
  ctx.fillStyle = palette.isDark ? '#D6C8A2' : '#D6D3CC';
  ctx.fillRect(22, -8, 12, 16);

  // Studio pen barrel (emerald on white, warm gold on Émerys green)
  ctx.fillStyle = palette.penBarrel;
  ctx.beginPath();
  ctx.roundRect(34, -10.5, 132, 21, [2, 10, 10, 2]);
  ctx.fill();

  // Subtle barrel highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(38, -6.5, 118, 4);

  // Pen clip
  ctx.fillStyle = palette.isDark ? '#F7F6F2' : '#E8E5DF';
  ctx.fillRect(102, -14, 48, 4);

  ctx.restore();
}

function getMotifBlueprint(
  motif: SketchMotif,
  palette: RenderPalette,
  sceneProgress: number,
): { strokes: StrokeSpec[]; labels: LabelSpec[]; customDraw?: (ctx: CanvasRenderingContext2D) => void } {
  const { ink, accent, warn, muted, highlightBg: softFill, cardFill } = palette;

  // =========================================================================
  // REEL 3 MOTIFS — Rendement réel & Inflation (newly uploaded 53.5s video)
  // =========================================================================

  if (motif === 'sleeping_account_risk') {
    const strokes: StrokeSpec[] = [
      // Left: Minimalist sleeping bank card
      { points: sampleRect(172, 622, 318, 198), color: ink, fill: cardFill, width: 4.8, start: 0.02, end: 0.22, seed: 401 },
      { points: sampleLine(174, 672, 488, 672), color: ink, width: 4.2, start: 0.16, end: 0.24, seed: 402 },
      { points: sampleRect(208, 704, 48, 34), color: accent, fill: softFill, width: 3.8, start: 0.22, end: 0.30, seed: 403 },
      { points: sampleLine(208, 772, 346, 772), color: muted, width: 3.8, start: 0.28, end: 0.35, seed: 404 },

      // Right: Minimalist security shield
      {
        points: [
          ...sampleLine(646, 594, 856, 594, 10),
          ...sampleLine(856, 594, 856, 722, 10).slice(1),
          ...sampleQuad(856, 722, 848, 820, 751, 868, 14).slice(1),
          ...sampleQuad(751, 868, 654, 820, 646, 722, 14).slice(1),
          ...sampleLine(646, 722, 646, 594, 10).slice(1),
        ],
        color: accent,
        fill: softFill,
        width: 5,
        start: 0.34,
        end: 0.56,
        seed: 405,
      },
      // Question mark inside shield
      {
        points: [
          ...sampleQuad(718, 668, 722, 632, 756, 636, 10),
          ...sampleQuad(756, 636, 792, 640, 784, 680, 10).slice(1),
          ...sampleQuad(784, 680, 776, 706, 751, 718, 10).slice(1),
          ...sampleLine(751, 718, 751, 744, 6).slice(1),
        ],
        color: ink,
        width: 6,
        start: 0.52,
        end: 0.68,
        seed: 406,
      },
      { points: sampleCircle(751, 776, 6, 6, 14), color: ink, fill: ink, width: 4, start: 0.66, end: 0.72, seed: 407 },

      // Clean strike-through over italic "sans risque" (matching reference crossed-out serif style)
      { points: sampleLine(414, 520, 666, 520), color: warn, width: 4.5, start: 0.74, end: 0.90, seed: 408 },
    ];

    const labels: LabelSpec[] = [
      { text: 'sans risque', x: 540, y: 520, start: 0.36, size: 42, color: muted, italic: true, serif: true },
      { text: 'Zzz…', x: 330, y: 584, start: 0.24, size: 32, color: muted, italic: true, serif: true },
      { text: '€', x: 432, y: 724, start: 0.30, size: 34, color: accent, weight: '700', serif: true },
      { text: 'Pas forcément', x: 751, y: 920, start: 0.78, size: 30, color: warn, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'inflation_prices_rise') {
    const strokes: StrokeSpec[] = [
      // Clean baseline & ascending trend arrow
      { points: sampleLine(196, 868, 884, 868), color: ink, width: 4.5, start: 0.02, end: 0.16, seed: 410 },
      { points: sampleQuad(218, 824, 515, 748, 838, 534, 28), color: warn, width: 6.5, start: 0.14, end: 0.46, seed: 411 },
      { points: sampleLine(798, 534, 842, 532), color: warn, width: 6, start: 0.44, end: 0.50, seed: 412 },
      { points: sampleLine(830, 574, 842, 532), color: warn, width: 6, start: 0.46, end: 0.52, seed: 413 },

      // 3 ascending minimalist price tags along the curve
      {
        points: [
          { x: 248, y: 702 }, { x: 326, y: 702 }, { x: 350, y: 734 }, { x: 326, y: 766 }, { x: 248, y: 766 }, { x: 248, y: 702 },
        ],
        color: ink,
        fill: cardFill,
        width: 4.2,
        start: 0.34,
        end: 0.48,
        seed: 414,
      },
      {
        points: [
          { x: 472, y: 632 }, { x: 556, y: 632 }, { x: 582, y: 666 }, { x: 556, y: 700 }, { x: 472, y: 700 }, { x: 472, y: 632 },
        ],
        color: accent,
        fill: softFill,
        width: 4.5,
        start: 0.52,
        end: 0.68,
        seed: 415,
      },
      {
        points: [
          { x: 696, y: 554 }, { x: 786, y: 554 }, { x: 816, y: 592 }, { x: 786, y: 630 }, { x: 696, y: 630 }, { x: 696, y: 554 },
        ],
        color: warn,
        fill: softFill,
        width: 4.8,
        start: 0.70,
        end: 0.88,
        seed: 416,
      },
    ];

    const labels: LabelSpec[] = [
      { text: '€', x: 292, y: 735, start: 0.44, size: 28, color: ink, weight: '600' },
      { text: '€€', x: 520, y: 667, start: 0.64, size: 30, color: accent, weight: '700' },
      { text: '€€€', x: 748, y: 593, start: 0.82, size: 32, color: warn, weight: '700' },
      { text: 'Biens & Services ↑', x: 540, y: 922, start: 0.72, size: 30, color: muted, italic: true, serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'ten_k_zero_interest') {
    const strokes: StrokeSpec[] = [
      // Clean minimalist banknote / account box centered
      { points: sampleRect(280, 560, 520, 186), color: ink, fill: cardFill, width: 5, start: 0.04, end: 0.28, seed: 420 },
      { points: sampleRect(298, 578, 484, 150), color: muted, width: 2.8, start: 0.22, end: 0.36, seed: 421 },
      // Flat horizontal 0% baseline underneath
      { points: sampleLine(200, 842, 742, 842, 22), color: warn, width: 6, start: 0.42, end: 0.68, seed: 422 },
      { points: sampleCircle(210, 842, 10, 10, 16), color: ink, fill: ink, width: 4, start: 0.40, end: 0.46, seed: 423 },
      // Hand-drawn circle around "0 %"
      { points: sampleCircle(830, 842, 62, 46, 28), color: warn, fill: softFill, width: 4.8, start: 0.68, end: 0.86, seed: 424 },
    ];

    const labels: LabelSpec[] = [
      { text: '10 000 €', x: 540, y: 656, start: 0.22, size: 68, color: ink, weight: '700', serif: true },
      { text: '0 %', x: 830, y: 845, start: 0.76, size: 38, color: warn, weight: '700', serif: true },
      { text: 'Aucun intérêt', x: 468, y: 896, start: 0.62, size: 28, color: muted, italic: true, serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'inflation_three_percent') {
    const strokes: StrokeSpec[] = [
      // Clean horizontal baseline
      { points: sampleLine(196, 868, 884, 868), color: ink, width: 4.5, start: 0.02, end: 0.16, seed: 430 },
      // 3 rising minimalist columns (An 1 -> An 2 -> An 3)
      { points: sampleRect(264, 756, 126, 112), color: ink, fill: cardFill, width: 4.5, start: 0.14, end: 0.30, seed: 431 },
      { points: sampleRect(474, 682, 126, 186), color: accent, fill: softFill, width: 4.8, start: 0.30, end: 0.48, seed: 432 },
      { points: sampleRect(684, 594, 126, 274), color: warn, fill: softFill, width: 5, start: 0.48, end: 0.66, seed: 433 },
      // Curved upward arrow sweeping above columns
      { points: sampleQuad(296, 706, 520, 560, 766, 514, 24), color: warn, width: 6, start: 0.62, end: 0.84, seed: 434 },
      { points: sampleLine(730, 504, 770, 513), color: warn, width: 5.5, start: 0.81, end: 0.88, seed: 435 },
      { points: sampleLine(746, 544, 770, 513), color: warn, width: 5.5, start: 0.83, end: 0.90, seed: 436 },
    ];

    const labels: LabelSpec[] = [
      { text: '+3 % / an', x: 468, y: 530, start: 0.68, size: 46, color: warn, weight: '700', serif: true },
      { text: 'Prix', x: 747, y: 734, start: 0.60, size: 28, color: warn, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'yield_vs_inflation') {
    const strokes: StrokeSpec[] = [
      // Refined balance scale central pillar & base
      { points: sampleLine(540, 560, 540, 862), color: ink, width: 5, start: 0.04, end: 0.22, seed: 440 },
      { points: sampleLine(430, 862, 650, 862), color: ink, width: 5.5, start: 0.16, end: 0.28, seed: 441 },
      // Tilted beam (Inflation side slightly heavier)
      { points: sampleLine(272, 616, 808, 662), color: accent, width: 5.5, start: 0.26, end: 0.44, seed: 442 },
      { points: sampleCircle(540, 639, 12, 12, 16), color: accent, fill: cardFill, width: 4.5, start: 0.40, end: 0.46, seed: 443 },

      // Left pan: Rendement
      { points: sampleLine(272, 616, 224, 738), color: ink, width: 3.8, start: 0.44, end: 0.54, seed: 444 },
      { points: sampleLine(272, 616, 320, 738), color: ink, width: 3.8, start: 0.46, end: 0.56, seed: 445 },
      { points: sampleQuad(204, 738, 272, 774, 340, 738, 16), color: accent, fill: softFill, width: 4.8, start: 0.54, end: 0.66, seed: 446 },

      // Right pan: Inflation (lower/heavier)
      { points: sampleLine(808, 662, 760, 784), color: ink, width: 3.8, start: 0.62, end: 0.72, seed: 447 },
      { points: sampleLine(808, 662, 856, 784), color: ink, width: 3.8, start: 0.64, end: 0.74, seed: 448 },
      { points: sampleQuad(740, 784, 808, 820, 876, 784, 16), color: warn, fill: softFill, width: 4.8, start: 0.72, end: 0.86, seed: 449 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Rendement', x: 272, y: 716, start: 0.58, size: 32, color: accent, weight: '700', serif: true },
      { text: 'Inflation', x: 808, y: 762, start: 0.76, size: 32, color: warn, weight: '700', serif: true },
      { text: 'vs', x: 540, y: 524, start: 0.42, size: 34, color: muted, italic: true, serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'negative_real_yield') {
    const strokes: StrokeSpec[] = [
      // Clean horizontal axis
      { points: sampleLine(188, 846, 892, 846), color: ink, width: 4.8, start: 0.02, end: 0.14, seed: 450 },

      // Left Bar: Placement 2 %
      { points: sampleRect(248, 676, 174, 170), color: accent, fill: softFill, width: 5, start: 0.12, end: 0.30, seed: 451 },

      // Right Bar: Inflation 3 % (taller)
      { points: sampleRect(508, 590, 174, 256), color: warn, fill: softFill, width: 5, start: 0.30, end: 0.50, seed: 452 },

      // Dotted inflation line projecting across left bar to reveal the -1 % deficit
      { points: sampleLine(232, 590, 712, 590, 20), color: warn, width: 3.5, dash: [8, 8], start: 0.48, end: 0.62, seed: 453 },

      // Bracket on the right showing the negative gap (−1 % réel)
      { points: sampleLine(724, 590, 744, 590), color: warn, width: 4, start: 0.60, end: 0.65, seed: 454 },
      { points: sampleLine(744, 590, 744, 676), color: warn, width: 4.5, start: 0.63, end: 0.72, seed: 455 },
      { points: sampleLine(724, 676, 744, 676), color: warn, width: 4, start: 0.70, end: 0.75, seed: 456 },

      // Subtle underline / cross on "fiscalité"
      { points: sampleQuad(390, 930, 540, 922, 690, 928, 14), color: muted, width: 3, dash: [6, 6], start: 0.80, end: 0.92, seed: 457 },
    ];

    const labels: LabelSpec[] = [
      { text: '+2 %', x: 335, y: 762, start: 0.22, size: 46, color: accent, weight: '700', serif: true },
      { text: 'Placement', x: 335, y: 884, start: 0.26, size: 24, color: muted, weight: '500' },
      { text: '3 %', x: 595, y: 718, start: 0.40, size: 46, color: warn, weight: '700', serif: true },
      { text: 'Inflation', x: 595, y: 884, start: 0.44, size: 24, color: muted, weight: '500' },
      { text: '−1 % réel', x: 836, y: 634, start: 0.68, size: 36, color: warn, weight: '700', serif: true },
      { text: 'hors fiscalité', x: 540, y: 924, start: 0.82, size: 26, color: muted, italic: true, serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'emerys_subscribe_outro') {
    const strokes: StrokeSpec[] = [
      // Faceted Émerys gem crest centered at top of illustration
      {
        points: [
          { x: 512, y: 516 },
          { x: 568, y: 516 },
          { x: 590, y: 548 },
          { x: 590, y: 604 },
          { x: 568, y: 636 },
          { x: 512, y: 636 },
          { x: 490, y: 604 },
          { x: 490, y: 548 },
          { x: 512, y: 516 },
        ],
        color: accent,
        fill: softFill,
        width: 4.8,
        start: 0.04,
        end: 0.24,
        seed: 460,
      },
      {
        points: [
          { x: 526, y: 542 },
          { x: 554, y: 542 },
          { x: 566, y: 560 },
          { x: 566, y: 592 },
          { x: 554, y: 610 },
          { x: 526, y: 610 },
          { x: 514, y: 592 },
          { x: 514, y: 560 },
          { x: 526, y: 542 },
        ],
        color: accent,
        width: 3.2,
        start: 0.18,
        end: 0.30,
        seed: 461,
      },

      // Minimalist open book underneath gem (culture financière)
      { points: sampleQuad(394, 706, 466, 684, 540, 710, 14), color: ink, width: 4.4, start: 0.26, end: 0.38, seed: 462 },
      { points: sampleQuad(540, 710, 614, 684, 686, 706, 14), color: ink, width: 4.4, start: 0.30, end: 0.42, seed: 463 },
      { points: sampleLine(394, 706, 394, 766), color: ink, width: 4.2, start: 0.36, end: 0.42, seed: 464 },
      { points: sampleLine(686, 706, 686, 766), color: ink, width: 4.2, start: 0.38, end: 0.44, seed: 465 },
      { points: sampleLine(540, 710, 540, 770), color: ink, width: 3.8, start: 0.40, end: 0.46, seed: 466 },
      { points: sampleQuad(394, 766, 466, 746, 540, 770, 14), color: ink, width: 4.2, start: 0.42, end: 0.50, seed: 467 },
      { points: sampleQuad(540, 770, 614, 746, 686, 766, 14), color: ink, width: 4.2, start: 0.44, end: 0.52, seed: 468 },

      // Curved downward arrow pointing to "S'abonner" (matching reference outro!)
      { points: sampleQuad(536, 796, 558, 834, 540, 868, 14), color: accent, width: 4.8, start: 0.58, end: 0.72, seed: 469 },
      { points: sampleLine(524, 852, 540, 870), color: accent, width: 4.8, start: 0.69, end: 0.75, seed: 470 },
      { points: sampleLine(556, 854, 540, 870), color: accent, width: 4.8, start: 0.71, end: 0.77, seed: 471 },

      // Clean rounded subscribe frame
      { points: sampleRect(392, 886, 296, 76), color: accent, fill: softFill, width: 4.8, start: 0.74, end: 0.90, seed: 472 },
    ];

    const labels: LabelSpec[] = [
      { text: 'S’abonner', x: 540, y: 925, start: 0.80, size: 32, color: accent, weight: '600' },
    ];

    return { strokes, labels };
  }

  // =========================================================================
  // REEL 2 MOTIFS — Compte courant & Inflation (9 bespoke hand-drawn scenes)
  // =========================================================================

  if (motif === 'bank_vault_question') {
    const strokes: StrokeSpec[] = [
      // Minimalist bank card / current account frame (left)
      { points: sampleRect(178, 608, 344, 212), color: ink, fill: cardFill, width: 5.2, start: 0.02, end: 0.22, seed: 201 },
      { points: sampleLine(180, 662, 520, 662), color: ink, width: 4.5, start: 0.16, end: 0.24, seed: 202 },
      { points: sampleRect(216, 696, 52, 38), color: accent, fill: softFill, width: 4, start: 0.22, end: 0.30, seed: 203 },
      { points: sampleLine(216, 770, 354, 770), color: muted, width: 4, start: 0.28, end: 0.35, seed: 204 },
      { points: sampleLine(400, 770, 480, 770), color: muted, width: 4, start: 0.32, end: 0.38, seed: 205 },
      // Subtle banknotes stacked underneath
      { points: sampleLine(198, 838, 504, 838), color: ink, width: 4, start: 0.34, end: 0.41, seed: 206 },
      { points: sampleLine(216, 854, 488, 854), color: muted, width: 3.5, start: 0.38, end: 0.44, seed: 207 },

      // Right: clean minimalist security shield
      {
        points: [
          ...sampleLine(644, 574, 864, 574, 10),
          ...sampleLine(864, 574, 864, 712, 10).slice(1),
          ...sampleQuad(864, 712, 856, 818, 754, 870, 14).slice(1),
          ...sampleQuad(754, 870, 652, 818, 644, 712, 14).slice(1),
          ...sampleLine(644, 712, 644, 574, 10).slice(1),
        ],
        color: accent,
        fill: softFill,
        width: 5.5,
        start: 0.42,
        end: 0.66,
        seed: 208,
      },
      // Expressive fine-line question mark inside shield
      {
        points: [
          ...sampleQuad(718, 656, 722, 616, 760, 620, 10),
          ...sampleQuad(760, 620, 800, 624, 792, 668, 10).slice(1),
          ...sampleQuad(792, 668, 784, 698, 754, 712, 10).slice(1),
          ...sampleLine(754, 712, 754, 742, 6).slice(1),
        ],
        color: warn,
        width: 7,
        start: 0.64,
        end: 0.84,
        seed: 209,
      },
      { points: sampleCircle(754, 778, 6.5, 6.5, 14), color: warn, fill: warn, width: 4.5, start: 0.82, end: 0.88, seed: 210 },
      // Delicate accent rays
      { points: sampleLine(890, 572, 916, 556), color: warn, width: 4, start: 0.84, end: 0.90, seed: 211 },
      { points: sampleLine(898, 636, 928, 636), color: warn, width: 4, start: 0.87, end: 0.93, seed: 212 },
    ];

    const labels: LabelSpec[] = [
      { text: '€€€', x: 446, y: 720, start: 0.34, size: 34, color: accent, weight: '700', serif: true },
      { text: 'Compte courant', x: 350, y: 916, start: 0.32, size: 28, color: muted, weight: '500', serif: true, italic: true },
      { text: 'Sécurité ?', x: 754, y: 918, start: 0.72, size: 30, color: warn, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'split_savings') {
    const strokes: StrokeSpec[] = [
      // Minimalist vertical dotted divider
      { points: sampleLine(540, 520, 540, 905), color: muted, width: 3, dash: [8, 10], start: 0.04, end: 0.16, seed: 220 },

      // LEFT: Wallet for daily expenses (OK checkmark)
      { points: sampleRect(172, 626, 256, 166), color: ink, fill: cardFill, width: 5, start: 0.10, end: 0.28, seed: 221 },
      { points: sampleRect(362, 684, 78, 48), color: accent, fill: softFill, width: 4.5, start: 0.24, end: 0.34, seed: 222 },
      { points: sampleCircle(388, 708, 6, 6, 12), color: accent, fill: accent, width: 3.5, start: 0.31, end: 0.36, seed: 223 },
      { points: sampleCircle(300, 544, 38, 38, 26), color: accent, fill: softFill, width: 4.8, start: 0.34, end: 0.44, seed: 224 },
      {
        points: [...sampleLine(282, 545, 296, 560, 6), ...sampleLine(296, 560, 322, 528, 8).slice(1)],
        color: accent,
        width: 5.5,
        start: 0.40,
        end: 0.49,
        seed: 225,
      },

      // RIGHT: Entire savings trapped in checking vault (Alert X)
      { points: sampleRect(644, 616, 264, 186), color: ink, fill: cardFill, width: 5, start: 0.48, end: 0.64, seed: 226 },
      { points: sampleCircle(776, 709, 52, 52, 28), color: ink, width: 4.5, start: 0.58, end: 0.68, seed: 227 },
      { points: sampleLine(776, 657, 776, 761), color: ink, width: 4, start: 0.64, end: 0.70, seed: 228 },
      { points: sampleLine(724, 709, 828, 709), color: ink, width: 4, start: 0.66, end: 0.72, seed: 229 },
      { points: sampleCircle(776, 544, 38, 38, 26), color: warn, width: 4.8, start: 0.70, end: 0.80, seed: 230 },
      { points: sampleLine(760, 528, 792, 560), color: warn, width: 5.5, start: 0.78, end: 0.85, seed: 231 },
      { points: sampleLine(792, 528, 760, 560), color: warn, width: 5.5, start: 0.82, end: 0.89, seed: 232 },
      // Sleek hand-drawn underline beneath right label
      { points: sampleQuad(666, 900, 776, 892, 886, 898, 14), color: warn, width: 4.5, start: 0.84, end: 0.94, seed: 233 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Quotidien', x: 300, y: 862, start: 0.38, size: 32, color: accent, weight: '600', serif: true },
      { text: 'Toute l’épargne', x: 776, y: 862, start: 0.74, size: 32, color: warn, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'flat_zero_interest') {
    const strokes: StrokeSpec[] = [
      // Clean fine axes
      { points: sampleLine(196, 872, 196, 524), color: ink, width: 5, start: 0.02, end: 0.16, seed: 240 },
      { points: sampleLine(182, 862, 886, 862), color: ink, width: 5, start: 0.12, end: 0.28, seed: 241 },
      { points: sampleLine(182, 546, 196, 520), color: ink, width: 4.5, start: 0.14, end: 0.19, seed: 242 },
      { points: sampleLine(210, 546, 196, 520), color: ink, width: 4.5, start: 0.16, end: 0.21, seed: 243 },
      { points: sampleLine(864, 848, 888, 862), color: ink, width: 4.5, start: 0.25, end: 0.30, seed: 244 },
      { points: sampleLine(864, 876, 888, 862), color: ink, width: 4.5, start: 0.27, end: 0.32, seed: 245 },

      // Faint dotted potential growth trajectory above
      {
        points: sampleQuad(220, 725, 560, 692, 854, 546, 22),
        color: muted,
        width: 3.5,
        dash: [9, 11],
        start: 0.26,
        end: 0.44,
        seed: 246,
      },
      // Flat 0% horizontal line
      { points: sampleLine(216, 725, 854, 725, 24), color: warn, width: 7, start: 0.38, end: 0.68, seed: 247 },
      { points: sampleCircle(224, 725, 11, 11, 18), color: ink, fill: accent, width: 4, start: 0.36, end: 0.44, seed: 248 },
      { points: sampleCircle(846, 725, 11, 11, 18), color: warn, fill: warn, width: 4, start: 0.64, end: 0.72, seed: 249 },
      // Hand-drawn circled 0 %
      { points: sampleCircle(535, 622, 74, 48, 30), color: warn, fill: softFill, width: 4.8, start: 0.68, end: 0.84, seed: 250 },
      { points: sampleLine(535, 672, 535, 710), color: warn, width: 4, start: 0.82, end: 0.90, seed: 251 },
    ];

    const labels: LabelSpec[] = [
      { text: '5 000 €', x: 266, y: 786, start: 0.44, size: 36, color: ink, weight: '700', serif: true },
      { text: '= 5 000 €', x: 816, y: 786, start: 0.68, size: 36, color: warn, weight: '700', serif: true, align: 'right' },
      { text: '0 %', x: 535, y: 625, start: 0.74, size: 42, color: warn, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'inflation_erosion') {
    const strokes: StrokeSpec[] = [
      // Clean baseline
      { points: sampleLine(200, 855, 880, 855), color: ink, width: 4.5, start: 0.02, end: 0.16, seed: 260 },
      // Ascending coral inflation arrow
      {
        points: sampleQuad(218, 810, 472, 742, 788, 526, 26),
        color: warn,
        width: 7.2,
        start: 0.14,
        end: 0.44,
        seed: 261,
      },
      { points: sampleLine(748, 525, 790, 524), color: warn, width: 6.5, start: 0.42, end: 0.48, seed: 262 },
      { points: sampleLine(782, 566, 790, 524), color: warn, width: 6.5, start: 0.44, end: 0.50, seed: 263 },

      // Descending purchasing power curve
      {
        points: sampleQuad(222, 576, 514, 630, 806, 806, 26),
        color: accent,
        width: 6.5,
        start: 0.48,
        end: 0.76,
        seed: 264,
      },
      { points: sampleLine(768, 808, 808, 807), color: accent, width: 6, start: 0.74, end: 0.80, seed: 265 },
      { points: sampleLine(790, 768, 808, 807), color: accent, width: 6, start: 0.76, end: 0.82, seed: 266 },

      // Minimalist price tag
      {
        points: [
          { x: 786, y: 590 },
          { x: 868, y: 590 },
          { x: 898, y: 628 },
          { x: 868, y: 666 },
          { x: 786, y: 666 },
          { x: 786, y: 590 },
        ],
        color: warn,
        fill: softFill,
        width: 4.5,
        start: 0.72,
        end: 0.88,
        seed: 267,
      },
      { points: sampleCircle(874, 628, 6, 6, 14), color: warn, fill: warn, width: 3.5, start: 0.85, end: 0.90, seed: 268 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Prix ↑', x: 690, y: 498, start: 0.36, size: 34, color: warn, weight: '700', serif: true },
      { text: '+€', x: 830, y: 629, start: 0.78, size: 30, color: warn, weight: '700' },
      { text: 'Pouvoir d’achat ↓', x: 356, y: 540, start: 0.56, size: 32, color: accent, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'ten_k_example') {
    const strokes: StrokeSpec[] = [
      // Left clean frame: 10 000 €
      { points: sampleRect(156, 606, 286, 194), color: ink, fill: cardFill, width: 4.8, start: 0.04, end: 0.22, seed: 270 },
      // Top arc arrow: + 3 % / an
      { points: sampleQuad(304, 582, 540, 476, 770, 582, 26), color: warn, width: 5.5, start: 0.26, end: 0.48, seed: 271 },
      { points: sampleLine(740, 584, 772, 584), color: warn, width: 5, start: 0.46, end: 0.51, seed: 272 },
      { points: sampleLine(758, 552, 772, 584), color: warn, width: 5, start: 0.48, end: 0.53, seed: 273 },

      // Right accent frame: 10 300 €
      { points: sampleRect(638, 606, 286, 194), color: accent, fill: softFill, width: 5.5, start: 0.48, end: 0.68, seed: 274 },
      // Clean center arrow ->
      { points: sampleLine(470, 704, 608, 704), color: ink, width: 4.8, start: 0.54, end: 0.64, seed: 275 },
      { points: sampleLine(586, 686, 610, 704), color: ink, width: 4.8, start: 0.61, end: 0.66, seed: 276 },
      { points: sampleLine(586, 722, 610, 704), color: ink, width: 4.8, start: 0.63, end: 0.68, seed: 277 },

      // Minimalist bottom bracket for +300 € gap
      { points: sampleLine(300, 826, 300, 862), color: warn, width: 4, start: 0.72, end: 0.78, seed: 278 },
      { points: sampleLine(782, 826, 782, 862), color: warn, width: 4, start: 0.74, end: 0.80, seed: 279 },
      { points: sampleLine(300, 862, 782, 862), color: warn, width: 4.2, start: 0.76, end: 0.88, seed: 280 },
    ];

    const labels: LabelSpec[] = [
      { text: 'An 0', x: 299, y: 652, start: 0.14, size: 24, color: muted, weight: '500', italic: true, serif: true },
      { text: '10 000 €', x: 299, y: 726, start: 0.20, size: 52, color: ink, weight: '700', serif: true },
      { text: '+3 % / an', x: 540, y: 498, start: 0.36, size: 34, color: warn, weight: '700', serif: true },
      { text: 'An +1', x: 781, y: 652, start: 0.58, size: 24, color: accent, weight: '500', italic: true, serif: true },
      { text: '10 300 €', x: 781, y: 726, start: 0.64, size: 52, color: accent, weight: '700', serif: true },
      { text: '−300 € de pouvoir d’achat', x: 540, y: 912, start: 0.82, size: 28, color: warn, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'shrinking_basket') {
    const strokes: StrokeSpec[] = [
      // Left: Full shopping basket
      {
        points: [
          { x: 180, y: 650 },
          { x: 422, y: 650 },
          { x: 392, y: 804 },
          { x: 210, y: 804 },
          { x: 180, y: 650 },
        ],
        color: ink,
        fill: cardFill,
        width: 5.2,
        start: 0.04,
        end: 0.24,
        seed: 285,
      },
      { points: sampleQuad(236, 650, 301, 556, 366, 650, 18), color: ink, width: 4.8, start: 0.18, end: 0.28, seed: 286 },
      { points: sampleCircle(250, 622, 26, 26, 18), color: accent, fill: softFill, width: 4, start: 0.24, end: 0.32, seed: 287 },
      { points: sampleRect(286, 588, 48, 60), color: accent, fill: softFill, width: 4, start: 0.28, end: 0.36, seed: 288 },
      { points: sampleCircle(356, 624, 22, 22, 16), color: accent, fill: softFill, width: 4, start: 0.32, end: 0.40, seed: 289 },
      { points: sampleLine(250, 655, 262, 800), color: muted, width: 3, start: 0.22, end: 0.30, seed: 290 },
      { points: sampleLine(348, 655, 336, 800), color: muted, width: 3, start: 0.25, end: 0.33, seed: 291 },

      // Center arrow ->
      { points: sampleLine(478, 728, 594, 728), color: warn, width: 5.5, start: 0.42, end: 0.54, seed: 292 },
      { points: sampleLine(570, 708, 596, 728), color: warn, width: 5.5, start: 0.51, end: 0.57, seed: 293 },
      { points: sampleLine(570, 748, 596, 728), color: warn, width: 5.5, start: 0.53, end: 0.59, seed: 294 },

      // Right: Smaller basket for the same 10 000 €
      {
        points: [
          { x: 674, y: 700 },
          { x: 874, y: 700 },
          { x: 850, y: 804 },
          { x: 698, y: 804 },
          { x: 674, y: 700 },
        ],
        color: warn,
        fill: cardFill,
        width: 5.2,
        start: 0.56,
        end: 0.76,
        seed: 295,
      },
      { points: sampleQuad(726, 700, 774, 630, 822, 700, 16), color: warn, width: 4.5, start: 0.70, end: 0.80, seed: 296 },
      { points: sampleCircle(756, 678, 20, 20, 16), color: warn, fill: softFill, width: 4, start: 0.78, end: 0.88, seed: 297 },
      { points: sampleLine(774, 566, 774, 608), color: warn, width: 4.5, start: 0.82, end: 0.90, seed: 298 },
      { points: sampleLine(758, 592, 774, 610), color: warn, width: 4.5, start: 0.86, end: 0.92, seed: 299 },
      { points: sampleLine(790, 592, 774, 610), color: warn, width: 4.5, start: 0.88, end: 0.94, seed: 300 },
    ];

    const labels: LabelSpec[] = [
      { text: '10 000 €', x: 301, y: 866, start: 0.34, size: 34, color: ink, weight: '700', serif: true },
      { text: '10 000 €', x: 774, y: 866, start: 0.74, size: 34, color: warn, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'three_criteria') {
    const strokes: StrokeSpec[] = [
      // Pillar 1 (Left): Minimalist Compass — Besoins
      { points: sampleCircle(250, 710, 84, 84, 32), color: ink, fill: cardFill, width: 4.8, start: 0.04, end: 0.22, seed: 310 },
      {
        points: [
          { x: 250, y: 648 },
          { x: 268, y: 710 },
          { x: 250, y: 772 },
          { x: 232, y: 710 },
          { x: 250, y: 648 },
        ],
        color: accent,
        fill: softFill,
        width: 4.5,
        start: 0.18,
        end: 0.30,
        seed: 311,
      },
      { points: sampleCircle(250, 710, 7, 7, 12), color: ink, fill: ink, width: 3.5, start: 0.26, end: 0.32, seed: 312 },

      // Pillar 2 (Center): Calendar + Rising arrow — Horizon
      { points: sampleRect(446, 626, 188, 170), color: ink, fill: cardFill, width: 4.8, start: 0.30, end: 0.48, seed: 313 },
      { points: sampleLine(446, 674, 634, 674), color: ink, width: 4.5, start: 0.42, end: 0.48, seed: 314 },
      { points: sampleLine(492, 608, 492, 640), color: accent, width: 5, start: 0.44, end: 0.50, seed: 315 },
      { points: sampleLine(588, 608, 588, 640), color: accent, width: 5, start: 0.46, end: 0.52, seed: 316 },
      { points: sampleQuad(474, 766, 534, 744, 602, 698, 16), color: accent, width: 5.2, start: 0.50, end: 0.62, seed: 317 },
      { points: sampleLine(578, 698, 604, 696), color: accent, width: 4.8, start: 0.59, end: 0.64, seed: 318 },
      { points: sampleLine(592, 722, 604, 696), color: accent, width: 4.8, start: 0.61, end: 0.66, seed: 319 },

      // Pillar 3 (Right): Balance scale — Risques
      { points: sampleLine(830, 626, 830, 792), color: ink, width: 4.8, start: 0.62, end: 0.72, seed: 320 },
      { points: sampleLine(778, 792, 882, 792), color: ink, width: 5, start: 0.68, end: 0.74, seed: 321 },
      { points: sampleLine(740, 654, 920, 640), color: accent, width: 5.2, start: 0.72, end: 0.80, seed: 322 },
      { points: sampleLine(740, 654, 718, 716), color: ink, width: 3.6, start: 0.78, end: 0.83, seed: 323 },
      { points: sampleLine(740, 654, 762, 716), color: ink, width: 3.6, start: 0.79, end: 0.84, seed: 324 },
      { points: sampleQuad(710, 716, 740, 736, 770, 716, 12), color: accent, fill: softFill, width: 4.5, start: 0.82, end: 0.88, seed: 325 },
      { points: sampleLine(920, 640, 898, 702), color: ink, width: 3.6, start: 0.83, end: 0.88, seed: 326 },
      { points: sampleLine(920, 640, 942, 702), color: ink, width: 3.6, start: 0.84, end: 0.89, seed: 327 },
      { points: sampleQuad(890, 702, 920, 722, 950, 702, 12), color: accent, fill: softFill, width: 4.5, start: 0.87, end: 0.94, seed: 328 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Besoins', x: 250, y: 856, start: 0.28, size: 30, color: accent, weight: '600', serif: true },
      { text: 'Horizon', x: 540, y: 856, start: 0.56, size: 30, color: accent, weight: '600', serif: true },
      { text: 'Risques', x: 830, y: 856, start: 0.84, size: 30, color: accent, weight: '600', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'safety_cushion') {
    const strokes: StrokeSpec[] = [
      // Minimalist protective umbrella
      {
        points: sampleCircle(540, 686, 224, 162, 34, Math.PI, Math.PI * 2),
        color: accent,
        fill: softFill,
        width: 5.8,
        start: 0.04,
        end: 0.30,
        seed: 330,
      },
      { points: sampleQuad(316, 686, 372, 660, 428, 686, 10), color: accent, width: 4.8, start: 0.26, end: 0.34, seed: 331 },
      { points: sampleQuad(428, 686, 484, 660, 540, 686, 10), color: accent, width: 4.8, start: 0.30, end: 0.38, seed: 332 },
      { points: sampleQuad(540, 686, 596, 660, 652, 686, 10), color: accent, width: 4.8, start: 0.34, end: 0.42, seed: 333 },
      { points: sampleQuad(652, 686, 708, 660, 764, 686, 10), color: accent, width: 4.8, start: 0.38, end: 0.46, seed: 334 },
      { points: sampleLine(540, 498, 540, 524), color: ink, width: 5, start: 0.24, end: 0.30, seed: 335 },
      { points: sampleLine(540, 686, 540, 864), color: ink, width: 5, start: 0.42, end: 0.56, seed: 336 },
      { points: sampleCircle(518, 864, 22, 22, 14, 0, Math.PI), color: ink, width: 5, start: 0.54, end: 0.62, seed: 337 },

      // Delicate rain strokes overhead
      { points: sampleLine(334, 496, 322, 528), color: muted, width: 4, start: 0.56, end: 0.64, seed: 338 },
      { points: sampleLine(434, 466, 422, 498), color: muted, width: 4, start: 0.60, end: 0.68, seed: 339 },
      { points: sampleLine(650, 470, 638, 502), color: muted, width: 4, start: 0.64, end: 0.72, seed: 340 },
      { points: sampleLine(756, 502, 744, 534), color: muted, width: 4, start: 0.68, end: 0.76, seed: 341 },

      // Liquid savings jar tucked beneath umbrella
      { points: sampleRect(610, 748, 132, 120), color: ink, fill: cardFill, width: 4.8, start: 0.66, end: 0.82, seed: 342 },
      { points: sampleLine(626, 748, 726, 748), color: accent, width: 6, start: 0.78, end: 0.86, seed: 343 },
      { points: sampleCircle(396, 844, 38, 14, 20), color: ink, fill: softFill, width: 4, start: 0.74, end: 0.84, seed: 344 },
      { points: sampleCircle(396, 818, 38, 14, 20), color: ink, fill: softFill, width: 4, start: 0.80, end: 0.90, seed: 345 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Imprévus', x: 540, y: 468, start: 0.60, size: 28, color: muted, italic: true, serif: true },
      { text: '€', x: 676, y: 812, start: 0.80, size: 42, color: accent, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'money_working') {
    const growthPts: Point[] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      growthPts.push({
        x: 564 + t * 310,
        y: 842 - Math.pow(t, 1.9) * 276,
      });
    }

    const strokes: StrokeSpec[] = [
      // Left: Sleeping money crossed out cleanly (echoing reference crossed-out serif style)
      { points: sampleRect(156, 712, 218, 112), color: muted, fill: cardFill, width: 4.5, start: 0.04, end: 0.20, seed: 350 },
      { points: sampleCircle(265, 768, 26, 26, 20), color: muted, width: 3.8, start: 0.16, end: 0.24, seed: 351 },
      { points: sampleLine(144, 698, 386, 836), color: warn, width: 6, start: 0.26, end: 0.36, seed: 352 },
      { points: sampleLine(386, 698, 144, 836), color: warn, width: 6, start: 0.32, end: 0.42, seed: 353 },

      // Curved transition arrow
      { points: sampleQuad(410, 748, 480, 698, 544, 740, 18), color: accent, width: 5.2, start: 0.40, end: 0.52, seed: 354 },
      { points: sampleLine(520, 720, 546, 741), color: accent, width: 5.2, start: 0.49, end: 0.54, seed: 355 },
      { points: sampleLine(520, 762, 546, 741), color: accent, width: 5.2, start: 0.51, end: 0.56, seed: 356 },

      // Right: Active rising growth trajectory + faceted Émerys gem
      { points: sampleLine(554, 852, 896, 852), color: ink, width: 4.8, start: 0.48, end: 0.58, seed: 357 },
      { points: growthPts, color: accent, width: 7.2, start: 0.54, end: 0.78, seed: 358 },
      { points: sampleLine(838, 574, 876, 566), color: accent, width: 6.5, start: 0.75, end: 0.81, seed: 359 },
      { points: sampleLine(864, 604, 876, 566), color: accent, width: 6.5, start: 0.77, end: 0.83, seed: 360 },

      // Faceted Émerys gem crest hovering cleanly above curve
      {
        points: [
          { x: 706, y: 476 },
          { x: 762, y: 476 },
          { x: 782, y: 506 },
          { x: 782, y: 560 },
          { x: 762, y: 590 },
          { x: 706, y: 590 },
          { x: 686, y: 560 },
          { x: 686, y: 506 },
          { x: 706, y: 476 },
        ],
        color: accent,
        fill: softFill,
        width: 4.8,
        start: 0.74,
        end: 0.88,
        seed: 361,
      },
      {
        points: [
          { x: 720, y: 502 },
          { x: 748, y: 502 },
          { x: 758, y: 518 },
          { x: 758, y: 548 },
          { x: 748, y: 564 },
          { x: 720, y: 564 },
          { x: 710, y: 548 },
          { x: 710, y: 518 },
          { x: 720, y: 502 },
        ],
        color: accent,
        width: 3.2,
        start: 0.84,
        end: 0.94,
        seed: 362,
      },
    ];

    const labels: LabelSpec[] = [
      { text: 'Zzz…', x: 265, y: 672, start: 0.18, size: 32, color: muted, italic: true, serif: true },
      { text: 'Un rôle', x: 734, y: 906, start: 0.74, size: 36, color: accent, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  // =========================================================================
  // REEL 1 MOTIFS — Investir tôt (preserved with full white & green support)
  // =========================================================================

  if (motif === 'hourglass') {
    const strokes: StrokeSpec[] = [
      { points: sampleRect(175, 650, 210, 115), color: ink, width: 5, start: 0.02, end: 0.16, seed: 11 },
      { points: sampleLine(190, 782, 398, 782), color: ink, width: 4, start: 0.13, end: 0.19, seed: 12 },
      { points: sampleLine(204, 798, 408, 798), color: ink, width: 3.5, start: 0.16, end: 0.21, seed: 13 },
      { points: sampleCircle(280, 708, 32, 32, 24), color: ink, width: 4, start: 0.17, end: 0.25, seed: 14 },
      { points: sampleLine(162, 636, 404, 804), color: warn, width: 7.5, start: 0.27, end: 0.36, seed: 15 },
      { points: sampleLine(402, 638, 165, 802), color: warn, width: 7.5, start: 0.33, end: 0.42, seed: 16 },
      { points: sampleQuad(435, 725, 515, 675, 588, 718), color: accent, width: 6, start: 0.41, end: 0.52, seed: 17 },
      { points: sampleLine(562, 695, 592, 718), color: accent, width: 6, start: 0.50, end: 0.55, seed: 18 },
      { points: sampleLine(564, 742, 592, 718), color: accent, width: 6, start: 0.52, end: 0.57, seed: 19 },
      { points: sampleLine(640, 520, 880, 520), color: ink, width: 8, start: 0.50, end: 0.58, seed: 20 },
      { points: sampleLine(640, 910, 880, 910), color: ink, width: 8, start: 0.54, end: 0.62, seed: 21 },
      { points: sampleQuad(668, 522, 668, 665, 760, 715), color: ink, width: 6, start: 0.58, end: 0.68, seed: 22 },
      { points: sampleQuad(852, 522, 852, 665, 760, 715), color: ink, width: 6, start: 0.60, end: 0.70, seed: 23 },
      { points: sampleQuad(760, 715, 668, 765, 668, 908), color: ink, width: 6, start: 0.66, end: 0.76, seed: 24 },
      { points: sampleQuad(760, 715, 852, 765, 852, 908), color: ink, width: 6, start: 0.68, end: 0.78, seed: 25 },
      {
        points: [
          ...sampleLine(696, 610, 824, 610, 10),
          ...sampleQuad(824, 610, 792, 682, 760, 704, 10),
          ...sampleQuad(760, 704, 728, 682, 696, 610, 10),
        ],
        color: accent,
        fill: softFill,
        width: 4.5,
        start: 0.74,
        end: 0.84,
        seed: 26,
      },
      {
        points: [
          ...sampleQuad(685, 898, 760, 816, 835, 898, 16),
          ...sampleLine(835, 898, 685, 898, 10),
        ],
        color: accent,
        fill: softFill,
        width: 4.5,
        start: 0.79,
        end: 0.90,
        seed: 27,
      },
      { points: sampleLine(904, 620, 934, 606), color: accent, width: 5, start: 0.85, end: 0.92, seed: 28 },
      { points: sampleLine(912, 715, 948, 715), color: accent, width: 5, start: 0.87, end: 0.94, seed: 29 },
      { points: sampleLine(904, 810, 934, 824), color: accent, width: 5, start: 0.89, end: 0.96, seed: 30 },
    ];

    const labels: LabelSpec[] = [
      { text: '€', x: 280, y: 720, start: 0.22, size: 44, color: ink, weight: '600', serif: true },
      { text: 'Argent', x: 280, y: 855, start: 0.26, size: 32, color: muted, weight: '500' },
      { text: 'Le Temps', x: 760, y: 978, start: 0.76, size: 38, color: accent, weight: '700', serif: true, highlightBg: softFill },
    ];

    const customDraw = (ctx: CanvasRenderingContext2D) => {
      if (sceneProgress > 0.76) {
        ctx.save();
        ctx.fillStyle = accent;
        const grainCount = 6;
        for (let i = 0; i < grainCount; i++) {
          const cycle = (sceneProgress * 4.5 + i / grainCount) % 1;
          const gy = 716 + cycle * 116;
          const gx = 760 + Math.sin(cycle * 14 + i) * 2.5;
          ctx.beginPath();
          ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    return { strokes, labels, customDraw };
  }

  if (motif === 'compound_curve') {
    const curvePts: Point[] = [];
    for (let i = 0; i <= 34; i++) {
      const t = i / 34;
      const x = 195 + t * 675;
      const y = 905 - Math.pow(t, 2.35) * 415;
      curvePts.push({ x, y });
    }

    const strokes: StrokeSpec[] = [
      { points: sampleLine(185, 920, 185, 485), color: ink, width: 6, start: 0.02, end: 0.16, seed: 41 },
      { points: sampleLine(166, 512, 185, 482), color: ink, width: 5, start: 0.14, end: 0.18, seed: 42 },
      { points: sampleLine(204, 512, 185, 482), color: ink, width: 5, start: 0.16, end: 0.20, seed: 43 },
      { points: sampleLine(170, 912, 895, 912), color: ink, width: 6, start: 0.12, end: 0.28, seed: 44 },
      { points: sampleLine(868, 894, 898, 912), color: ink, width: 5, start: 0.25, end: 0.30, seed: 45 },
      { points: sampleLine(868, 930, 898, 912), color: ink, width: 5, start: 0.27, end: 0.32, seed: 46 },
      { points: sampleQuad(490, 908, 690, 875, 860, 770, 20), color: muted, width: 4, dash: [12, 12], start: 0.28, end: 0.44, seed: 47 },
      { points: curvePts, color: accent, width: 9, start: 0.36, end: 0.72, seed: 48 },
      { points: sampleLine(830, 502, 873, 486), color: accent, width: 8, start: 0.70, end: 0.76, seed: 49 },
      { points: sampleLine(862, 534, 873, 486), color: accent, width: 8, start: 0.72, end: 0.78, seed: 50 },
      { points: sampleCircle(355, 585, 72, 72, 32), color: ink, fill: softFill, width: 5.5, start: 0.56, end: 0.74, seed: 51 },
      { points: sampleLine(355, 585, 355, 540), color: accent, width: 6, start: 0.74, end: 0.80, seed: 52 },
      { points: sampleLine(355, 585, 394, 598), color: ink, width: 5.5, start: 0.78, end: 0.84, seed: 53 },
      { points: sampleLine(886, 442, 886, 466), color: accent, width: 4.5, start: 0.82, end: 0.88, seed: 54 },
      { points: sampleLine(874, 454, 898, 454), color: accent, width: 4.5, start: 0.84, end: 0.90, seed: 55 },
      { points: sampleCircle(206, 905, 13, 13, 18), color: accent, fill: accent, width: 4, start: 0.34, end: 0.42, seed: 56 },
    ];

    const labels: LabelSpec[] = [
      { text: 'Capital', x: 185, y: 452, start: 0.16, size: 28, color: muted, weight: '600' },
      { text: 'Temps', x: 880, y: 966, start: 0.28, size: 28, color: muted, weight: '600', align: 'right' },
      { text: 'Départ tôt', x: 245, y: 968, start: 0.42, size: 32, color: accent, weight: '700', serif: true, highlightBg: softFill },
      { text: 'Départ tardif', x: 740, y: 838, start: 0.46, size: 25, color: muted, italic: true },
      { text: 'Intérêts composés', x: 645, y: 550, start: 0.72, size: 32, color: accent, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  if (motif === 'three_pillars') {
    const strokes: StrokeSpec[] = [
      { points: sampleCircle(540, 495, 48, 42, 24), color: muted, width: 4.5, start: 0.02, end: 0.12, seed: 60 },
      { points: sampleLine(516, 452, 564, 452), color: muted, width: 4.5, start: 0.10, end: 0.14, seed: 61 },
      { points: sampleLine(475, 452, 606, 535), color: warn, width: 6.5, start: 0.14, end: 0.21, seed: 62 },
      { points: sampleLine(606, 452, 475, 535), color: warn, width: 6.5, start: 0.18, end: 0.25, seed: 63 },
      { points: sampleRect(140, 620, 224, 214), color: ink, fill: cardFill, width: 5.5, start: 0.24, end: 0.36, seed: 64 },
      { points: sampleLine(140, 676, 364, 676), color: ink, width: 5, start: 0.32, end: 0.38, seed: 65 },
      { points: sampleLine(196, 600, 196, 636), color: accent, width: 6, start: 0.34, end: 0.39, seed: 66 },
      { points: sampleLine(308, 600, 308, 636), color: accent, width: 6, start: 0.36, end: 0.41, seed: 67 },
      { points: [...sampleLine(178, 725, 194, 742, 6), ...sampleLine(194, 742, 224, 706, 8).slice(1)], color: accent, width: 5.5, start: 0.38, end: 0.44, seed: 68 },
      { points: [...sampleLine(264, 725, 280, 742, 6), ...sampleLine(280, 742, 310, 706, 8).slice(1)], color: accent, width: 5.5, start: 0.41, end: 0.47, seed: 69 },
      { points: [...sampleLine(178, 785, 194, 802, 6), ...sampleLine(194, 802, 224, 766, 8).slice(1)], color: accent, width: 5.5, start: 0.44, end: 0.50, seed: 70 },
      { points: [...sampleLine(264, 785, 280, 802, 6), ...sampleLine(280, 802, 310, 766, 8).slice(1)], color: accent, width: 5.5, start: 0.46, end: 0.52, seed: 71 },
      { points: sampleCircle(540, 685, 62, 62, 28, Math.PI * 0.75, Math.PI * 2.25), color: ink, fill: softFill, width: 5.5, start: 0.48, end: 0.60, seed: 72 },
      { points: sampleLine(510, 756, 570, 756), color: ink, width: 5.5, start: 0.57, end: 0.62, seed: 73 },
      { points: sampleLine(516, 774, 564, 774), color: ink, width: 5, start: 0.59, end: 0.64, seed: 74 },
      { points: sampleLine(540, 594, 540, 572), color: accent, width: 5, start: 0.60, end: 0.65, seed: 75 },
      { points: sampleLine(464, 626, 444, 610), color: accent, width: 5, start: 0.62, end: 0.67, seed: 76 },
      { points: sampleLine(616, 626, 636, 610), color: accent, width: 5, start: 0.64, end: 0.69, seed: 77 },
      { points: sampleQuad(440, 824, 490, 796, 540, 824), color: ink, width: 5.5, start: 0.64, end: 0.71, seed: 78 },
      { points: sampleQuad(540, 824, 590, 796, 640, 824), color: ink, width: 5.5, start: 0.66, end: 0.73, seed: 79 },
      { points: sampleCircle(830, 728, 92, 92, 32), color: ink, width: 5.5, start: 0.70, end: 0.80, seed: 80 },
      { points: sampleCircle(830, 728, 56, 56, 26), color: ink, width: 4.5, start: 0.76, end: 0.84, seed: 81 },
      { points: sampleCircle(830, 728, 22, 22, 18), color: accent, fill: softFill, width: 5, start: 0.80, end: 0.87, seed: 82 },
      { points: sampleLine(940, 626, 838, 720), color: accent, width: 6.5, start: 0.83, end: 0.92, seed: 83 },
      { points: sampleLine(838, 720, 868, 712), color: accent, width: 6, start: 0.89, end: 0.94, seed: 84 },
      { points: sampleLine(838, 720, 846, 690), color: accent, width: 6, start: 0.91, end: 0.96, seed: 85 },
    ];

    const labels: LabelSpec[] = [
      { text: '€€€', x: 540, y: 506, start: 0.08, size: 30, color: muted, weight: '600' },
      { text: '01. Régularité', x: 252, y: 896, start: 0.42, size: 30, color: accent, weight: '700', serif: true, highlightBg: softFill },
      { text: '02. Compréhension', x: 540, y: 896, start: 0.64, size: 30, color: accent, weight: '700', serif: true, highlightBg: softFill },
      { text: '03. Discipline', x: 830, y: 896, start: 0.84, size: 30, color: accent, weight: '700', serif: true, highlightBg: softFill },
    ];

    return { strokes, labels };
  }

  if (motif === 'waiting_mistake') {
    const strokes: StrokeSpec[] = [
      { points: sampleLine(160, 880, 920, 880), color: ink, width: 5, start: 0.02, end: 0.14, seed: 90 },
      { points: sampleLine(290, 880, 290, 620), color: ink, width: 6, start: 0.10, end: 0.22, seed: 91 },
      { points: sampleRect(175, 575, 236, 78), color: ink, fill: cardFill, width: 5.5, start: 0.18, end: 0.34, seed: 92 },
      { points: sampleCircle(470, 745, 70, 70, 30), color: ink, width: 5.5, start: 0.28, end: 0.44, seed: 93 },
      { points: sampleLine(470, 745, 470, 700), color: ink, width: 5.5, start: 0.42, end: 0.48, seed: 94 },
      { points: sampleLine(470, 745, 506, 764), color: ink, width: 5, start: 0.46, end: 0.52, seed: 95 },
      { points: sampleQuad(360, 625, 620, 585, 875, 475, 28), color: accent, width: 6.5, dash: [14, 10], start: 0.44, end: 0.68, seed: 96 },
      { points: sampleLine(840, 470, 880, 474), color: accent, width: 6, start: 0.65, end: 0.71, seed: 97 },
      { points: sampleLine(862, 510, 880, 474), color: accent, width: 6, start: 0.67, end: 0.73, seed: 98 },
      { points: sampleCircle(355, 710, 210, 175, 38), color: warn, width: 7.5, start: 0.66, end: 0.84, seed: 99 },
      { points: sampleLine(695, 705, 815, 825), color: warn, width: 8.5, start: 0.78, end: 0.88, seed: 100 },
      { points: sampleLine(815, 705, 695, 825), color: warn, width: 8.5, start: 0.84, end: 0.94, seed: 101 },
    ];

    const labels: LabelSpec[] = [
      { text: '« Plus tard... »', x: 293, y: 626, start: 0.28, size: 32, color: ink, weight: '600', italic: true, serif: true },
      { text: 'Temps perdu', x: 740, y: 572, start: 0.60, size: 28, color: accent, weight: '600' },
      { text: 'L’erreur fréquente', x: 755, y: 868, start: 0.82, size: 32, color: warn, weight: '700', serif: true },
    ];

    return { strokes, labels };
  }

  // 'now_timeline' — Reel 1 closing signature
  const strokes: StrokeSpec[] = [
    { points: sampleLine(155, 745, 925, 745), color: ink, width: 6, start: 0.04, end: 0.22, seed: 110 },
    { points: sampleLine(896, 725, 928, 745), color: ink, width: 6, start: 0.20, end: 0.26, seed: 111 },
    { points: sampleLine(896, 765, 928, 745), color: ink, width: 6, start: 0.22, end: 0.28, seed: 112 },
    { points: sampleCircle(290, 745, 22, 22, 22), color: muted, fill: cardFill, width: 5, start: 0.18, end: 0.28, seed: 113 },
    { points: sampleLine(290, 680, 290, 722), color: muted, width: 4, dash: [6, 6], start: 0.24, end: 0.32, seed: 114 },
    { points: sampleQuad(316, 718, 520, 588, 716, 712, 26), color: accent, width: 6, start: 0.36, end: 0.54, seed: 115 },
    { points: sampleLine(688, 695, 718, 713), color: accent, width: 6, start: 0.51, end: 0.56, seed: 116 },
    { points: sampleLine(704, 678, 718, 713), color: accent, width: 6, start: 0.53, end: 0.58, seed: 117 },
    { points: sampleCircle(750, 745, 32, 32, 26), color: accent, fill: accent, width: 6, start: 0.52, end: 0.62, seed: 118 },
    { points: sampleCircle(750, 745, 58, 58, 30), color: accent, width: 4.5, dash: [10, 8], start: 0.58, end: 0.70, seed: 119 },
    {
      points: [
        { x: 718, y: 492 },
        { x: 782, y: 492 },
        { x: 806, y: 526 },
        { x: 806, y: 590 },
        { x: 782, y: 624 },
        { x: 718, y: 624 },
        { x: 694, y: 590 },
        { x: 694, y: 526 },
        { x: 718, y: 492 },
      ],
      color: accent,
      fill: softFill,
      width: 5.5,
      start: 0.66,
      end: 0.82,
      seed: 120,
    },
    {
      points: [
        { x: 734, y: 522 },
        { x: 766, y: 522 },
        { x: 778, y: 542 },
        { x: 778, y: 574 },
        { x: 766, y: 594 },
        { x: 734, y: 594 },
        { x: 722, y: 574 },
        { x: 722, y: 542 },
        { x: 734, y: 522 },
      ],
      color: accent,
      width: 3.5,
      start: 0.78,
      end: 0.88,
      seed: 121,
    },
    { points: sampleQuad(605, 898, 750, 886, 895, 894, 18), color: accent, width: 7.5, start: 0.76, end: 0.90, seed: 122 },
  ];

  const labels: LabelSpec[] = [
    { text: 'Hier', x: 290, y: 656, start: 0.24, size: 38, color: muted, weight: '500', serif: true, italic: true },
    { text: 'Passé', x: 290, y: 816, start: 0.30, size: 24, color: muted },
    { text: 'Maintenant', x: 750, y: 868, start: 0.62, size: 52, color: accent, weight: '700', serif: true, highlightBg: softFill },
  ];

  return { strokes, labels };
}

function resolveActiveCue(
  scene: ReelScene,
  clampedTime: number,
): { text: string; startTime: number; endTime: number; highlights: string[] } {
  if (scene.cues && scene.cues.length > 0) {
    const match =
      scene.cues.find((c) => clampedTime >= c.startTime && clampedTime < c.endTime) ||
      (clampedTime < scene.cues[0].startTime
        ? scene.cues[0]
        : scene.cues[scene.cues.length - 1]);
    return {
      text: match.text,
      startTime: match.startTime,
      endTime: match.endTime,
      highlights: match.highlights ?? scene.highlights,
    };
  }

  // Fallback for manually edited scene text: auto-chunk into discreet ~11-word phrases
  const words = scene.text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 13) {
    return {
      text: scene.text.trim(),
      startTime: scene.startTime,
      endTime: scene.endTime,
      highlights: scene.highlights,
    };
  }

  const chunkCount = Math.ceil(words.length / 11);
  const perChunk = Math.ceil(words.length / chunkCount);
  const sceneDur = Math.max(0.4, scene.endTime - scene.startTime);
  const chunks: Array<{ text: string; startTime: number; endTime: number }> = [];
  for (let i = 0; i < chunkCount; i++) {
    const slice = words.slice(i * perChunk, (i + 1) * perChunk).join(' ');
    chunks.push({
      text: slice,
      startTime: scene.startTime + (sceneDur * i) / chunkCount,
      endTime: scene.startTime + (sceneDur * (i + 1)) / chunkCount,
    });
  }
  const active =
    chunks.find((c) => clampedTime >= c.startTime && clampedTime < c.endTime) ||
    chunks[chunks.length - 1];
  return {
    ...active,
    highlights: scene.highlights,
  };
}

/**
 * Renders discreet, reference-matched karaoke captions:
 * - Compact bold sans-serif centered cleanly below the illustration
 * - Unspoken words stay visible in soft muted gray
 * - Each word transitions into crisp dark ink (or pure white on Émerys green) right as it is spoken
 * - Key emphasis words light up in Émerys Emerald (or Gold on green) with a sleek animated underline
 */
function drawKaraokeCaption(
  ctx: CanvasRenderingContext2D,
  scene: ReelScene,
  clampedTime: number,
  palette: RenderPalette,
) {
  const cue = resolveActiveCue(scene, clampedTime);
  const rawWords = cue.text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return;

  const cueDuration = Math.max(0.25, cue.endTime - cue.startTime);
  const cueElapsed = clampedTime - cue.startTime;
  const cueProgress = clamp01(cueElapsed / cueDuration);

  // Gentle fade in/out at cue edges
  const fadeIn = easeOutCubic(clamp01((cueElapsed + 0.08) / 0.18));
  const fadeOut = clamp01((cue.endTime - clampedTime) / 0.14);
  const cueAlpha = Math.min(fadeIn, Math.max(0.25, fadeOut));

  const maxWidth = 740;
  const centerX = REEL_WIDTH / 2;
  const fontSize = cue.text.length > 62 ? 32 : 35;
  const lineHeight = fontSize * 1.46;
  const baseCenterY = 1388;

  const lowerText = cue.text.toLowerCase();
  const highlightRanges: Array<[number, number]> = [];
  for (const phrase of cue.highlights) {
    const clean = phrase.trim().toLowerCase();
    if (!clean) continue;
    let idx = lowerText.indexOf(clean);
    while (idx !== -1) {
      highlightRanges.push([idx, idx + clean.length]);
      idx = lowerText.indexOf(clean, idx + clean.length);
    }
  }

  interface WordToken {
    word: string;
    isHighlight: boolean;
    startFrac: number;
    endFrac: number;
  }

  // Weight each word's speaking duration proportionally to character length + tiny pause for punctuation
  const weights = rawWords.map((w) => {
    const base = Math.max(2.2, w.replace(/[.,;:!?«»'"()]/g, '').length + 1.4);
    const punctPause = /[.,;:!?]$/.test(w) ? 2.2 : 0;
    return base + punctPause;
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const tokens: WordToken[] = [];
  let charCursor = 0;
  let accWeight = 0;

  rawWords.forEach((word, i) => {
    const foundAt = lowerText.indexOf(word.toLowerCase(), charCursor);
    const startIdx = foundAt >= 0 ? foundAt : charCursor;
    const endIdx = startIdx + word.length;
    charCursor = endIdx;

    const isHighlight = highlightRanges.some(([rs, re]) => startIdx < re && endIdx > rs);
    // Keep 4% lead-in and 4% tail margin so final word finishes crisply before cue ends
    const startFrac = 0.02 + (accWeight / totalWeight) * 0.90;
    accWeight += weights[i];
    const endFrac = 0.02 + (accWeight / totalWeight) * 0.90;

    tokens.push({ word, isHighlight, startFrac, endFrac });
  });

  ctx.save();
  ctx.globalAlpha = cueAlpha;
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const spaceWidth = ctx.measureText(' ').width;
  const lines: WordToken[][] = [];
  let currentLine: WordToken[] = [];
  let currentWidth = 0;

  for (const token of tokens) {
    const w = ctx.measureText(token.word).width;
    if (currentLine.length > 0 && currentWidth + spaceWidth + w > maxWidth) {
      lines.push(currentLine);
      currentLine = [token];
      currentWidth = w;
    } else {
      if (currentLine.length > 0) currentWidth += spaceWidth;
      currentLine.push(token);
      currentWidth += w;
    }
  }
  if (currentLine.length > 0) lines.push(currentLine);

  const blockHeight = (lines.length - 1) * lineHeight;
  const startY = baseCenterY - blockHeight / 2;

  const unspokenColor = palette.isDark
    ? 'rgba(247, 246, 242, 0.34)'
    : '#C9CCC9';
  const spokenColor = palette.isDark ? '#FFFFFF' : '#141816';
  const accentColor = palette.accent;

  lines.forEach((line, lineIdx) => {
    const lineWidths = line.map((t) => ctx.measureText(t.word).width);
    const totalLineWidth =
      lineWidths.reduce((acc, w) => acc + w, 0) +
      spaceWidth * Math.max(0, line.length - 1);
    let x = centerX - totalLineWidth / 2;
    const y = startY + lineIdx * lineHeight;

    line.forEach((token, idxInLine) => {
      const w = lineWidths[idxInLine];
      const spokenT = clamp01(
        (cueProgress - token.startFrac) / Math.max(0.025, (token.endFrac - token.startFrac) * 0.65),
      );

      // Base unspoken word in discreet muted gray
      ctx.fillStyle = unspokenColor;
      ctx.fillText(token.word, x, y);

      // Smooth karaoke color fill as the voice reaches the word
      if (spokenT > 0.01) {
        ctx.save();
        ctx.globalAlpha = cueAlpha * easeOutCubic(spokenT);
        ctx.fillStyle = token.isHighlight ? accentColor : spokenColor;
        ctx.fillText(token.word, x, y);

        // Sleek signature underline beneath spoken accent words (matching reference video)
        if (token.isHighlight) {
          const lineProg = easeOutCubic(
            clamp01(
              (cueProgress - token.startFrac) /
                Math.max(0.03, token.endFrac - token.startFrac),
            ),
          );
          if (lineProg > 0.02) {
            const cleanW = w * lineProg;
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x, y + fontSize * 0.56);
            ctx.lineTo(x + cleanW, y + fontSize * 0.56);
            ctx.stroke();
          }
        }

        ctx.restore();
      }

      x += w + spaceWidth;
    });
  });

  ctx.restore();
}

function drawSafeZoneOverlay(ctx: CanvasRenderingContext2D, isDark: boolean) {
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(196, 162, 91, 0.55)' : 'rgba(13, 79, 60, 0.35)';
  ctx.fillStyle = isDark ? 'rgba(196, 162, 91, 0.09)' : 'rgba(13, 79, 60, 0.06)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);

  ctx.fillRect(0, 0, REEL_WIDTH, 130);
  ctx.fillRect(0, 1580, REEL_WIDTH, REEL_HEIGHT - 1580);
  ctx.fillRect(940, 960, 140, 620);
  ctx.strokeRect(60, 130, 880, 1450);

  ctx.setLineDash([]);
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillStyle = isDark ? 'rgba(196, 162, 91, 0.90)' : 'rgba(13, 79, 60, 0.72)';
  ctx.textAlign = 'left';
  ctx.fillText('ZONE SÉCURISÉE INSTAGRAM REELS', 78, 168);
  ctx.restore();
}

export function renderWhiteboardFrame(
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  totalDuration: number,
  scenes: ReelScene[],
  settings: WhiteboardSettings,
  logoVariants: LogoVariants | null,
) {
  const palette = resolvePalette(settings);
  const safeDuration = Math.max(1, totalDuration);

  // 1. Background (Pure White / Paper Grain OR Émerys Deep Forest Green #153D30)
  ctx.save();
  if (palette.isDark) {
    if (settings.background === 'paper_grain') {
      ctx.drawImage(getGreenPaperCanvas(), 0, 0, REEL_WIDTH, REEL_HEIGHT);
    } else {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, REEL_WIDTH, REEL_HEIGHT);
    }
  } else if (settings.background === 'paper_grain') {
    ctx.drawImage(getLightPaperCanvas(), 0, 0, REEL_WIDTH, REEL_HEIGHT);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, REEL_WIDTH, REEL_HEIGHT);
  }

  // 2. Top-Center Émerys Conseil Logo (original dark on white, crisp white on #153D30)
  const activeLogo = logoVariants
    ? palette.isDark
      ? logoVariants.light
      : logoVariants.dark
    : null;

  if (settings.showLogo && activeLogo) {
    const baseHeight = 144 * settings.logoScale;
    const aspect = activeLogo.width / Math.max(1, activeLogo.height);
    const drawH = baseHeight;
    const drawW = drawH * aspect;
    const logoX = (REEL_WIDTH - drawW) / 2;
    const logoY = 146;

    ctx.drawImage(activeLogo, logoX, logoY, drawW, drawH);
  }

  // 3. Active scene
  const clampedTime = Math.max(0, Math.min(safeDuration, currentTime));
  const activeScene =
    scenes.find((s) => clampedTime >= s.startTime && clampedTime < s.endTime) ||
    scenes[scenes.length - 1];

  if (activeScene) {
    const duration = Math.max(0.1, activeScene.endTime - activeScene.startTime);
    const sceneProgress = clamp01((clampedTime - activeScene.startTime) / duration);

    const isLastScene = activeScene.id === scenes[scenes.length - 1]?.id;
    const remainingSec = activeScene.endTime - clampedTime;
    const exitAlpha = !isLastScene && remainingSec < 0.18 ? clamp01(remainingSec / 0.18) : 1;
    const enterAlpha =
      clampedTime - activeScene.startTime < 0.14
        ? clamp01((clampedTime - activeScene.startTime) / 0.14)
        : 1;

    ctx.save();
    ctx.globalAlpha = Math.min(enterAlpha, exitAlpha);

    // 4. Hand-drawn editorial illustration
    const boilFrame = Math.floor(clampedTime * 6);
    const blueprint = getMotifBlueprint(activeScene.motif, palette, sceneProgress);

    let activeTip: Point | null = null;
    for (const stroke of blueprint.strokes) {
      const tip = drawSketchStroke(
        ctx,
        stroke,
        sceneProgress,
        boilFrame,
        settings.handDrawnJitter,
      );
      if (tip) activeTip = tip;
    }

    if (blueprint.customDraw) {
      blueprint.customDraw(ctx);
    }

    for (const lbl of blueprint.labels) {
      if (sceneProgress < lbl.start) continue;
      const a = easeOutCubic((sceneProgress - lbl.start) / 0.16);
      ctx.save();
      ctx.globalAlpha = a * ctx.globalAlpha;
      const fontFamily = lbl.serif
        ? '"Cormorant Garamond", Georgia, serif'
        : '"Plus Jakarta Sans", sans-serif';
      const style = lbl.italic ? 'italic ' : '';
      const weight = lbl.weight || '500';
      ctx.font = `${style}${weight} ${lbl.size}px ${fontFamily}`;
      ctx.textAlign = lbl.align || 'center';
      ctx.textBaseline = 'middle';

      if (lbl.highlightBg) {
        const w = ctx.measureText(lbl.text).width;
        const rx =
          lbl.align === 'right'
            ? lbl.x - w - 10
            : lbl.align === 'left'
              ? lbl.x - 10
              : lbl.x - w / 2 - 10;
        ctx.fillStyle = lbl.highlightBg;
        ctx.beginPath();
        ctx.roundRect(rx, lbl.y - lbl.size * 0.2, w + 20, lbl.size * 0.52, 6);
        ctx.fill();
      }

      ctx.fillStyle = lbl.color;
      ctx.fillText(lbl.text, lbl.x, lbl.y);
      ctx.restore();
    }

    // Subtle reference-style '+' sparkle flourishes around completed illustration
    if (sceneProgress > 0.62) {
      const spAlpha = easeOutCubic((sceneProgress - 0.62) / 0.25) * 0.65;
      const sparkCoords: Array<[number, number, number]> = [
        [152, 536, 9],
        [922, 514, 11],
        [902, 872, 8],
      ];
      ctx.save();
      ctx.globalAlpha = spAlpha * ctx.globalAlpha;
      ctx.strokeStyle = palette.isDark ? '#C4A25B' : '#C4A25B';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const [sx, sy, sr] of sparkCoords) {
        ctx.beginPath();
        ctx.moveTo(sx - sr, sy);
        ctx.lineTo(sx + sr, sy);
        ctx.moveTo(sx, sy - sr);
        ctx.lineTo(sx, sy + sr);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (settings.showPenNib && activeTip) {
      drawPenNib(ctx, activeTip, palette);
    }

    // 5. Discreet word-by-word karaoke French captions
    drawKaraokeCaption(ctx, activeScene, clampedTime, palette);

    ctx.restore();
  }

  // 6. Subtle bottom timeline progress line
  if (settings.showProgressBar) {
    const barY = 1852;
    const barMargin = 110;
    const barW = REEL_WIDTH - barMargin * 2;
    ctx.fillStyle = palette.isDark ? 'rgba(247, 246, 242, 0.14)' : 'rgba(23, 28, 26, 0.08)';
    ctx.beginPath();
    ctx.roundRect(barMargin, barY, barW, 5, 3);
    ctx.fill();

    const pct = clamp01(clampedTime / safeDuration);
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.roundRect(barMargin, barY, barW * pct, 5, 3);
    ctx.fill();
  }

  // 7. Optional Instagram Reels safe-zone guide
  if (settings.showSafeZone) {
    drawSafeZoneOverlay(ctx, palette.isDark);
  }

  ctx.restore();
}
