import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { birthdayAudio } from '../utils/birthdayAudio';

export interface ConfettiHandle {
  burstConfetti: (count?: number, originX?: number, originY?: number) => void;
  launchFirework: (x?: number, y?: number) => void;
  grandFinale: () => void;
  surpriseCelebration: () => void;
}

interface ConfettiCanvasProps {
  /** When true, launches continuous celebratory fireworks nonstop in the background */
  continuous?: boolean;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  rotationSpeed: number;
  shape: 'rect' | 'circle' | 'spark' | 'willow';
  trail?: TrailPoint[];
  twinkle?: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondary: string;
  style: 'chrysanthemum' | 'ring' | 'willow' | 'double';
  trail: TrailPoint[];
  scale: number;
  playSound: boolean;
}

interface SkyFlash {
  x: number;
  y: number;
  color: string;
  alpha: number;
  radius: number;
}

const COLORS = [
  '#ff2e93', // hot neon pink
  '#ec4899', // magenta pink
  '#c084fc', // electric violet
  '#22d3ee', // electric cyan
  '#38bdf8', // sky neon blue
  '#fde047', // golden yellow
  '#fb923c', // bright orange gold
  '#4ade80', // electric mint spark
  '#ffffff', // pure white flash
];

const GOLD_PALETTE = ['#fde047', '#facc15', '#fb923c', '#fef08a', '#ffffff'];

