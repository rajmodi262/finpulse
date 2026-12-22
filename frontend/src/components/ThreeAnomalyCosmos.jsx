import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Atom, ShieldAlert, Zap, Eye, Crosshair } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeAnomalyCosmos() {
  const containerRef = useRef(null);
  const [hoveredAnomaly, setHoveredAnomaly] = useState(null);
  const [isolationMode, setIsolationMode] = useState(false);
  const isolationRef = useRef(false);
  isolationRef.current = isolationMode;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    // Scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 2000);
    camera.position.set(0, 60, 280);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const cosmosGroup = new THREE.Group();
    scene.add(cosmosGroup);

    // ── Simulated Anomaly Data ──
    const generateAnomalyData = () => {
      const entries = [];
      const docTypes = ['SA', 'KR', 'KG', 'KZ', 'AB'];
      const riskFlags = ['Round Amount', 'Weekend Posting', 'Missing PO', 'Suspense GL', 'Out-of-Hours', 'Duplicate Ref'];
      const glAccounts = ['100100', '120200', '211000', '211200', '215000', '500100', '600200'];

      for (let i = 0; i < 420; i++) {
        const isAnomaly = Math.random() < 0.12;
        const amount = isAnomaly
          ? Math.pow(10, 3 + Math.random() * 3) * (Math.random() > 0.5 ? 1 : -1)
          : (Math.random() * 50000 + 500) * (Math.random() > 0.5 ? 1 : -1);

        const anomalyScore = isAnomaly
          ? -(0.3 + Math.random() * 0.7)
          : 0.1 + Math.random() * 0.5;

        entries.push({
          id: `100${String(i).padStart(6, '0')}`,
          belnr: `10000${String(1000 + i)}`,
          blart: docTypes[Math.floor(Math.random() * docTypes.length)],
          hkont: glAccounts[Math.floor(Math.random() * glAccounts.length)],
          amount: Math.round(amount * 100) / 100,
          absAmount: Math.abs(amount),
          anomalyScore,
          isAnomaly,
          riskFlags: isAnomaly ? [riskFlags[Math.floor(Math.random() * riskFlags.length)]] : [],
          hour: isAnomaly && Math.random() > 0.5 ? Math.floor(Math.random() * 5) + 22 : Math.floor(Math.random() * 10) + 8,
          isWeekend: isAnomaly && Math.random() > 0.6
        });
      }
      return entries;
    };

    const anomalyData = generateAnomalyData();

    // ── Central Danger Vortex Ring ──
    const vortexGeo = new THREE.TorusGeometry(35, 1.2, 16, 80);
    const vortexMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    vortexMesh.rotation.x = Math.PI / 2;
    cosmosGroup.add(vortexMesh);

    // Inner vortex glow
    const innerVortexGeo = new THREE.TorusGeometry(35, 4, 8, 60);
    const innerVortexMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending
    });
    const innerVortex = new THREE.Mesh(innerVortexGeo, innerVortexMat);
    innerVortex.rotation.x = Math.PI / 2;
    cosmosGroup.add(innerVortex);

    // ── Orbital Risk Plane ──
    const planeGeo = new THREE.RingGeometry(30, 140, 64);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.03,
      blending: THREE.AdditiveBlending
    });
    const orbitalPlane = new THREE.Mesh(planeGeo, planeMat);
    orbitalPlane.rotation.x = Math.PI / 2;
    cosmosGroup.add(orbitalPlane);

    // ── Particle Orbs ──
    const particleMeshes = [];
    const anomalyMeshes = [];

    anomalyData.forEach((entry, idx) => {
      const logAmt = Math.log10(1 + entry.absAmount);
      const normalizedLog = Math.min(logAmt / 6, 1);

      let x, y, z, radius;

      if (entry.isAnomaly) {
        // Anomalous entries orbit the danger vortex
        const angle = (idx / anomalyData.filter(e => e.isAnomaly).length) * Math.PI * 2 + Math.random() * 0.5;
        const orbitR = 25 + Math.random() * 20;
        x = Math.cos(angle) * orbitR + (Math.random() - 0.5) * 10;
        z = Math.sin(angle) * orbitR + (Math.random() - 0.5) * 10;
        y = (Math.random() - 0.5) * 20;
        radius = 2 + normalizedLog * 3;
      } else {
        // Normal entries scattered in outer space
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const dist = 60 + Math.random() * 100;
        x = dist * Math.sin(phi) * Math.cos(theta);
        y = dist * Math.cos(phi) * 0.6;
        z = dist * Math.sin(phi) * Math.sin(theta);
        radius = 0.8 + normalizedLog * 1.2;
      }

      // Color based on risk
      let color;
      if (entry.isAnomaly) {
        const riskT = Math.abs(entry.anomalyScore);
        if (riskT > 0.7) color = 0xf43f5e; // Crimson
        else if (riskT > 0.4) color = 0xfbbf24; // Amber
        else color = 0xfb923c; // Orange
      } else {
        const safeT = entry.anomalyScore;
        if (safeT > 0.4) color = 0x00f2fe; // Cyan
        else color = 0x38bdf8; // Light blue
      }

      const geo = new THREE.SphereGeometry(radius, entry.isAnomaly ? 20 : 10, entry.isAnomaly ? 20 : 10);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: entry.isAnomaly ? 0.95 : 0.45,
        blending: THREE.AdditiveBlending
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.userData = { ...entry, baseRadius: radius, baseOpacity: mat.opacity };
      cosmosGroup.add(mesh);
      particleMeshes.push(mesh);

      if (entry.isAnomaly) {
        anomalyMeshes.push(mesh);

        // Pulsating halo ring
        const haloGeo = new THREE.RingGeometry(radius * 1.5, radius * 2.2, 24);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(mesh.position);
        halo.lookAt(camera.position);
        halo.userData = { isHalo: true, parentMesh: mesh };
        cosmosGroup.add(halo);

        // Tether line to vortex center
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          mesh.position.clone(),
          new THREE.Vector3(0, 0, 0)
        ]);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.15,
          blending: THREE.AdditiveBlending
        });
        cosmosGroup.add(new THREE.Line(lineGeo, lineMat));
      }
    });

    // ── Ambient Background Stars ──
    const starCount = 600;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 600;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 600;
      const c = Math.random() > 0.6 ? [0.0, 0.95, 1.0] : [0.65, 0.35, 1.0];
      starColors[i * 3] = c[0];
      starColors[i * 3 + 1] = c[1];
      starColors[i * 3 + 2] = c[2];
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 1.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    const stars = new THREE.Points(starGeo, starMat);
    cosmosGroup.add(stars);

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
      cosmosGroup.rotation.y += dx * 0.006;
      cosmosGroup.rotation.x = Math.max(-0.8, Math.min(0.8, cosmosGroup.rotation.x + dy * 0.006));
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // ── Raycasting Hover ──
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();

    const onHover = (e) => {
      if (isDragging) return;
      const rect = container.getBoundingClientRect();
      mouseVec.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouseVec.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;
      raycaster.setFromCamera(mouseVec, camera);
      const intersects = raycaster.intersectObjects(particleMeshes);
      if (intersects.length > 0) {
        const data = intersects[0].object.userData;
        if (data.belnr) {
          setHoveredAnomaly(data);
        }
      } else {
        setHoveredAnomaly(null);
      }
    };

    container.addEventListener('mousemove', onHover);

    // ── Animation ──
    let animId;
    let clock = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.012;

      if (!isDragging) {
        cosmosGroup.rotation.y += 0.0015;
      }

      // Vortex pulse
      vortexMesh.rotation.z += 0.008;
      vortexMat.opacity = 0.4 + Math.sin(clock * 2) * 0.2;
      innerVortex.rotation.z -= 0.004;

      // Pulsate anomaly nodes
      anomalyMeshes.forEach((mesh, i) => {
        const pulseFactor = 1 + Math.sin(clock * 3 + i * 0.5) * 0.15;
        mesh.scale.setScalar(pulseFactor);
      });

      // Isolation mode: dim normal particles
      particleMeshes.forEach((mesh) => {
        if (!mesh.userData.isAnomaly && isolationRef.current) {
          mesh.material.opacity = 0.06;
        } else if (!mesh.userData.isAnomaly) {
          mesh.material.opacity = mesh.userData.baseOpacity;
        }
      });

      stars.rotation.y -= 0.0003;
      stars.rotation.x += 0.0001;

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
      container.removeEventListener('mousemove', onHover);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  const anomalyCount = 420;
  const flaggedCount = Math.round(420 * 0.12);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '580px',
      borderRadius: '20px',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 30%, rgba(15, 5, 30, 0.95) 0%, rgba(3, 3, 12, 0.99) 100%)',
      border: '1px solid rgba(244, 63, 94, 0.25)',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 0 80px rgba(244, 63, 94, 0.04)'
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
          <span className="badge-neon badge-neon-rose" style={{ pointerEvents: 'auto' }}>
            <Atom size={12} /> THREE.JS ANOMALY COSMOS
          </span>
          <span className="badge-neon badge-neon-cyan">
            <Zap size={12} /> ISOLATION FOREST 3D
          </span>
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}>
          ML Anomaly Particle Universe & Danger Vortex
        </h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '560px' }}>
          {anomalyCount} journal entries projected into 3D space. <strong style={{ color: '#f43f5e' }}>{flaggedCount} anomalous orbs</strong> orbit the crimson danger vortex. Hover any particle to inspect.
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
        background: 'rgba(5, 5, 15, 0.85)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        padding: '8px 16px'
      }}>
        <button
          onClick={() => {
            sound.playClick();
            setIsolationMode(!isolationMode);
          }}
          style={{
            padding: '6px 14px',
            borderRadius: '8px',
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            fontWeight: '700',
            cursor: 'pointer',
            background: isolationMode ? 'rgba(244, 63, 94, 0.25)' : 'rgba(255, 255, 255, 0.05)',
            border: isolationMode ? '1px solid #f43f5e' : '1px solid rgba(255, 255, 255, 0.1)',
            color: isolationMode ? '#f43f5e' : '#94a3b8',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Crosshair size={13} />
          <span>{isolationMode ? 'Isolate Anomalies' : 'Show All Particles'}</span>
        </button>
      </div>

      {/* Hover Tooltip */}
      {hoveredAnomaly && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          right: '24px',
          background: 'rgba(8, 8, 20, 0.92)',
          backdropFilter: 'blur(20px)',
          border: hoveredAnomaly.isAnomaly ? '1px solid rgba(244, 63, 94, 0.6)' : '1px solid rgba(0, 242, 254, 0.4)',
          borderRadius: '14px',
          padding: '16px',
          maxWidth: '300px',
          fontFamily: 'var(--font-mono)',
          boxShadow: hoveredAnomaly.isAnomaly ? '0 0 30px rgba(244, 63, 94, 0.2)' : '0 0 30px rgba(0, 242, 254, 0.15)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span className={`badge-neon ${hoveredAnomaly.isAnomaly ? 'badge-neon-rose' : 'badge-neon-cyan'}`} style={{ fontSize: '10px' }}>
              {hoveredAnomaly.isAnomaly ? '⚠ ANOMALY FLAGGED' : '✓ NORMAL ENTRY'}
            </span>
          </div>
          <div style={{ fontSize: '14px', fontWeight: '800', color: '#ffffff', marginBottom: '4px' }}>
            Doc {hoveredAnomaly.belnr}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '10px' }}>
            Type: {hoveredAnomaly.blart} • GL: {hoveredAnomaly.hkont}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Amount:</span>
              <span style={{ color: hoveredAnomaly.amount >= 0 ? '#38bdf8' : '#fb7185', fontWeight: '800' }}>
                ${Math.abs(hoveredAnomaly.amount).toLocaleString()}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>IF Score:</span>
              <span style={{ color: hoveredAnomaly.anomalyScore < 0 ? '#f43f5e' : '#34d399', fontWeight: '800' }}>
                {hoveredAnomaly.anomalyScore.toFixed(3)}
              </span>
            </div>
            {hoveredAnomaly.riskFlags.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Flag:</span>
                <span style={{ color: '#fbbf24', fontWeight: '700' }}>{hoveredAnomaly.riskFlags[0]}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Legend */}
      <div style={{
        position: 'absolute',
        bottom: '18px',
        left: '24px',
        right: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(5, 5, 15, 0.88)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '10px 18px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#94a3b8' }}>COSMOS LEGEND:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f43f5e', boxShadow: '0 0 8px #f43f5e' }} />
            <span style={{ color: '#fb7185' }}>Critical Anomaly (IF &lt; -0.7)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 8px #fbbf24' }} />
            <span style={{ color: '#fbbf24' }}>Warning (IF -0.4 to -0.7)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#00f2fe', boxShadow: '0 0 8px #00f2fe' }} />
            <span style={{ color: '#00f2fe' }}>Normal Entry</span>
          </div>
        </div>
        <div style={{ color: '#f43f5e', fontWeight: '700' }}>
          Drag to orbit • Hover to inspect • {flaggedCount} flagged in vortex
        </div>
      </div>
    </div>
  );
}
