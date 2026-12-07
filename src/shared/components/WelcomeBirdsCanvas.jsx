import React, { useEffect, useRef } from 'react';

const BIRD_PALETTES = [
  { upper: '#059669', lower: '#10b981', accent: '#34d399' },
  { upper: '#047857', lower: '#0d9488', accent: '#2dd4bf' },
  { upper: '#0f766e', lower: '#14b8a6', accent: '#5eead4' },
  { upper: '#0369a1', lower: '#0ea5e9', accent: '#38bdf8' }
];

function createCloudSprite(width, height, seed) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const puffs = [
    { x: 0.24, y: 0.62, r: 0.22 },
    { x: 0.38, y: 0.48, r: 0.28 },
    { x: 0.54, y: 0.42, r: 0.31 },
    { x: 0.68, y: 0.52, r: 0.25 },
    { x: 0.78, y: 0.64, r: 0.19 },
    { x: 0.48, y: 0.64, r: 0.27 }
  ];

  puffs.forEach((p, idx) => {
    const jitterX = Math.sin(seed * 7 + idx * 2.1) * 0.03;
    const jitterY = Math.cos(seed * 5 + idx * 1.7) * 0.025;
    const cx = (p.x + jitterX) * width;
    const cy = (p.y + jitterY) * height;
    const rad = p.r * width;

    const shadowGrad = ctx.createRadialGradient(cx, cy + rad * 0.18, rad * 0.1, cx, cy + rad * 0.18, rad);
    shadowGrad.addColorStop(0, 'rgba(148, 178, 204, 0.22)');
    shadowGrad.addColorStop(0.65, 'rgba(186, 210, 228, 0.08)');
    shadowGrad.addColorStop(1, 'rgba(186, 210, 228, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy + rad * 0.18, rad, 0, Math.PI * 2);
    ctx.fill();

    const lightGrad = ctx.createRadialGradient(cx - rad * 0.12, cy - rad * 0.14, rad * 0.05, cx, cy, rad);
    lightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    lightGrad.addColorStop(0.55, 'rgba(248, 252, 255, 0.58)');
    lightGrad.addColorStop(1, 'rgba(248, 252, 255, 0)');
    ctx.fillStyle = lightGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  });

  return off;
}

function createInitialClouds(width, height) {
  const sprites = [
    createCloudSprite(360, 170, 1),
    createCloudSprite(420, 190, 2),
    createCloudSprite(320, 150, 3)
  ];
  const clouds = [];
  const total = 11;
  for (let i = 0; i < total; i++) {
    const isNear = i >= 5;
    const scale = isNear ? 0.95 + (i % 3) * 0.28 : 0.7 + (i % 3) * 0.22;
    clouds.push({
      sprite: sprites[i % sprites.length],
      x: ((i / total) * (width + 420)) - 220,
      y: isNear ? height * (0.48 + ((i * 19) % 42) / 100) : height * (0.04 + ((i * 23) % 44) / 100),
      scale,
      speed: isNear ? 0.34 + (i % 3) * 0.12 : 0.14 + (i % 3) * 0.06,
      alpha: isNear ? 0.82 : 0.58
    });
  }
  return clouds;
}

function createInitialBirds(width, height) {
  const count = width < 640 ? 18 : 26;
  const birds = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.35;
    const speed = 1.6 + (i % 5) * 0.28;
    const depth = 0.48 + ((i * 17) % 68) / 100;
    const clusterX = i % 2 === 0 ? width * 0.24 : width * 0.76;
    const clusterY = i % 3 === 0 ? height * 0.26 : height * 0.68;
    birds.push({
      x: clusterX + Math.cos(angle) * (80 + (i % 6) * 38),
      y: clusterY + Math.sin(angle) * (60 + (i % 5) * 30),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.6,
      z: depth,
      wingPhase: i * 0.7,
      wingSpeed: 0.17 + (i % 4) * 0.025,
      panic: 0,
      palette: BIRD_PALETTES[i % BIRD_PALETTES.length]
    });
  }
  return birds;
}

function drawOrigamiBird(ctx, bird) {
  const angle = Math.atan2(bird.vy, bird.vx);
  const size = 9 + bird.z * 11;
  const flap = Math.sin(bird.wingPhase);
  const wingLift = flap * size * 0.92;
  const backWingLift = -flap * size * 0.52 - size * 0.28;
  const alpha = Math.min(0.92, 0.36 + bird.z * 0.52);

  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  ctx.moveTo(size * 0.85, 0);
  ctx.lineTo(-size * 0.35, backWingLift);
  ctx.lineTo(-size * 0.95, -size * 0.08);
  ctx.closePath();
  ctx.fillStyle = bird.palette.accent;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(size * 1.05, 0);
  ctx.lineTo(-size * 0.9, -size * 0.16);
  ctx.lineTo(-size * 0.48, size * 0.22);
  ctx.closePath();
  ctx.fillStyle = bird.palette.upper;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(size * 0.62, 0);
  ctx.lineTo(-size * 0.22, wingLift);
  ctx.lineTo(-size * 0.72, size * 0.06);
  ctx.closePath();
  ctx.fillStyle = flap >= 0 ? bird.palette.lower : bird.palette.upper;
  ctx.fill();

  ctx.restore();
}