export const ConfettiCanvas = forwardRef<ConfettiHandle, ConfettiCanvasProps>(
  function ConfettiCanvas({ continuous = false }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rocketsRef = useRef<Rocket[]>([]);
    const flashesRef = useRef<SkyFlash[]>([]);
    const timersRef = useRef<number[]>([]);
    const rafRef = useRef<number | null>(null);
    const runningRef = useRef(false);

    const ensureSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const w = window.innerWidth || document.documentElement.clientWidth || 390;
      const h = window.innerHeight || document.documentElement.clientHeight || 844;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return canvas;
    };

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        fn();
      }, ms);
      timersRef.current.push(id);
    };

    const explodeAt = (
      cx: number,
      cy: number,
      primary: string,
      secondary: string,
      style: Rocket['style'] = 'chrysanthemum',
      scale = 1,
      playSound = false
    ) => {
      if (playSound) {
        birthdayAudio.playFireworkBoomSfx(Math.min(1.2, 0.7 + scale * 0.3));
      }

      flashesRef.current.push({
        x: cx,
        y: cy,
        color: primary,
        alpha: 0.45,
        radius: 140 * scale,
      });

      const addSpark = (
        angle: number,
        speed: number,
        color: string,
        shape: 'spark' | 'willow',
        decayBase: number,
        gravity: number,
        drag: number,
        size: number,
        twinkle = false
      ) => {
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size,
          color,
          alpha: 1,
          decay: decayBase + Math.random() * 0.006,
          gravity,
          drag,
          rotation: 0,
          rotationSpeed: 0,
          shape,
          trail: [{ x: cx, y: cy }],
          twinkle,
        });
      };

      if (style === 'willow') {
        const count = Math.round(64 * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (2.2 + Math.random() * 6.0) * scale;
          const col = GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)];
          addSpark(angle, speed, col, 'willow', 0.0085, 0.095, 0.96, 3.0, true);
        }
        for (let i = 0; i < 18; i++) {
          addSpark(Math.random() * Math.PI * 2, (1 + Math.random() * 2.4) * scale, primary, 'spark', 0.016, 0.05, 0.95, 2.5);
        }
      } else if (style === 'ring') {
        const ringCount = Math.round(44 * scale);
        for (let i = 0; i < ringCount; i++) {
          const angle = (Math.PI * 2 * i) / ringCount;
          addSpark(angle, 5.8 * scale, primary, 'spark', 0.011, 0.045, 0.965, 3.2);
        }
        for (let i = 0; i < 24; i++) {
          addSpark(Math.random() * Math.PI * 2, (1.6 + Math.random() * 3.5) * scale, secondary, 'spark', 0.013, 0.055, 0.96, 2.4, true);
        }
      } else if (style === 'double') {
        const outer = Math.round(66 * scale);
        for (let i = 0; i < outer; i++) {
          const angle = (Math.PI * 2 * i) / outer + (Math.random() - 0.5) * 0.1;
          const speed = (4.4 + Math.random() * 4.8) * scale;
          addSpark(angle, speed, i % 3 === 0 ? '#ffffff' : primary, 'spark', 0.01, 0.058, 0.962, 3.1, true);
        }
        const inner = Math.round(34 * scale);
        for (let i = 0; i < inner; i++) {
          const angle = (Math.PI * 2 * i) / inner + (Math.random() - 0.5) * 0.14;
          const speed = (2.0 + Math.random() * 2.8) * scale;
          addSpark(angle, speed, secondary, 'spark', 0.013, 0.05, 0.958, 2.7, true);
        }
      } else {
        const count = Math.round(58 * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (2.6 + Math.random() * 6.2) * scale;
          const col = i % 5 === 0 ? '#ffffff' : i % 2 === 0 ? primary : secondary;
          addSpark(angle, speed, col, 'spark', 0.0105, 0.06, 0.963, 2.9 + Math.random() * 1.1, i % 4 === 0);
        }
      }
    };

    const spawnConfettiCannon = (ox: number, oy: number, count: number, boost = 1) => {
      const canvas = ensureSize();
      if (!canvas) return;
      const cx = canvas.width * ox;
      const cy = canvas.height * oy;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (4.5 + Math.random() * 11.5) * boost;
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 30,
          y: cy + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 6,
          size: 7 + Math.random() * 8,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          decay: 0.0068 + Math.random() * 0.005,
          gravity: 0.14,
          drag: 0.985,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.28,
          shape: Math.random() > 0.22 ? 'rect' : 'circle',
        });
      }
    };

    const startLoop = () => {
      if (runningRef.current) return;
      runningRef.current = true;

      const tick = () => {
        const canvas = ensureSize();
        if (!canvas) {
          runningRef.current = false;
          return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          runningRef.current = false;
          return;
        }

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // 1) Draw bright radial sky flash behind explosions
        const nextFlashes: SkyFlash[] = [];
        for (const f of flashesRef.current) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
          grad.addColorStop(0, f.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = Math.max(0, f.alpha);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
          f.alpha -= 0.032;
          f.radius += 5;
          if (f.alpha > 0.01) nextFlashes.push(f);
        }
        flashesRef.current = nextFlashes;
        ctx.globalAlpha = 1;

        // 2) Rising rockets with crisp neon tails
        const nextRockets: Rocket[] = [];
        for (const r of rocketsRef.current) {
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.22;
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();

          if (r.trail.length > 1) {
            for (let i = 1; i < r.trail.length; i++) {
              const prev = r.trail[i - 1];
              const curr = r.trail[i];
              const frac = i / r.trail.length;
              ctx.globalAlpha = frac * 0.95;
              ctx.strokeStyle = i > r.trail.length - 3 ? '#ffffff' : r.color;
              ctx.lineWidth = Math.max(1.5, frac * 4.2);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(curr.x, curr.y);
              ctx.stroke();
            }
          }

          ctx.globalAlpha = 1;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 3.6, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -0.6) {
            explodeAt(r.x, r.y, r.color, r.secondary, r.style, r.scale, r.playSound);
          } else {
            nextRockets.push(r);
          }
        }
        rocketsRef.current = nextRockets;

        // 3) Draw sparks + confetti (crisp source-over so it ALWAYS shows vividly on every mobile browser!)
        const nextParticles: Particle[] = [];
        const maxKeep = 900;
        const startIdx = Math.max(0, particlesRef.current.length - maxKeep);

        for (let idx = startIdx; idx < particlesRef.current.length; idx++) {
          const p = particlesRef.current[idx];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.vx *= p.drag;
          p.vy *= p.drag;
          p.rotation += p.rotationSpeed;
          p.alpha -= p.decay;

          if (p.alpha <= 0.02 || p.y > h + 50 || p.x < -50 || p.x > w + 50) continue;

          const flicker = p.twinkle ? (Math.random() > 0.22 ? 1 : 0.4) : 1;
          const drawAlpha = Math.max(0, p.alpha * flicker);

          if (p.shape === 'spark' || p.shape === 'willow') {
            if (p.trail) {
              p.trail.push({ x: p.x, y: p.y });
              const maxTrail = p.shape === 'willow' ? 8 : 6;
              if (p.trail.length > maxTrail) p.trail.shift();
            }

            if (p.trail && p.trail.length > 1) {
              for (let i = 1; i < p.trail.length; i++) {
                const prev = p.trail[i - 1];
                const curr = p.trail[i];
                const frac = i / p.trail.length;
                ctx.globalAlpha = drawAlpha * frac * 0.92;
                ctx.strokeStyle = p.color;
                ctx.lineWidth = Math.max(1.2, p.size * frac);
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(prev.x, prev.y);
                ctx.lineTo(curr.x, curr.y);
                ctx.stroke();
              }
            }

            ctx.globalAlpha = drawAlpha;
            ctx.fillStyle = p.alpha > 0.55 ? '#ffffff' : p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.72, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'rect') {
            ctx.save();
            ctx.globalAlpha = drawAlpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
            ctx.restore();
          } else {
            ctx.globalAlpha = drawAlpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.52, 0, Math.PI * 2);
            ctx.fill();
          }

          nextParticles.push(p);
        }

        ctx.globalAlpha = 1;
        particlesRef.current = nextParticles;

        if (
          nextParticles.length > 0 ||
          rocketsRef.current.length > 0 ||
          flashesRef.current.length > 0
        ) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          runningRef.current = false;
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const launchRocket = (
      startXNorm?: number,
      targetYNorm?: number,
      style?: Rocket['style'],
      scale = 1,
      playSound = false
    ) => {
      const canvas = ensureSize();
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const sx = (startXNorm ?? 0.1 + Math.random() * 0.8) * w;
      const ty = (targetYNorm ?? 0.14 + Math.random() * 0.34) * h;
      const primary = COLORS[Math.floor(Math.random() * (COLORS.length - 1))];
      const secondary = COLORS[Math.floor(Math.random() * (COLORS.length - 1))];
      const styles: Rocket['style'][] = ['chrysanthemum', 'double', 'willow', 'ring'];
      const chosen = style ?? styles[Math.floor(Math.random() * styles.length)];

      const travelDist = Math.max(120, h - ty);
      const vy = -Math.sqrt(travelDist * 0.48);

      rocketsRef.current.push({
        x: sx,
        y: h + 8,
        vx: (Math.random() - 0.5) * 2.2,
        vy,
        targetY: ty,
        color: primary,
        secondary,
        style: chosen,
        trail: [{ x: sx, y: h + 8 }],
        scale,
        playSound,
      });
      startLoop();
    };

    // Keep continuous aatash bazi running nonstop while the birthday page is open!
    useEffect(() => {
      if (!continuous) return;

      // Launch one immediately when entering continuous mode
      launchRocket(0.2 + Math.random() * 0.6, 0.16 + Math.random() * 0.28, undefined, 1.05, false);

      const interval = window.setInterval(() => {
        if (document.hidden) return;
        const burstCount = Math.random() > 0.45 ? 2 : 1;
        for (let i = 0; i < burstCount; i++) {
          const x = 0.12 + Math.random() * 0.76;
          const y = 0.14 + Math.random() * 0.32;
          const scale = 0.9 + Math.random() * 0.38;
          window.setTimeout(() => {
            launchRocket(x, y, undefined, scale, false);
          }, i * 260);
        }
      }, 1150);

      return () => {
        window.clearInterval(interval);
      };
    }, [continuous]);

    useImperativeHandle(ref, () => ({
      burstConfetti(count = 75, originX = 0.5, originY = 0.42) {
        spawnConfettiCannon(originX, originY, count, 1);
        startLoop();
      },

      launchFirework(x, y) {
        launchRocket(x, y, undefined, 1.1, true);
      },

      grandFinale() {
        const canvas = ensureSize();
        if (!canvas) return;

        spawnConfettiCannon(0.18, 0.58, 70, 1.1);
        spawnConfettiCannon(0.82, 0.58, 70, 1.1);
        explodeAt(canvas.width * 0.5, canvas.height * 0.26, '#ff2e93', '#22d3ee', 'double', 1.2, true);
        startLoop();

        const volley: Array<{ delay: number; x: number; y: number; style: Rocket['style']; scale: number }> = [
          { delay: 140, x: 0.22, y: 0.24, style: 'chrysanthemum', scale: 1.05 },
          { delay: 260, x: 0.78, y: 0.24, style: 'chrysanthemum', scale: 1.05 },
          { delay: 560, x: 0.48, y: 0.18, style: 'willow', scale: 1.25 },
          { delay: 840, x: 0.16, y: 0.3, style: 'ring', scale: 1.05 },
          { delay: 980, x: 0.84, y: 0.28, style: 'ring', scale: 1.05 },
          { delay: 1320, x: 0.35, y: 0.22, style: 'double', scale: 1.2 },
          { delay: 1520, x: 0.65, y: 0.2, style: 'double', scale: 1.2 },
          { delay: 1900, x: 0.5, y: 0.18, style: 'willow', scale: 1.3 },
        ];

        volley.forEach((v) => {
          schedule(() => launchRocket(v.x, v.y, v.style, v.scale, true), v.delay);
        });
      },

      surpriseCelebration() {
        const canvas = ensureSize();
        if (!canvas) return;

        // Instant explosive burst straight out of the gift box + confetti cannons
        explodeAt(canvas.width * 0.5, canvas.height * 0.42, '#ff2e93', '#fde047', 'double', 1.3, true);
        explodeAt(canvas.width * 0.24, canvas.height * 0.32, '#22d3ee', '#ffffff', 'chrysanthemum', 1.05, false);
        explodeAt(canvas.width * 0.76, canvas.height * 0.32, '#fde047', '#ff2e93', 'chrysanthemum', 1.05, false);
        spawnConfettiCannon(0.5, 0.52, 95, 1.2);
        spawnConfettiCannon(0.14, 0.7, 65, 1.15);
        spawnConfettiCannon(0.86, 0.7, 65, 1.15);
        startLoop();

        const openingShow: Array<{ delay: number; x: number; y: number; style: Rocket['style']; scale: number }> = [
          { delay: 120, x: 0.22, y: 0.24, style: 'chrysanthemum', scale: 1.15 },
          { delay: 240, x: 0.78, y: 0.22, style: 'chrysanthemum', scale: 1.15 },
          { delay: 500, x: 0.48, y: 0.18, style: 'willow', scale: 1.25 },
          { delay: 800, x: 0.32, y: 0.22, style: 'double', scale: 1.2 },
          { delay: 980, x: 0.68, y: 0.2, style: 'double', scale: 1.2 },
          { delay: 1320, x: 0.5, y: 0.18, style: 'willow', scale: 1.35 },
          { delay: 1580, x: 0.18, y: 0.28, style: 'ring', scale: 1.15 },
          { delay: 1760, x: 0.82, y: 0.26, style: 'ring', scale: 1.15 },
        ];

        openingShow.forEach((rocket) => {
          schedule(() => launchRocket(rocket.x, rocket.y, rocket.style, rocket.scale, true), rocket.delay);
        });

        schedule(() => {
          spawnConfettiCannon(0.25, 0.22, 55, 0.9);
          spawnConfettiCannon(0.75, 0.22, 55, 0.9);
          startLoop();
        }, 1050);
      },
    }));

    useEffect(() => {
      ensureSize();
      window.addEventListener('resize', ensureSize);
      return () => {
        window.removeEventListener('resize', ensureSize);
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen pointer-events-none z-[9999]"
      />
    );
  }
);
