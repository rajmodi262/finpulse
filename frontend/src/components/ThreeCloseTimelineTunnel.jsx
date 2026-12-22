import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Rocket, CheckCircle2, Clock, XCircle, Zap, ShieldCheck } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeCloseTimelineTunnel() {
  const containerRef = useRef(null);
  const [currentMilestone, setCurrentMilestone] = useState(0);
  const [isFlying, setIsFlying] = useState(true);
  const isFlyingRef = useRef(true);
  isFlyingRef.current = isFlying;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 2000);
    camera.position.set(0, 0, 390);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);

    // ── Period-End Close Milestones ──
    const milestones = [
      { name: 'Pre-Close Validation', tcode: 'FBL3N', status: 'completed', owner: 'R. Modi', progress: 100 },
      { name: 'Depreciation Run', tcode: 'AFAB', status: 'completed', owner: 'Asset Team', progress: 100 },
      { name: 'GR/IR Reconciliation', tcode: 'MRBR', status: 'completed', owner: 'AP Analyst', progress: 100 },
      { name: 'Foreign Currency Revaluation', tcode: 'FAGL_FCV', status: 'completed', owner: 'Treasury', progress: 100 },
      { name: 'AP Subledger Close', tcode: 'F.44', status: 'completed', owner: 'AP Team', progress: 100 },
      { name: 'Intercompany Netting', tcode: 'F-42', status: 'in_progress', owner: 'IC Controller', progress: 72 },
      { name: 'Accrual Posting & Reversal', tcode: 'FBS1', status: 'in_progress', owner: 'Accruals Team', progress: 45 },
      { name: 'Manual Journal Review', tcode: 'FB50', status: 'blocked', owner: 'SOX Auditor', progress: 10 },
      { name: 'Financial Statement Gen', tcode: 'F.01', status: 'not_started', owner: 'Controller', progress: 0 },
      { name: 'Period Lock & Archive', tcode: 'MMPV', status: 'not_started', owner: 'Basis Admin', progress: 0 }
    ];

    const tunnelLength = 800;
    const tunnelRadius = 40;
    const startZ = tunnelLength / 2;
    const gateSpacing = tunnelLength / (milestones.length + 1);

    // ── Tunnel Walls (Wireframe Cylinder) ──
    const tunnelGeo = new THREE.CylinderGeometry(tunnelRadius, tunnelRadius, tunnelLength, 32, 60, true);
    tunnelGeo.rotateX(Math.PI / 2);
    const tunnelMat = new THREE.MeshBasicMaterial({
      color: 0x0a1428,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    });
    tunnelGroup.add(new THREE.Mesh(tunnelGeo, tunnelMat));

    // Inner glow tunnel
    const innerTunnelGeo = new THREE.CylinderGeometry(tunnelRadius * 0.99, tunnelRadius * 0.99, tunnelLength, 32, 1, true);
    innerTunnelGeo.rotateX(Math.PI / 2);
    const innerTunnelMat = new THREE.MeshBasicMaterial({
      color: 0x050814,
      transparent: true,
      opacity: 0.7,
      side: THREE.BackSide
    });
    tunnelGroup.add(new THREE.Mesh(innerTunnelGeo, innerTunnelMat));

    // ── Milestone Gate Archways ──
    const gateMeshes = [];

    milestones.forEach((ms, i) => {
      const z = startZ - (i + 1) * gateSpacing;

      // Gate ring color based on status
      let gateColor, emissiveColor, gateOpacity;
      if (ms.status === 'completed') {
        gateColor = 0x34d399;
        emissiveColor = 0x10b981;
        gateOpacity = 0.85;
      } else if (ms.status === 'in_progress') {
        gateColor = 0xfbbf24;
        emissiveColor = 0xf59e0b;
        gateOpacity = 0.75;
      } else if (ms.status === 'blocked') {
        gateColor = 0xf43f5e;
        emissiveColor = 0xef4444;
        gateOpacity = 0.8;
      } else {
        gateColor = 0x334155;
        emissiveColor = 0x1e293b;
        gateOpacity = 0.35;
      }

      // Main gate torus
      const gateGeo = new THREE.TorusGeometry(tunnelRadius * 0.85, 1.8, 12, 48);
      const gateMat = new THREE.MeshBasicMaterial({
        color: gateColor,
        transparent: true,
        opacity: gateOpacity,
        blending: ms.status === 'not_started' ? THREE.NormalBlending : THREE.AdditiveBlending
      });
      const gate = new THREE.Mesh(gateGeo, gateMat);
      gate.position.set(0, 0, z);
      gate.userData = { ...ms, index: i };
      tunnelGroup.add(gate);
      gateMeshes.push(gate);

      // Outer halo ring
      const haloGeo = new THREE.TorusGeometry(tunnelRadius * 0.85, 4, 8, 48);
      const haloMat = new THREE.MeshBasicMaterial({
        color: gateColor,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(0, 0, z);
      tunnelGroup.add(halo);

      // Gate label sprite
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, 512, 128);

      // Status icon
      const statusChar = ms.status === 'completed' ? '✓' : ms.status === 'in_progress' ? '◐' : ms.status === 'blocked' ? '✕' : '○';
      ctx.font = 'bold 28px monospace';
      ctx.fillStyle = `#${new THREE.Color(gateColor).getHexString()}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${statusChar} ${ms.name}`, 256, 40);

      ctx.font = '20px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`T-Code: ${ms.tcode} • ${ms.progress}%`, 256, 80);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.85 });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(0, tunnelRadius * 0.55, z + 4);
      sprite.scale.set(50, 12, 1);
      tunnelGroup.add(sprite);

      // In-progress particle effects
      if (ms.status === 'in_progress') {
        const pCount = 80;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(pCount * 3);
        const pCol = new Float32Array(pCount * 3);

        for (let j = 0; j < pCount; j++) {
          const angle = Math.random() * Math.PI * 2;
          const r = tunnelRadius * 0.7 + Math.random() * tunnelRadius * 0.3;
          pPos[j * 3] = Math.cos(angle) * r;
          pPos[j * 3 + 1] = Math.sin(angle) * r;
          pPos[j * 3 + 2] = z + (Math.random() - 0.5) * 10;
          pCol[j * 3] = 0.98; pCol[j * 3 + 1] = 0.75; pCol[j * 3 + 2] = 0.15;
        }

        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
        const pMat = new THREE.PointsMaterial({
          size: 2,
          vertexColors: true,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending
        });
        tunnelGroup.add(new THREE.Points(pGeo, pMat));
      }

      // Blocked forcefield
      if (ms.status === 'blocked') {
        const fieldGeo = new THREE.CircleGeometry(tunnelRadius * 0.8, 32);
        const fieldMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.06,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending
        });
        const field = new THREE.Mesh(fieldGeo, fieldMat);
        field.position.set(0, 0, z);
        tunnelGroup.add(field);
      }
    });

    // ── Speed Lines / Starfield ──
    const starCount = 500;
    const starsGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = tunnelRadius * 0.3 + Math.random() * tunnelRadius * 0.7;
      starPos[i * 3] = Math.cos(angle) * r;
      starPos[i * 3 + 1] = Math.sin(angle) * r;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * tunnelLength;
      starCol[i * 3] = 0.3 + Math.random() * 0.7;
      starCol[i * 3 + 1] = 0.6 + Math.random() * 0.4;
      starCol[i * 3 + 2] = 1.0;
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    const starsPoints = new THREE.Points(starsGeo, starMat);
    tunnelGroup.add(starsPoints);

    // ── Mouse Controls ──
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    const onMouseDown = (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      camera.rotation.y += (e.clientX - prevMouse.x) * 0.003;
      camera.rotation.x = Math.max(-0.5, Math.min(0.5, camera.rotation.x + (e.clientY - prevMouse.y) * 0.003));
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // ── Animation ──
    let animId;
    let clock = 0;
    let cameraZ = startZ + 40;
    const flySpeed = 0.35;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.015;

      // Flying camera
      if (isFlyingRef.current && !isDragging) {
        cameraZ -= flySpeed;
        if (cameraZ < -startZ - 40) cameraZ = startZ + 40;
        camera.position.z = cameraZ;
        camera.rotation.x *= 0.98; // Slowly reset any manual rotation
        camera.rotation.y *= 0.98;
      }

      // Determine current milestone based on camera position
      const msIdx = milestones.findIndex((_, i) => {
        const gateZ = startZ - (i + 1) * gateSpacing;
        return cameraZ > gateZ - gateSpacing / 2 && cameraZ < gateZ + gateSpacing / 2;
      });
      if (msIdx >= 0 && msIdx !== currentMilestone) {
        setCurrentMilestone(msIdx);
      }

      // Pulse gates
      gateMeshes.forEach((gate, i) => {
        const ms = milestones[i];
        if (ms.status === 'in_progress') {
          gate.material.opacity = 0.5 + Math.sin(clock * 3 + i) * 0.25;
        }
        if (ms.status === 'blocked') {
          gate.material.opacity = 0.6 + Math.sin(clock * 4) * 0.2;
        }
      });

      // Speed lines movement
      const positions = starsPoints.geometry.attributes.position.array;
      for (let i = 0; i < starCount; i++) {
        positions[i * 3 + 2] += flySpeed * 2;
        if (positions[i * 3 + 2] > startZ + 50) {
          positions[i * 3 + 2] = -startZ - 50;
        }
      }
      starsPoints.geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  const milestones = [
    { name: 'Pre-Close Validation', tcode: 'FBL3N', status: 'completed', progress: 100 },
    { name: 'Depreciation Run', tcode: 'AFAB', status: 'completed', progress: 100 },
    { name: 'GR/IR Reconciliation', tcode: 'MRBR', status: 'completed', progress: 100 },
    { name: 'FX Revaluation', tcode: 'FAGL_FCV', status: 'completed', progress: 100 },
    { name: 'AP Subledger Close', tcode: 'F.44', status: 'completed', progress: 100 },
    { name: 'Intercompany Netting', tcode: 'F-42', status: 'in_progress', progress: 72 },
    { name: 'Accrual Posting', tcode: 'FBS1', status: 'in_progress', progress: 45 },
    { name: 'MJE Review', tcode: 'FB50', status: 'blocked', progress: 10 },
    { name: 'FS Generation', tcode: 'F.01', status: 'not_started', progress: 0 },
    { name: 'Period Lock', tcode: 'MMPV', status: 'not_started', progress: 0 }
  ];

  const completed = milestones.filter(m => m.status === 'completed').length;
  const totalProgress = Math.round(milestones.reduce((s, m) => s + m.progress, 0) / milestones.length);
  const currentMs = milestones[currentMilestone] || milestones[0];

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '580px',
      borderRadius: '20px',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 50%, rgba(5, 8, 20, 0.98) 0%, rgba(2, 3, 10, 1) 100%)',
      border: '1px solid rgba(52, 211, 153, 0.2)',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), inset 0 0 80px rgba(52, 211, 153, 0.03)'
    }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%', cursor: isFlying ? 'default' : 'grab' }} />

      {/* HUD Header */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '24px',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge-neon badge-neon-emerald" style={{ pointerEvents: 'auto' }}>
            <Rocket size={12} /> THREE.JS WARP TUNNEL
          </span>
          <span className="badge-neon badge-neon-cyan">
            <Zap size={12} /> PERIOD-END CLOSE
          </span>
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}>
          Close Cycle Warp Corridor & Milestone Archways
        </h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '500px' }}>
          Fly through the period-end close pipeline. Each gate = one SAP milestone. <strong style={{ color: '#34d399' }}>Green = done</strong>, <strong style={{ color: '#fbbf24' }}>Amber = in progress</strong>, <strong style={{ color: '#f43f5e' }}>Red = blocked</strong>.
        </p>
      </div>

      {/* Flight Controls */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'rgba(5, 10, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        padding: '8px 16px'
      }}>
        <button
          onClick={() => {
            sound.playClick();
            setIsFlying(!isFlying);
          }}
          style={{
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: '700',
            cursor: 'pointer',
            background: isFlying ? 'rgba(52, 211, 153, 0.2)' : 'rgba(255, 255, 255, 0.05)',
            border: isFlying ? '1px solid #34d399' : '1px solid rgba(255, 255, 255, 0.1)',
            color: isFlying ? '#34d399' : '#94a3b8',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Rocket size={13} />
          <span>{isFlying ? 'Auto-Flight On' : 'Manual Mode'}</span>
        </button>
      </div>

      {/* Current Milestone HUD */}
      <div style={{
        position: 'absolute',
        bottom: '70px',
        left: '24px',
        background: 'rgba(5, 10, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${currentMs.status === 'completed' ? 'rgba(52, 211, 153, 0.4)' : currentMs.status === 'in_progress' ? 'rgba(251, 191, 36, 0.4)' : currentMs.status === 'blocked' ? 'rgba(244, 63, 94, 0.4)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: '14px',
        padding: '14px 20px',
        fontFamily: 'var(--font-mono)',
        minWidth: '280px'
      }}>
        <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '6px' }}>CURRENT GATE</div>
        <div style={{ fontSize: '16px', fontWeight: '800', color: '#ffffff', marginBottom: '4px' }}>
          {currentMs.name}
        </div>
        <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
          T-Code: {currentMs.tcode}
        </div>
        <div style={{
          height: '4px',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '4px',
          overflow: 'hidden'
        }}>
          <div style={{
            height: '100%',
            width: `${currentMs.progress}%`,
            background: currentMs.status === 'completed' ? '#34d399' : currentMs.status === 'in_progress' ? '#fbbf24' : '#f43f5e',
            borderRadius: '4px',
            transition: 'width 0.3s ease'
          }} />
        </div>
        <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
          {currentMs.progress}% complete
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div style={{
        position: 'absolute',
        bottom: '18px',
        left: '24px',
        right: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(5, 10, 25, 0.88)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '10px 18px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#94a3b8' }}>TUNNEL PROGRESS:</span>
          <span style={{ color: '#34d399', fontWeight: '700' }}>{completed}/{milestones.length} gates cleared</span>
          <span style={{ color: '#64748b' }}>•</span>
          <span style={{ color: '#fbbf24', fontWeight: '700' }}>{totalProgress}% overall</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {milestones.map((ms, i) => (
            <span key={i} style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: ms.status === 'completed' ? '#34d399' : ms.status === 'in_progress' ? '#fbbf24' : ms.status === 'blocked' ? '#f43f5e' : '#334155',
              boxShadow: ms.status !== 'not_started' ? `0 0 6px ${ms.status === 'completed' ? '#34d399' : ms.status === 'in_progress' ? '#fbbf24' : '#f43f5e'}` : 'none'
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}
