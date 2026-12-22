import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BarChart3, Sigma, Zap, Eye, ShieldAlert } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeBenfordCrystalTower() {
  const containerRef = useRef(null);
  const [showExpected, setShowExpected] = useState(true);
  const showExpectedRef = useRef(true);
  showExpectedRef.current = showExpected;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(80, 80, 140);
    camera.lookAt(0, 25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const towerGroup = new THREE.Group();
    scene.add(towerGroup);

    // ── Benford's Law Data ──
    const benfordExpected = [
      0.301, 0.176, 0.125, 0.097, 0.079, 0.067, 0.058, 0.051, 0.046
    ];

    // Simulated observed with slight deviations (some suspicious)
    const benfordObserved = [
      0.288, 0.172, 0.131, 0.098, 0.081, 0.069, 0.055, 0.054, 0.052
    ];

    const chiSquareContributions = benfordObserved.map((obs, i) => {
      return Math.pow(obs - benfordExpected[i], 2) / benfordExpected[i];
    });

    const totalChiSquare = chiSquareContributions.reduce((a, b) => a + b, 0);
    const maxObserved = Math.max(...benfordObserved);
    const heightScale = 85;
    const columnSpacing = 16;
    const startX = -((9 - 1) * columnSpacing) / 2;

    // ── Reflective Floor ──
    const floorGeo = new THREE.PlaneGeometry(180, 120, 1, 1);
    const floorMat = new THREE.MeshPhongMaterial({
      color: 0x0a1428,
      transparent: true,
      opacity: 0.85,
      shininess: 120,
      specular: 0x00f2fe
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.5;
    towerGroup.add(floor);

    // Floor grid
    const gridHelper = new THREE.GridHelper(180, 30, 0x00f2fe, 0x0d1936);
    gridHelper.position.y = 0;
    towerGroup.add(gridHelper);

    // ── Crystal Columns ──
    const observedColumns = [];
    const expectedColumns = [];
    const deviationParticles = [];

    for (let d = 0; d < 9; d++) {
      const x = startX + d * columnSpacing;
      const obsHeight = (benfordObserved[d] / maxObserved) * heightScale;
      const expHeight = (benfordExpected[d] / maxObserved) * heightScale;
      const deviation = Math.abs(benfordObserved[d] - benfordExpected[d]);
      const deviationNorm = deviation / 0.02; // Normalize

      // ── Observed Crystal Column ──
      const isDeviant = deviationNorm > 0.5;

      // Gradient color: Cyan (low deviation) → Amber → Crimson (high)
      let colColor;
      if (deviationNorm < 0.3) colColor = new THREE.Color(0x00f2fe);
      else if (deviationNorm < 0.6) colColor = new THREE.Color(0x38bdf8);
      else if (deviationNorm < 0.8) colColor = new THREE.Color(0xfbbf24);
      else colColor = new THREE.Color(0xf43f5e);

      // Outer glass column
      const colGeo = new THREE.CylinderGeometry(4.5, 4.5, obsHeight, 24, 1, false);
      const colMat = new THREE.MeshPhongMaterial({
        color: colColor,
        transparent: true,
        opacity: 0.7,
        shininess: 100,
        specular: 0xffffff,
        emissive: colColor.clone().multiplyScalar(0.15)
      });
      const colMesh = new THREE.Mesh(colGeo, colMat);
      colMesh.position.set(x, obsHeight / 2, 0);
      towerGroup.add(colMesh);
      observedColumns.push({ mesh: colMesh, isDeviant, digit: d + 1 });

      // Inner glowing core
      const coreGeo = new THREE.CylinderGeometry(2.5, 2.5, obsHeight * 0.98, 16, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: colColor,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.set(x, obsHeight / 2, 0);
      towerGroup.add(core);

      // Top glow cap
      const capGeo = new THREE.SphereGeometry(5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const capMat = new THREE.MeshBasicMaterial({
        color: colColor,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(x, obsHeight, 0);
      towerGroup.add(cap);

      // ── Expected Wireframe Column ──
      const expGeo = new THREE.CylinderGeometry(5.5, 5.5, expHeight, 16, 1, false);
      const expMat = new THREE.MeshBasicMaterial({
        color: 0x64748b,
        wireframe: true,
        transparent: true,
        opacity: 0.35
      });
      const expMesh = new THREE.Mesh(expGeo, expMat);
      expMesh.position.set(x, expHeight / 2, 0);
      towerGroup.add(expMesh);
      expectedColumns.push(expMesh);

      // ── Deviation Particle Fountain (for deviant columns) ──
      if (isDeviant) {
        const particleCount = Math.round(deviationNorm * 40);
        const pGeo = new THREE.BufferGeometry();
        const pPositions = new Float32Array(particleCount * 3);
        const pColors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * 6;
          pPositions[i * 3] = x + Math.cos(angle) * r;
          pPositions[i * 3 + 1] = obsHeight + Math.random() * 20;
          pPositions[i * 3 + 2] = Math.sin(angle) * r;

          pColors[i * 3] = colColor.r;
          pColors[i * 3 + 1] = colColor.g;
          pColors[i * 3 + 2] = colColor.b;
        }

        pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

        const pMat = new THREE.PointsMaterial({
          size: 1.5,
          vertexColors: true,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending
        });
        const pMesh = new THREE.Points(pGeo, pMat);
        towerGroup.add(pMesh);
        deviationParticles.push({ mesh: pMesh, baseY: obsHeight, columnX: x });
      }

      // ── Digit Label (Sprite) ──
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, 64, 64);
      ctx.font = 'bold 38px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(d + 1), 32, 32);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.85
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(x, -6, 0);
      sprite.scale.set(8, 8, 1);
      towerGroup.add(sprite);
    }

    // ── Floating Math Symbol Particles ──
    const symbols = ['Σ', 'χ²', 'P(d)', 'log', '∫', 'λ', 'π', 'Δ'];
    symbols.forEach((sym, i) => {
      const canvas = document.createElement('canvas');
      canvas.width = 96;
      canvas.height = 96;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, 96, 96);
      ctx.font = '32px serif';
      ctx.fillStyle = 'rgba(168, 85, 247, 0.6)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, 48, 48);

      const texture = new THREE.CanvasTexture(canvas);
      const mat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending
      });
      const sprite = new THREE.Sprite(mat);
      const angle = (i / symbols.length) * Math.PI * 2;
      const radius = 75 + Math.random() * 25;
      sprite.position.set(
        Math.cos(angle) * radius,
        20 + Math.random() * 40,
        Math.sin(angle) * radius
      );
      sprite.scale.set(12, 12, 1);
      sprite.userData = { angle, radius, baseY: sprite.position.y, speed: 0.2 + Math.random() * 0.3 };
      towerGroup.add(sprite);
    });

    // ── Lighting ──
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0x00f2fe, 1.5);
    dirLight1.position.set(40, 80, 60);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 0.8);
    dirLight2.position.set(-40, 60, -40);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xf43f5e, 0.5, 200);
    pointLight.position.set(0, 50, 0);
    scene.add(pointLight);

    // ── Mouse Controls ──
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      towerGroup.rotation.y += dx * 0.007;
      towerGroup.rotation.x = Math.max(-0.3, Math.min(0.8, towerGroup.rotation.x + dy * 0.007));
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // ── Animation ──
    let animId;
    let clock = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.015;

      if (!isDragging) {
        towerGroup.rotation.y += 0.002;
      }

      // Pulse deviant columns
      observedColumns.forEach(({ mesh, isDeviant }) => {
        if (isDeviant) {
          mesh.material.opacity = 0.6 + Math.sin(clock * 3) * 0.15;
          mesh.material.emissiveIntensity = 0.1 + Math.sin(clock * 2.5) * 0.08;
        }
      });

      // Toggle expected columns visibility
      expectedColumns.forEach(mesh => {
        mesh.visible = showExpectedRef.current;
      });

      // Animate fountain particles
      deviationParticles.forEach(({ mesh, baseY }) => {
        const positions = mesh.geometry.attributes.position.array;
        for (let i = 0; i < positions.length / 3; i++) {
          positions[i * 3 + 1] += 0.1 + Math.random() * 0.1;
          if (positions[i * 3 + 1] > baseY + 30) {
            positions[i * 3 + 1] = baseY + Math.random() * 5;
          }
        }
        mesh.geometry.attributes.position.needsUpdate = true;
      });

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

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '580px',
      borderRadius: '20px',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 40%, rgba(10, 20, 45, 0.95) 0%, rgba(3, 5, 15, 0.99) 100%)',
      border: '1px solid rgba(0, 242, 254, 0.2)',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(0, 242, 254, 0.04)'
    }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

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
          <span className="badge-neon badge-neon-cyan" style={{ pointerEvents: 'auto' }}>
            <BarChart3 size={12} /> THREE.JS CRYSTAL TOWERS
          </span>
          <span className="badge-neon badge-neon-violet">
            <Sigma size={12} /> BENFORD'S LAW
          </span>
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}>
          Benford First-Digit Crystal Column Analysis
        </h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '540px' }}>
          9 crystal columns represent observed first-digit frequency from Manual Journal Entries. Wireframe ghosts show Benford expected distribution. <strong style={{ color: '#fbbf24' }}>Deviating columns pulse and emit particle fountains.</strong>
        </p>
      </div>

      {/* Controls */}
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
            setShowExpected(!showExpected);
          }}
          style={{
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: '700',
            cursor: 'pointer',
            background: showExpected ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255, 255, 255, 0.05)',
            border: showExpected ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.1)',
            color: showExpected ? '#00f2fe' : '#94a3b8',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Eye size={13} />
          <span>{showExpected ? 'Expected On' : 'Expected Off'}</span>
        </button>
      </div>

      {/* Bottom Legend */}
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
          <span style={{ color: '#94a3b8' }}>COLUMN KEY:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#00f2fe' }} />
            <span style={{ color: '#00f2fe' }}>Conforming</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#fbbf24' }} />
            <span style={{ color: '#fbbf24' }}>Mild Deviation</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#f43f5e' }} />
            <span style={{ color: '#f43f5e' }}>Suspicious (χ² &gt; threshold)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#64748b', border: '1px solid #64748b' }} />
            <span style={{ color: '#94a3b8' }}>Expected (Wireframe)</span>
          </div>
        </div>
        <div style={{ color: '#a855f7', fontWeight: '700' }}>
          P(d) = log₁₀(1 + 1/d) • Drag to orbit
        </div>
      </div>
    </div>
  );
}
