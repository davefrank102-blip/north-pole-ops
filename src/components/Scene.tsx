import { useEffect, useRef } from 'react';

type Star = {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  spark: boolean;
  opacity: number;
};

function makeStars(count: number): Star[] {
  let seed = 20261218;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: `${(rand() * 100).toFixed(2)}%`,
    top: `${(rand() * 58).toFixed(2)}%`,
    size: rand() > 0.92 ? 7 + rand() * 5 : 1 + rand() * 2.2,
    delay: `${(rand() * 5).toFixed(2)}s`,
    duration: `${(2.4 + rand() * 3.6).toFixed(2)}s`,
    spark: rand() > 0.9,
    opacity: 0.4 + rand() * 0.6,
  }));
}

const STARS = makeStars(88);

type TreeSpec = [number, number, number];

const BACK_TREES: TreeSpec[] = [
  [20, 430, 0.7],
  [130, 450, 0.86],
  [250, 420, 0.64],
  [360, 455, 0.8],
  [500, 428, 0.68],
  [620, 460, 0.92],
  [760, 424, 0.66],
  [880, 452, 0.84],
  [1020, 432, 0.72],
  [1160, 458, 0.9],
  [1300, 426, 0.68],
  [1430, 450, 0.82],
  [1550, 430, 0.7],
];

const MID_TREES: TreeSpec[] = [
  [40, 500, 1],
  [190, 515, 1.15],
  [340, 490, 0.92],
  [510, 520, 1.2],
  [700, 495, 0.98],
  [860, 525, 1.18],
  [1040, 500, 1.02],
  [1220, 520, 1.16],
  [1400, 495, 0.96],
  [1560, 515, 1.08],
];

const FRONT_TREES: TreeSpec[] = [
  [-10, 590, 1.35],
  [170, 600, 1.5],
  [390, 580, 1.25],
  [600, 605, 1.55],
  [840, 585, 1.3],
  [1060, 608, 1.48],
  [1280, 582, 1.28],
  [1500, 600, 1.45],
];

function Pine({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  const w = 78 * s;
  const h = 150 * s;
  const peak = y - h;
  return (
    <g>
      <polygon points={`${x},${peak} ${x - w * 0.42},${y - h * 0.58} ${x + w * 0.42},${y - h * 0.58}`} fill={fill} />
      <polygon points={`${x},${peak + h * 0.28} ${x - w * 0.58},${y - h * 0.28} ${x + w * 0.58},${y - h * 0.28}`} fill={fill} />
      <polygon points={`${x},${peak + h * 0.52} ${x - w * 0.76},${y} ${x + w * 0.76},${y}`} fill={fill} />
      <rect x={x - w * 0.06} y={y} width={w * 0.12} height={16 * s} fill={fill} />
      <g fill="rgba(244,250,255,0.88)">
        <polygon points={`${x},${peak + 2} ${x - w * 0.16},${peak + h * 0.14} ${x + w * 0.18},${peak + h * 0.13}`} />
        <polygon points={`${x - w * 0.02},${peak + h * 0.3} ${x - w * 0.32},${peak + h * 0.43} ${x + w * 0.16},${peak + h * 0.36}`} />
        <polygon points={`${x},${peak + h * 0.55} ${x - w * 0.28},${peak + h * 0.7} ${x + w * 0.24},${peak + h * 0.64}`} />
      </g>
    </g>
  );
}

function Cabin({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <polygon points={`${x},${y} ${x + 46},${y} ${x + 23},${y - 22}`} fill="#1a120e" />
      <rect x={x + 5} y={y} width={36} height={20} fill="#24160f" />
      <rect x={x + 10} y={y + 7} width={6} height={7} fill="#f0c14a" opacity="0.9" />
      <rect x={x + 24} y={y + 7} width={6} height={7} fill="#f6d78a" opacity="0.75" />
    </g>
  );
}

function Moon() {
  return (
    <svg className="moon" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6d4" stopOpacity="0.95" />
          <stop offset="42%" stopColor="#f0d48a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#f0d48a" stopOpacity="0" />
        </radialGradient>
        <mask id="crescent">
          <rect width="160" height="160" fill="black" />
          <circle cx="78" cy="80" r="42" fill="white" />
          <circle cx="98" cy="66" r="36" fill="black" />
        </mask>
      </defs>
      <circle cx="80" cy="80" r="78" fill="url(#moonGlow)" />
      <circle cx="78" cy="80" r="42" fill="#fff4cc" mask="url(#crescent)" />
    </svg>
  );
}

export function Scene({ snow }: { snow: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!snow) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    const flakes = Array.from({ length: reduced ? 36 : 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.6 + Math.random() * 2.1,
      vy: 0.35 + Math.random() * 1.15,
      drift: 0.15 + Math.random() * 0.45,
      a: 0.25 + Math.random() * 0.6,
    }));
    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const flake of flakes) {
        if (!reduced) {
          flake.y += flake.vy;
          flake.x += Math.sin(flake.y * 0.01) * flake.drift;
          if (flake.y > canvas.height + 6) flake.y = -8;
          if (flake.x < 0) flake.x = canvas.width;
          if (flake.x > canvas.width) flake.x = 0;
        }
        context.globalAlpha = flake.a;
        context.fillStyle = '#ffffff';
        context.beginPath();
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (!reduced) frame = window.requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [snow]);

  return (
    <div className="scene" aria-hidden="true">
      <div className="aurora" />
      {STARS.map((star) => (
        <span
          key={star.id}
          className={star.spark ? 'star spark' : 'star'}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            ['--dur' as string]: star.duration,
            ['--delay' as string]: star.delay,
            ['--max' as string]: String(star.opacity),
          }}
        />
      ))}
      <Moon />
      <svg className="pines" viewBox="0 0 1600 680" preserveAspectRatio="xMidYMax slice">
        {BACK_TREES.map(([x, y, s]) => (
          <Pine key={`b-${x}`} x={x} y={y} s={s} fill="#16384a" />
        ))}
        <Cabin x={250} y={470} />
        <Cabin x={1080} y={478} />
        {MID_TREES.map(([x, y, s]) => (
          <Pine key={`m-${x}`} x={x} y={y} s={s} fill="#0d2432" />
        ))}
        {FRONT_TREES.map(([x, y, s]) => (
          <Pine key={`f-${x}`} x={x} y={y} s={s} fill="#08141e" />
        ))}
        <path d="M0 600 C 240 560 480 630 760 580 C 1040 530 1280 620 1600 560 L1600 680 L0 680 Z" fill="#10202c" />
        <path d="M0 630 C 300 600 640 660 980 610 C 1240 575 1420 640 1600 600 L1600 680 L0 680 Z" fill="#e7f2f8" opacity="0.16" />
      </svg>
      {snow ? <canvas ref={canvasRef} className="snow" /> : null}
      <div className="vignette" />
    </div>
  );
}
