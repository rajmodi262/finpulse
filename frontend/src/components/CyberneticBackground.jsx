import React, { useEffect, useRef } from 'react';

export default function CyberneticBackground({ themeMode = 'light' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouse = { x: width / 2, y: height / 2, active: false };

    const isLight = themeMode === 'light';

    // Palette per theme mode
    const colors = isLight ? {
      bgTop: '#f8fafc',
      bgMid: '#f1f5f9',
      bgBottom: '#ffffff',
      grid: 'rgba(203, 213, 225, 0.5)',
      gridH: 'rgba(37, 99, 235, 0.15)',
      particles: ['#2563eb', '#0284c7', '#059669', '#7c3aed'],
      link: 'rgba(37, 99, 235, 0.12)',
      nebula1: 'rgba(37, 99, 235, 0.05)',
      nebula2: 'rgba(124, 58, 237, 0.04)',
      glow: 'rgba(37, 99, 235, 0.08)'
    } : {
      bgTop: '#030712',
      bgMid: '#050c1e',
      bgBottom: '#02040a',
      grid: 'rgba(0, 242, 254, 0.07)',
      gridH: 'rgba(0, 242, 254, 0.22)',
      particles: ['#00f2fe', '#38bdf8', '#818cf8', '#34d399'],
      link: 'rgba(0, 242, 254, 0.12)',
      nebula1: 'rgba(0, 242, 254, 0.09)',
      nebula2: 'rgba(168, 85, 247, 0.08)',
      glow: 'rgba(0, 242, 254, 0.12)'
    };

    // Particle nodes
    const particleCount = Math.min(80, Math.floor((width * height) / 16000));
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2.2 + 0.8,
        color: colors.particles[Math.floor(Math.random() * colors.particles.length)],
        pulse: Math.random() * Math.PI * 2
      });
    }

    // Grid floor configuration
    let gridOffset = 0;
    const horizonY = height * 0.65;

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('resize', handleResize);

    let animationFrameId;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);
      ctx.clearRect(0, 0, width, height);

      // 1. Base Gradient
      const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
      baseGrad.addColorStop(0, colors.bgTop);
      baseGrad.addColorStop(0.5, colors.bgMid);
      baseGrad.addColorStop(1, colors.bgBottom);
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Slow Organic Chromatic Auroras
      const time = Date.now() * 0.0006;

      const aur1X = width * 0.25 + Math.sin(time) * 120;
      const aur1Y = height * 0.2 + Math.cos(time * 0.8) * 80;
      const grad1 = ctx.createRadialGradient(aur1X, aur1Y, 20, aur1X, aur1Y, width * 0.55);
      grad1.addColorStop(0, colors.nebula1);
      grad1.addColorStop(1, 'transparent');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const aur2X = width * 0.8 + Math.cos(time * 0.7) * 110;
      const aur2Y = height * 0.45 + Math.sin(time) * 90;
      const grad2 = ctx.createRadialGradient(aur2X, aur2Y, 20, aur2X, aur2Y, width * 0.5);
      grad2.addColorStop(0, colors.nebula2);
      grad2.addColorStop(1, 'transparent');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // 3. Mouse Interactive Spotlight
      if (mouse.active) {
        const mouseGlow = ctx.createRadialGradient(mouse.x, mouse.y, 10, mouse.x, mouse.y, 280);
        mouseGlow.addColorStop(0, colors.glow);
        mouseGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = mouseGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Perspective Horizon Grid Lines
      gridOffset = (gridOffset + 0.3) % 40;
      ctx.save();
      ctx.strokeStyle = colors.grid;
      ctx.lineWidth = 1;

      const vpX = width * 0.5;
      const vpY = horizonY;

      // Radial perspective lines radiating from horizon
      const numLines = 32;
      for (let i = 0; i <= numLines; i++) {
        const bottomX = (width / numLines) * i;
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      // Horizontal receding lines
      for (let y = 0; y < 12; y++) {
        const ratio = (y * 40 + gridOffset) / (12 * 40);
        const actualY = vpY + (height - vpY) * Math.pow(ratio, 2.2);

        if (actualY > vpY && actualY <= height) {
          const alpha = Math.min(0.2, ratio * 0.25);
          ctx.strokeStyle = isLight ? `rgba(37, 99, 235, ${alpha})` : `rgba(0, 242, 254, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(0, actualY);
          ctx.lineTo(width, actualY);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 5. Constellation Particles & Proximity Lines
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            const force = (160 - dist) / 160;
            p.x -= (dx / dist) * force * 1.1;
            p.y -= (dy / dist) * force * 1.1;
          }
        }

        p.pulse += 0.03;
        const currentRadius = p.radius + Math.sin(p.pulse) * 0.5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.6, currentRadius), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const distSq = (p.x - p2.x) * (p.x - p2.x) + (p.y - p2.y) * (p.y - p2.y);
          const maxDist = 120;

          if (distSq < maxDist * maxDist) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / maxDist) * 0.2;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = isLight ? `rgba(37, 99, 235, ${alpha.toFixed(3)})` : `rgba(0, 242, 254, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', handleResize);
    };
  }, [themeMode]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        display: 'block'
      }}
    />
  );
}
