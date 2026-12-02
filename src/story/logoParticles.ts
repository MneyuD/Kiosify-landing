import { LOGO, type Frame } from './timeline';

/*
 * The real Kiosify logo drawn as particles on top of the glowing panel in the video.
 * Everything is a pure function of the story time `t`, so scrubbing backwards works:
 *   formStart → formEnd   particles fly in from scattered sparkles and assemble the logo
 *   formEnd   → burstStart the logo sits on the panel with a gentle shimmer
 *   burstStart → burstEnd  the logo bursts into mint sparks from the fingertip
 */

type P = { tx: number; ty: number; sx: number; sy: number; dx: number; dy: number; r: number; g: number; b: number; seed: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

export class LogoParticles {
  private ctx: CanvasRenderingContext2D;
  private parts: P[] = [];
  private w = 0;
  private h = 0;
  private dpr = 1;
  private ready = false;

  constructor(private canvas: HTMLCanvasElement, private frame: Frame) {
    this.ctx = canvas.getContext('2d')!;
    const img = new Image();
    img.src = '/images/kiosify-logo.png';
    img.decode().then(() => this.sample(img)).catch(() => undefined);
  }

  /** Sample the logo's dark/red pixels into particle targets (in 0..1 logo space). */
  private sample(img: HTMLImageElement) {
    const SW = 300;
    const SH = Math.round((SW * img.naturalHeight) / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = SW;
    c.height = SH;
    const cx = c.getContext('2d', { willReadFrequently: true })!;
    cx.drawImage(img, 0, 0, SW, SH);
    const data = cx.getImageData(0, 0, SW, SH).data;
    const step = 2;
    for (let y = 0; y < SH; y += step) {
      for (let x = 0; x < SW; x += step) {
        const i = (y * SW + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 110 || (r + g + b) / 3 > 205) continue;
        const red = r > 140 && g < 110 && b < 110;
        const ang = Math.random() * Math.PI * 2;
        this.parts.push({
          tx: x / SW,
          ty: y / SH,
          sx: 0.5 + Math.cos(ang) * (0.35 + Math.random() * 0.5),
          sy: 0.5 + Math.sin(ang) * (0.35 + Math.random() * 0.5),
          dx: Math.random() - 0.5,
          dy: Math.random() - 0.5,
          // navy logo, red dot — reads well on the light mint panel
          r: red ? 214 : 11,
          g: red ? 40 : 31,
          b: red ? 40 : 58,
          seed: Math.random(),
        });
      }
    }
    this.aspect = SH / SW;
    this.ready = true;
  }
  private aspect = 0.31;

  resize(w: number, h: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
  }

  draw(t: number) {
    const { ctx, w, h, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!this.ready || t < LOGO.formStart - 0.05 || t > LOGO.burstEnd + 0.05) return;

    // logo box on the panel (fractions of the video box → px)
    const { panel, tap } = this.frame;
    const lw = panel.w * 0.78 * w;
    const lh = lw * this.aspect;
    const lx = panel.cx * w - lw / 2;
    const ly = panel.cy * h - lh / 2 - panel.h * h * 0.06;
    const tapX = tap.x * w;
    const tapY = tap.y * h;
    const size = Math.max(1.2, lw / 170);

    const form = clamp01((t - LOGO.formStart) / (LOGO.formEnd - LOGO.formStart));
    const burst = clamp01((t - LOGO.burstStart) / (LOGO.burstEnd - LOGO.burstStart));

    for (const p of this.parts) {
      // staggered arrival so the logo "draws itself"
      const f = easeOut(clamp01(form * 1.6 - p.seed * 0.6));
      let x = (p.sx + (p.tx - p.sx) * f) * lw + lx;
      let y = (p.sy + (p.ty - p.sy) * f) * lh + ly;
      // shimmer while resting
      x += Math.sin(t * 3 + p.seed * 40) * 0.4 * f;
      y += Math.cos(t * 2.6 + p.seed * 30) * 0.4 * f;

      let r = p.r, g = p.g, b = p.b;
      let alpha = 0.35 + 0.65 * f;
      if (burst > 0) {
        // explode away from the fingertip, turning into mint sparks
        const vx = x - tapX + p.dx * 40;
        const vy = y - tapY + p.dy * 40;
        const len = Math.hypot(vx, vy) || 1;
        const e = easeOut(burst);
        const dist = e * (120 + p.seed * 260) * (w / 400);
        x += (vx / len) * dist;
        y += (vy / len) * dist + e * e * 40;
        const k = clamp01(burst * 2.5);
        r = r + (122 - r) * k;
        g = g + (240 - g) * k;
        b = b + (210 - b) * k;
        alpha *= 1 - clamp01((burst - 0.35) / 0.65);
      }
      // while forming, particles start as bright mint sparkles
      if (f < 1 && burst === 0) {
        const k = 1 - f;
        r = r + (160 - r) * k;
        g = g + (255 - g) * k;
        b = b + (230 - b) * k;
      }
      ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha.toFixed(3)})`;
      const s = burst > 0 ? size * (1 + p.seed) : size;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }
}