export default function WelcomeBirdsCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const clouds = createInitialClouds(width, height);
    const birds = createInitialBirds(width, height);
    const pointer = { x: -9999, y: -9999, active: false };

    const handleMouseMove = e => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const handleTouchMove = e => {
      const t = e.touches?.[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
    };
    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;

    const renderFrame = stepMotion => {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#D4EBF8');
      skyGrad.addColorStop(0.48, '#EAF6F4');
      skyGrad.addColorStop(1, '#F6FAF8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      const sunGrad = ctx.createRadialGradient(width * 0.84, height * 0.14, 10, width * 0.84, height * 0.14, Math.max(width, height) * 0.5);
      sunGrad.addColorStop(0, 'rgba(255, 247, 224, 0.82)');
      sunGrad.addColorStop(0.42, 'rgba(254, 243, 199, 0.28)');
      sunGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      const meadowGrad = ctx.createRadialGradient(width * 0.16, height * 0.92, 10, width * 0.16, height * 0.92, Math.max(width, height) * 0.55);
      meadowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
      meadowGrad.addColorStop(0.5, 'rgba(20, 184, 166, 0.06)');
      meadowGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
      ctx.fillStyle = meadowGrad;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        if (stepMotion) {
          c.x += c.speed;
          const cw = c.sprite.width * c.scale;
          if (c.x > width + 80) c.x = -cw - 60;
        }
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.drawImage(c.sprite, c.x, c.y, c.sprite.width * c.scale, c.sprite.height * c.scale);
        ctx.restore();
      }

      if (stepMotion) {
        const sepDistSq = 56 * 56;
        const alignDistSq = 145 * 145;
        const cohDistSq = 180 * 180;
        const mouseRadSq = 190 * 190;
        const margin = 85;

        for (let i = 0; i < birds.length; i++) {
          const b = birds[i];
          let sepX = 0;
          let sepY = 0;
          let alignX = 0;
          let alignY = 0;
          let alignN = 0;
          let cohX = 0;
          let cohY = 0;
          let cohN = 0;

          for (let j = 0; j < birds.length; j++) {
            if (i === j) continue;
            const o = birds[j];
            const dx = b.x - o.x;
            const dy = b.y - o.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 0 && distSq < sepDistSq) {
              const inv = 1 / Math.sqrt(distSq);
              sepX += dx * inv;
              sepY += dy * inv;
            }
            if (distSq < alignDistSq) {
              alignX += o.vx;
              alignY += o.vy;
              alignN += 1;
            }
            if (distSq < cohDistSq) {
              cohX += o.x;
              cohY += o.y;
              cohN += 1;
            }
          }

          b.vx += sepX * 0.085;
          b.vy += sepY * 0.085;

          if (alignN > 0) {
            b.vx += (alignX / alignN - b.vx) * 0.032;
            b.vy += (alignY / alignN - b.vy) * 0.032;
          }
          if (cohN > 0) {
            b.vx += (cohX / cohN - b.x) * 0.00055;
            b.vy += (cohY / cohN - b.y) * 0.00055;
          }

          if (pointer.active) {
            const mdx = b.x - pointer.x;
            const mdy = b.y - pointer.y;
            const mDistSq = mdx * mdx + mdy * mdy;
            if (mDistSq > 1 && mDistSq < mouseRadSq) {
              const mDist = Math.sqrt(mDistSq);
              const strength = (1 - mDist / 190) * 1.15;
              b.vx += (mdx / mDist) * strength;
              b.vy += (mdy / mDist) * strength;
              b.panic = Math.min(1, b.panic + 0.35);
            }
          }

          if (b.x < margin) b.vx += 0.14;
          else if (b.x > width - margin) b.vx -= 0.14;
          if (b.y < margin) b.vy += 0.14;
          else if (b.y > height - margin) b.vy -= 0.14;

          b.panic = Math.max(0, b.panic - 0.025);
          const minSpeed = 1.45;
          const maxSpeed = 3.25 + b.panic * 2.4;
          const speed = Math.hypot(b.vx, b.vy) || 0.01;
          if (speed > maxSpeed) {
            b.vx = (b.vx / speed) * maxSpeed;
            b.vy = (b.vy / speed) * maxSpeed;
          } else if (speed < minSpeed) {
            b.vx = (b.vx / speed) * minSpeed;
            b.vy = (b.vy / speed) * minSpeed;
          }

          b.x += b.vx * (0.7 + b.z * 0.45);
          b.y += b.vy * (0.7 + b.z * 0.45);
          b.wingPhase += b.wingSpeed * (1 + b.panic * 1.25);
        }
      }

      birds.sort((a, b) => a.z - b.z);
      for (let i = 0; i < birds.length; i++) {
        drawOrigamiBird(ctx, birds[i]);
      }

      if (stepMotion) {
        rafId = requestAnimationFrame(() => renderFrame(true));
      }
    };

    renderFrame(!prefersReduced);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
