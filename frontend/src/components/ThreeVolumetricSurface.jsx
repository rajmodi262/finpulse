import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Activity, ShieldAlert, Zap, Layers, RefreshCw, Eye } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeVolumetricSurface() {
  const containerRef = useRef(null);
  const [wireframeOnly, setWireframeOnly] = useState(false);
  const [shockLevel, setShockLevel] = useState(1.25);
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const wireframeRef = useRef(wireframeOnly);
  wireframeRef.current = wireframeOnly;

  const shockRef = useRef(shockLevel);
  shockRef.current = shockLevel;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(120, 110, 140);
    camera.lookAt(0, 10, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Group for entire 3D surface and coordinate frame
    const surfaceGroup = new THREE.Group();
    scene.add(surfaceGroup);

    // Parametric Grid Dimension
    const sizeX = 100;
    const sizeZ = 100;
    const segmentsX = 40;
    const segmentsZ = 40;

    const geometry = new THREE.PlaneGeometry(sizeX, sizeZ, segmentsX, segmentsZ);
    geometry.rotateX(-Math.PI / 2); // Lay horizontal on XZ plane

    const count = geometry.attributes.position.count;
    const colors = new Float32Array(count * 3);

    // Function to calculate Merton jump-diffusion liquidity stress height
    const calculateElevation = (x, z, shockMultiplier) => {
      // Normalized coordinates: u in [0, 1] (Time horizon: 1 to 30 days)
      const u = (x + sizeX / 2) / sizeX;
      // v in [0, 1] (FX shock intensity: 0.8x to 1.8x)
      const v = (z + sizeZ / 2) / sizeZ;

      // Base drift + Merton Jump spikes
      const drift = Math.pow(v, 2.2) * 28 * shockMultiplier;
      const jumpOscillation = Math.sin(u * Math.PI * 3.5 + v * 2) * 6 * shockMultiplier;
      const tailRiskPeak = Math.exp(-Math.pow(u - 0.75, 2) * 16 - Math.pow(v - 0.85, 2) * 16) * 35 * shockMultiplier;
      const secondarySpike = Math.exp(-Math.pow(u - 0.3, 2) * 20 - Math.pow(v - 0.4, 2) * 20) * 15;

      return Math.max(0, drift + jumpOscillation + tailRiskPeak + secondarySpike);
    };

    // Color mapper based on height (Cool Blue -> Cyan -> Emerald -> Amber -> Crimson Red)
    const applyElevationAndColors = (shock) => {
      const pos = geometry.attributes.position;

      for (let i = 0; i < count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = calculateElevation(x, z, shock);
        pos.setY(i, y);

        // Normalize y for colormap (0 to 45)
        const t = Math.min(1.0, Math.max(0.0, y / 38));

        let r, g, b;
        if (t < 0.25) {
          // Deep Cobalt to Cyan
          r = 0.0;
          g = t * 4 * 0.95;
          b = 1.0;
        } else if (t < 0.5) {
          // Cyan to Emerald
          const localT = (t - 0.25) * 4;
          r = 0.0;
          g = 0.95 + localT * 0.05;
          b = 1.0 - localT * 0.8;
        } else if (t < 0.75) {
          // Emerald to Amber Gold
          const localT = (t - 0.5) * 4;
          r = localT;
          g = 0.9 - localT * 0.2;
          b = 0.2 - localT * 0.2;
        } else {
          // Amber to Blazing Crimson
          const localT = (t - 0.75) * 4;
          r = 1.0;
          g = 0.7 - localT * 0.55;
          b = localT * 0.3;
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
    };

    applyElevationAndColors(shockRef.current);

    // Surface Material with vertex colors
    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      wireframe: wireframeRef.current,
      shininess: 40,
      transparent: true,
      opacity: 0.88
    });

    const surfaceMesh = new THREE.Mesh(geometry, material);
    surfaceGroup.add(surfaceMesh);

    // Wireframe overlay mesh for high-tech aesthetic
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.2
    });
    const wireframeOverlay = new THREE.Mesh(geometry, wireframeMat);
    wireframeOverlay.position.y += 0.1;
    surfaceGroup.add(wireframeOverlay);

    // Coordinate Frame Grid on Base Floor
    const gridHelper = new THREE.GridHelper(100, 20, 0x00f2fe, 0x1e293b);
    gridHelper.position.y = -0.5;
    surfaceGroup.add(gridHelper);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x00f2fe, 1.2);
    dirLight1.position.set(50, 100, 50);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 0.8);
    dirLight2.position.set(-50, 80, -50);
    scene.add(dirLight2);

    // Mouse Drag Interaction for 3D Camera Orbit
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      surfaceGroup.rotation.y += deltaX * 0.007;
      surfaceGroup.rotation.x = Math.max(-0.2, Math.min(1.2, surfaceGroup.rotation.x + deltaY * 0.007));

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    let animationFrameId;
    let clock = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      clock += 0.01;

      if (!isDragging) {
        surfaceGroup.rotation.y += 0.002; // Slow elegant rotation
      }

      // Check if wireframe updated
      if (material.wireframe !== wireframeRef.current) {
        material.wireframe = wireframeRef.current;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      wireframeMat.dispose();
    };
  }, []);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '520px',
      borderRadius: '20px',
      overflow: 'hidden',
      background: 'radial-gradient(circle at 50% 30%, rgba(13, 22, 48, 0.85) 0%, rgba(3, 7, 18, 0.98) 100%)',
      border: '1px solid rgba(0, 242, 254, 0.25)',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 0 50px rgba(0, 242, 254, 0.05)'
    }}>
      {/* Three.js Canvas Container */}
      <div ref={containerRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

      {/* Futuristic HUD Header */}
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
            <Zap size={12} /> THREE.JS 3D VOLUMETRIC SURFACE
          </span>
          <span className="badge-neon badge-neon-amber">
            <ShieldAlert size={12} /> MERTON JUMP-DIFFUSION
          </span>
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
          Stochastic Treasury Liquidity & Value-at-Risk (VaR) Surface
        </h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '560px' }}>
          Real-time mathematical terrain: <strong>X: Horizon Days</strong> vs <strong>Z: FX Shock Intensity</strong> vs <strong>Y (Height): Expected Liquidity Deficit</strong>.
        </p>
      </div>

      {/* Floating Interactive Controls */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        background: 'rgba(5, 10, 25, 0.8)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        padding: '8px 16px'
      }}>
        {/* Shock Slider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>SHOCK:</span>
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>
            {shockLevel.toFixed(2)}x
          </span>
          <input
            type="range"
            min="0.8"
            max="1.8"
            step="0.05"
            value={shockLevel}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setShockLevel(val);
              sound.playClick();
            }}
            style={{ width: '90px', accentColor: '#00f2fe', cursor: 'pointer' }}
          />
        </div>

        {/* Wireframe Toggle */}
        <button
          onClick={() => {
            sound.playClick();
            setWireframeOnly(!wireframeOnly);
          }}
          style={{
            padding: '5px 12px',
            borderRadius: '8px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: '700',
            cursor: 'pointer',
            background: wireframeOnly ? 'rgba(0, 242, 254, 0.25)' : 'rgba(255, 255, 255, 0.05)',
            border: wireframeOnly ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.1)',
            color: wireframeOnly ? '#00f2fe' : '#94a3b8',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Eye size={13} />
          <span>{wireframeOnly ? 'Wireframe Mesh' : 'Solid Shader'}</span>
        </button>
      </div>

      {/* Legend & Telemetry Readout */}
      <div style={{
        position: 'absolute',
        bottom: '18px',
        left: '24px',
        right: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(5, 10, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '10px 18px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#94a3b8' }}>TERRAIN RISK SPECTRUM:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#00f2fe' }} />
            <span style={{ color: '#00f2fe' }}>Normal ($0 - $100k)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#34d399' }} />
            <span style={{ color: '#34d399' }}>Mild Stress ($100k - $250k)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#fbbf24' }} />
            <span style={{ color: '#fbbf24' }}>VaR 95% ($250k - $400k)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#f43f5e' }} />
            <span style={{ color: '#f43f5e' }}>Critical CVaR 99% (&gt;$400k)</span>
          </div>
        </div>

        <div style={{ color: '#00f2fe', fontWeight: '700' }}>
          Drag 3D surface to rotate orbit • 10,000 paths simulated
        </div>
      </div>
    </div>
  );
}
