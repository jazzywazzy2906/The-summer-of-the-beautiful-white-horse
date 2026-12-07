import React, { useEffect, useRef } from 'react';

interface DustCanvasProps {
  velocityRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  twilightRef: React.MutableRefObject<number>;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export const DustCanvas: React.FC<DustCanvasProps> = ({
  velocityRef,
  mouseRef,
  twilightRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const COUNT = reducedMotion ? 32 : 84;
    const particles = Array.from({ length: COUNT }, (_, idx) => ({
      x: (Math.random() - 0.5) * 1.85,
      y: (Math.random() - 0.5) * 1.85,
      z: Math.random() * 0.94 + 0.04,
      size: idx % 7 === 0 ? 2.4 + Math.random() * 1.8 : 0.8 + Math.random() * 1.7,
      isMist: idx % 11 === 0,
      driftX: (Math.random() - 0.5) * 0.00036,
      driftY: -0.00012 - Math.random() * 0.00028,
      alpha: idx % 11 === 0 ? 0.09 + Math.random() * 0.07 : 0.24 + Math.random() * 0.5,
    }));

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const velZ = velocityRef.current;
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const twilight = twilightRef.current;

      const zSpeed = reducedMotion ? 0 : clamp(velZ * 0.00038, -0.026, 0.026);

      for (let i = 0; i < COUNT; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.driftX;
          p.y += p.driftY;
          p.z -= zSpeed;
        }

        if (p.z <= 0.04) {
          p.z = 0.98;
          p.x = (Math.random() - 0.5) * 1.75;
          p.y = (Math.random() - 0.5) * 1.75;
        } else if (p.z >= 1) {
          p.z = 0.06;
          p.x = (Math.random() - 0.5) * 1.75;
          p.y = (Math.random() - 0.5) * 1.75;
        }

        if (p.x > 1.12) p.x = -1.12;
        if (p.x < -1.12) p.x = 1.12;
        if (p.y > 1.12) p.y = -1.12;
        if (p.y < -1.12) p.y = 1.12;

        const scale = 1 / (p.z * 1.35 + 0.16);
        const px = width * 0.5 + (p.x * width * 0.46 - mx * 34 * (1 - p.z)) * scale;
        const py = height * 0.5 + (p.y * height * 0.46 - my * 26 * (1 - p.z)) * scale;

        if (px < -80 || px > width + 80 || py < -80 || py > height + 80) continue;

        const depthFade = smoothstep(1.0, 0.72, p.z) * smoothstep(0.04, 0.2, p.z);
        const opacity = p.alpha * depthFade;

        if (p.isMist) {
          // Soft drifting golden-cream mist wisp
          const mistRadius = clamp(p.size * scale * 16, 18, 95);
          const grad = ctx.createRadialGradient(px, py, 0, px, py, mistRadius);
          const mr = Math.round(lerp(248, 130, twilight));
          const mg = Math.round(lerp(236, 142, twilight));
          const mb = Math.round(lerp(212, 165, twilight));
          grad.addColorStop(0, `rgba(${mr}, ${mg}, ${mb}, ${opacity})`);
          grad.addColorStop(1, `rgba(${mr}, ${mg}, ${mb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, mistRadius, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const radius = clamp(p.size * scale * 0.72, 0.65, 5.0);
        const r = Math.round(lerp(200, 198, twilight));
        const g = Math.round(lerp(138, 174, twilight));
        const b = Math.round(lerp(54, 146, twilight));

        ctx.beginPath();
        if (!reducedMotion && Math.abs(velZ) > 6) {
          const dx = px - width * 0.5;
          const dy = py - height * 0.5;
          const streak = clamp(Math.abs(velZ) * 0.0022, 0, 0.088);
          ctx.moveTo(px, py);
          ctx.lineTo(px - dx * streak, py - dy * streak);
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${opacity * 0.78})`;
          ctx.lineWidth = radius * 1.15;
          ctx.lineCap = 'round';
          ctx.stroke();
        } else {
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [velocityRef, mouseRef, twilightRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
};
