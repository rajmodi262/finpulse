import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Dna, Link2, Zap, ShieldCheck, BarChart } from 'lucide-react';
import { sound } from '../services/soundEffects';

export default function ThreeReconHelixBridge() {
  const containerRef = useRef(null);
  const [hoveredMatch, setHoveredMatch] = useState(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 40, 200);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const helixGroup = new THREE.Group();
    scene.add(helixGroup);

    // ── Reconciliation Data ──
    const reconEntries = [];
    const glAccounts = ['210000', '211000', '215000', '220000'];
    const vendors = ['V-1001 Corning Materials', 'V-1002 Schott AG', 'V-1003 Nitto Denko', 'V-1004 PPG Industries', 'V-1005 3M Chemical', 'V-1006 Dow Corning'];
    const statuses = ['matched', 'matched', 'matched', 'matched', 'partial', 'partial', 'unmatched'];

    for (let i = 0; i < 36; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const glAmount = Math.round((1000 + Math.random() * 50000) * 100) / 100;
      let subAmount;
      if (status === 'matched') subAmount = glAmount;
      else if (status === 'partial') subAmount = Math.round(glAmount * (0.85 + Math.random() * 0.1) * 100) / 100;
      else subAmount = Math.round((Math.random() * 40000 + 500) * 100) / 100;

      reconEntries.push({
        idx: i,
        glDoc: `GL-${100000 + i}`,
        subDoc: status !== 'unmatched' ? `SL-${200000 + i}` : null,
        glAccount: glAccounts[Math.floor(Math.random() * glAccounts.length)],
        vendor: vendors[Math.floor(Math.random() * vendors.length)],
        glAmount,
        subAmount: status !== 'unmatched' ? subAmount : null,
        variance: status === 'matched' ? 0 : status === 'partial' ? Math.round((glAmount - subAmount) * 100) / 100 : glAmount,
        status,
        currency: 'USD'
      });
    }

    const numPoints = reconEntries.length;
    const helixRadius = 30;
    const helixLength = 240;
    const startZ = -helixLength / 2;

    // ── Create Helix Backbones (Tube curves) ──
    const createHelixCurve = (offset) => {
      const points = [];
      for (let i = 0; i <= numPoints * 4; i++) {
        const t = i / (numPoints * 4);
        const z = startZ + t * helixLength;
        const angle = t * Math.PI * 6 + offset;
        const x = Math.cos(angle) * helixRadius;
        const y = Math.sin(angle) * helixRadius;
        points.push(new THREE.Vector3(x, y, z));
      }
      return new THREE.CatmullRomCurve3(points);
    };

    // GL Helix Strand (Cyan)
    const glCurve = createHelixCurve(0);
    const glTubeGeo = new THREE.TubeGeometry(glCurve, 200, 1.2, 8, false);
    const glTubeMat = new THREE.MeshPhongMaterial({
      color: 0x00f2fe,
      transparent: true,
      opacity: 0.75,
      shininess: 60,
      emissive: new THREE.Color(0x00f2fe).multiplyScalar(0.1)
    });
    helixGroup.add(new THREE.Mesh(glTubeGeo, glTubeMat));

    // Subledger Helix Strand (Violet)
    const slCurve = createHelixCurve(Math.PI);
    const slTubeGeo = new THREE.TubeGeometry(slCurve, 200, 1.2, 8, false);
    const slTubeMat = new THREE.MeshPhongMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.75,
      shininess: 60,
      emissive: new THREE.Color(0xa855f7).multiplyScalar(0.1)
    });
    helixGroup.add(new THREE.Mesh(slTubeGeo, slTubeMat));

    // ── Nodes & Bridge Rungs ──
    const nodeMeshes = [];

    reconEntries.forEach((entry, i) => {
      const t = (i + 0.5) / numPoints;
      const z = startZ + t * helixLength;
      const angle = t * Math.PI * 6;

      // GL node position
      const glX = Math.cos(angle) * helixRadius;
      const glY = Math.sin(angle) * helixRadius;
      const glPos = new THREE.Vector3(glX, glY, z);

      // SL node position (opposite side of helix)
      const slX = Math.cos(angle + Math.PI) * helixRadius;
      const slY = Math.sin(angle + Math.PI) * helixRadius;
      const slPos = new THREE.Vector3(slX, slY, z);

      // GL Node
      const glNodeGeo = new THREE.SphereGeometry(2.5, 16, 16);
      const glNodeMat = new THREE.MeshBasicMaterial({
        color: 0x00f2fe,
        transparent: true,
        opacity: 0.9
      });
      const glNode = new THREE.Mesh(glNodeGeo, glNodeMat);
      glNode.position.copy(glPos);
      glNode.userData = { type: 'gl', ...entry };
      helixGroup.add(glNode);
      nodeMeshes.push(glNode);

      // SL Node
      const slColor = entry.status === 'matched' ? 0xa855f7 : entry.status === 'partial' ? 0xfbbf24 : 0xf43f5e;
      const slNodeGeo = new THREE.SphereGeometry(entry.status === 'unmatched' ? 1.5 : 2.5, 16, 16);
      const slNodeMat = new THREE.MeshBasicMaterial({
        color: slColor,
        transparent: true,
        opacity: entry.status === 'unmatched' ? 0.5 : 0.9
      });
      const slNode = new THREE.Mesh(slNodeGeo, slNodeMat);
      slNode.position.copy(slPos);
      slNode.userData = { type: 'sl', ...entry };
      helixGroup.add(slNode);
      nodeMeshes.push(slNode);

      // Bridge Rung
      const bridgeColor = entry.status === 'matched' ? 0x34d399 : entry.status === 'partial' ? 0xfbbf24 : 0xf43f5e;
      const bridgeOpacity = entry.status === 'matched' ? 0.6 : entry.status === 'partial' ? 0.7 : 0.3;

      const lineGeo = new THREE.BufferGeometry().setFromPoints([glPos, slPos]);
      const lineMat = new THREE.LineBasicMaterial({
        color: bridgeColor,
        transparent: true,
        opacity: bridgeOpacity,
        blending: entry.status === 'unmatched' ? THREE.NormalBlending : THREE.AdditiveBlending
      });
      helixGroup.add(new THREE.Line(lineGeo, lineMat));

      // Unmatched halo
      if (entry.status === 'unmatched') {
        const haloGeo = new THREE.RingGeometry(3, 5, 16);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.4,
          blending: THREE.AdditiveBlending
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.copy(glPos);
        halo.lookAt(camera.position);
        helixGroup.add(halo);
      }

      // Partial variance glow midpoint
      if (entry.status === 'partial') {
        const midPoint = glPos.clone().lerp(slPos, 0.5);
        const midGeo = new THREE.SphereGeometry(1.5, 8, 8);
        const midMat = new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending
        });
        const mid = new THREE.Mesh(midGeo, midMat);
        mid.position.copy(midPoint);
        helixGroup.add(mid);
      }
    });

    // ── Central Axis Line ──
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, startZ - 10),
      new THREE.Vector3(0, 0, startZ + helixLength + 10)
    ]);
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.4
    });
    helixGroup.add(new THREE.Line(axisGeo, axisMat));

    // ── Ambient Particles ──
    const pCount = 300;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(pCount * 3);
    const pColors = new Float32Array(pCount * 3);

    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 250;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 350;
      const c = Math.random() > 0.5 ? [0, 0.95, 1] : [0.66, 0.33, 0.97];
      pColors[i * 3] = c[0]; pColors[i * 3 + 1] = c[1]; pColors[i * 3 + 2] = c[2];
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 1.0,
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(pGeo, pMat);
    helixGroup.add(particles);

    // ── Lighting ──
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dirLight = new THREE.DirectionalLight(0x00f2fe, 1.0);
    dirLight.position.set(40, 60, 50);
    scene.add(dirLight);
    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 0.7);
    dirLight2.position.set(-30, 40, -40);
    scene.add(dirLight2);

    // ── Mouse Controls ──
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    const onMouseDown = (e) => { isDragging = true; prevMouse = { x: e.clientX, y: e.clientY }; };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      helixGroup.rotation.y += (e.clientX - prevMouse.x) * 0.006;
      helixGroup.rotation.x = Math.max(-0.5, Math.min(0.5, helixGroup.rotation.x + (e.clientY - prevMouse.y) * 0.006));
      prevMouse = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // ── Raycasting ──
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2();
    const onHover = (e) => {
      if (isDragging) return;
      const rect = container.getBoundingClientRect();
      mouseVec.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouseVec.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;
      raycaster.setFromCamera(mouseVec, camera);
      const intersects = raycaster.intersectObjects(nodeMeshes);
      if (intersects.length > 0) {
        const d = intersects[0].object.userData;
        if (d.glDoc) setHoveredMatch(d);
      } else {
        setHoveredMatch(null);
      }
    };
    container.addEventListener('mousemove', onHover);

    // ── Animation ──
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isDragging) helixGroup.rotation.y += 0.002;
      particles.rotation.y -= 0.0005;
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

  const matchedCount = 36 * 0.57 | 0;
  const partialCount = 36 * 0.28 | 0;
  const unmatchedCount = 36 - matchedCount - partialCount;

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '580px',
      borderRadius: '20px',
      overflow: 'hidden',
      background: 'radial-gradient(ellipse at 50% 40%, rgba(10, 15, 35, 0.95) 0%, rgba(3, 5, 12, 0.99) 100%)',
      border: '1px solid rgba(168, 85, 247, 0.25)',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7), inset 0 0 60px rgba(168, 85, 247, 0.04)'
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
          <span className="badge-neon badge-neon-violet" style={{ pointerEvents: 'auto' }}>
            <Dna size={12} /> THREE.JS DOUBLE HELIX
          </span>
          <span className="badge-neon badge-neon-emerald">
            <Link2 size={12} /> GL ↔ SUBLEDGER
          </span>
        </div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 12px rgba(0,0,0,0.9)' }}>
          Reconciliation DNA Helix Bridge
        </h3>
        <p style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '540px' }}>
          <strong style={{ color: '#00f2fe' }}>Cyan strand</strong> = General Ledger, <strong style={{ color: '#a855f7' }}>Violet strand</strong> = AP Subledger. Bridge rungs link matched pairs. Hover nodes to inspect.
        </p>
      </div>

      {/* Stats Ribbon */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '24px',
        display: 'flex',
        gap: '12px',
        background: 'rgba(5, 10, 25, 0.85)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '14px',
        padding: '10px 16px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>MATCHED</div>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#34d399', fontFamily: 'var(--font-mono)' }}>{matchedCount}</div>
        </div>
        <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>PARTIAL</div>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>{partialCount}</div>
        </div>
        <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>UNMATCHED</div>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#f43f5e', fontFamily: 'var(--font-mono)' }}>{unmatchedCount}</div>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredMatch && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          right: '24px',
          background: 'rgba(8, 10, 25, 0.92)',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${hoveredMatch.status === 'matched' ? 'rgba(52, 211, 153, 0.5)' : hoveredMatch.status === 'partial' ? 'rgba(251, 191, 36, 0.5)' : 'rgba(244, 63, 94, 0.5)'}`,
          borderRadius: '14px',
          padding: '16px',
          maxWidth: '300px',
          fontFamily: 'var(--font-mono)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span className={`badge-neon ${hoveredMatch.status === 'matched' ? 'badge-neon-emerald' : hoveredMatch.status === 'partial' ? 'badge-neon-amber' : 'badge-neon-rose'}`} style={{ fontSize: '10px' }}>
              {hoveredMatch.status.toUpperCase()}
            </span>
          </div>
          <div style={{ fontSize: '13px', fontWeight: '800', color: '#ffffff', marginBottom: '4px' }}>
            {hoveredMatch.glDoc} ↔ {hoveredMatch.subDoc || 'No Match'}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
            {hoveredMatch.vendor} • GL {hoveredMatch.glAccount}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '8px', fontSize: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>GL Amount:</span>
              <span style={{ color: '#00f2fe', fontWeight: '800' }}>${hoveredMatch.glAmount.toLocaleString()}</span>
            </div>
            {hoveredMatch.subAmount !== null && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>SL Amount:</span>
                <span style={{ color: '#a855f7', fontWeight: '800' }}>${hoveredMatch.subAmount.toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Variance:</span>
              <span style={{ color: hoveredMatch.variance === 0 ? '#34d399' : '#fbbf24', fontWeight: '800' }}>
                ${Math.abs(hoveredMatch.variance).toLocaleString()}
              </span>
            </div>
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
        background: 'rgba(5, 10, 25, 0.88)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '10px 18px',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: '#94a3b8' }}>BRIDGE RUNGS:</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '16px', height: '2px', background: '#34d399' }} />
            <span style={{ color: '#34d399' }}>Matched</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '16px', height: '2px', background: '#fbbf24' }} />
            <span style={{ color: '#fbbf24' }}>Partial (Variance)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '16px', height: '2px', background: '#f43f5e', opacity: 0.5 }} />
            <span style={{ color: '#fb7185' }}>Unmatched</span>
          </div>
        </div>
        <div style={{ color: '#a855f7', fontWeight: '700' }}>
          36 pairs analyzed • Drag to orbit helix
        </div>
      </div>
    </div>
  );
}
