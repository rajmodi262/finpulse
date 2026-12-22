import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, RefreshCw, Zap, ShieldCheck } from 'lucide-react';

export default function ThreeFinancialGlobe({ selectedBukrs, onSelectBukrs }) {
  const containerRef = useRef(null);
  const [hoveredEntity, setHoveredEntity] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Core Wireframe Sphere
    const sphereRadius = 80;
    const sphereGeo = new THREE.SphereGeometry(sphereRadius, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });
    const globeMesh = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(globeMesh);

    // Inner Glow Core Sphere
    const innerGeo = new THREE.SphereGeometry(sphereRadius * 0.98, 24, 24);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x091428,
      transparent: true,
      opacity: 0.85
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    globeGroup.add(innerMesh);

    // Outer Ambient Particle Dust
    const particleCount = 800;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
      const phi = THREE.MathUtils.randFloat(0, Math.PI);
      const dist = sphereRadius * THREE.MathUtils.randFloat(1.02, 1.35);

      positions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = dist * Math.cos(phi);
      positions[i * 3 + 2] = dist * Math.sin(phi) * Math.sin(theta);

      // Cyan / Violet color mix
      const isCyan = Math.random() > 0.4;
      colors[i * 3] = isCyan ? 0.0 : 0.65;
      colors[i * 3 + 1] = isCyan ? 0.95 : 0.35;
      colors[i * 3 + 2] = 1.0;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    globeGroup.add(particles);

    // Helper: Convert Lat/Lon to 3D Cartesian coordinates on sphere
    const latLonToVector3 = (lat, lon, radius) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta)
      );
    };

    // Financial Entities Coordinates
    const entities = [
      { code: "US01", name: "Corporate North America", lat: 40.7, lon: -74.0, color: 0x00f2fe, hex: "#00f2fe" },
      { code: "EU02", name: "Advanced Glass Europe", lat: 50.1, lon: 8.6, color: 0xa855f7, hex: "#a855f7" },
      { code: "JP03", name: "Precision Optics Japan", lat: 35.6, lon: 139.6, color: 0xfbbf24, hex: "#fbbf24" },
      { code: "UK04", name: "Telecom Photonics UK", lat: 51.5, lon: -0.1, color: 0x34d399, hex: "#34d399" },
    ];

    const entityNodes = [];

    entities.forEach((entity) => {
      const pos = latLonToVector3(entity.lat, entity.lon, sphereRadius);

      // Glowing Landmark Pin
      const pinGeo = new THREE.SphereGeometry(3.5, 16, 16);
      const pinMat = new THREE.MeshBasicMaterial({ color: entity.color });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);
      pinMesh.userData = entity;
      globeGroup.add(pinMesh);
      entityNodes.push(pinMesh);

      // Pulsing outer halo ring
      const ringGeo = new THREE.RingGeometry(4.5, 6.5, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: entity.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos);
      ringMesh.lookAt(new THREE.Vector3(0, 0, 0));
      globeGroup.add(ringMesh);
    });

    // 3D Curved Flow Arcs between entities (Multilateral Netting Arcs)
    const createCurvedArc = (startVec, endVec, color) => {
      const mid = startVec.clone().lerp(endVec, 0.5);
      const midLength = mid.length();
      mid.normalize().multiplyScalar(midLength * 1.35); // Arc outward

      const curve = new THREE.QuadraticBezierCurve3(startVec, mid, endVec);
      const points = curve.getPoints(40);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
      const arcMat = new THREE.LineBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending
      });
      return new THREE.Line(arcGeo, arcMat);
    };

    // Add intercompany arcs
    const usPos = latLonToVector3(40.7, -74.0, sphereRadius);
    const euPos = latLonToVector3(50.1, 8.6, sphereRadius);
    const jpPos = latLonToVector3(35.6, 139.6, sphereRadius);
    const ukPos = latLonToVector3(51.5, -0.1, sphereRadius);

    globeGroup.add(createCurvedArc(usPos, euPos, 0x00f2fe));
    globeGroup.add(createCurvedArc(euPos, jpPos, 0xa855f7));
    globeGroup.add(createCurvedArc(jpPos, ukPos, 0xfbbf24));
    globeGroup.add(createCurvedArc(ukPos, usPos, 0x34d399));

    // Mouse Interaction (Drag to Rotate)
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

      globeGroup.rotation.y += deltaX * 0.006;
      globeGroup.rotation.x += deltaY * 0.006;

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
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isDragging) {
        globeGroup.rotation.y += 0.0025; // Gentle constant rotation
      }

      particles.rotation.y -= 0.0008;

      renderer.render(scene, camera);
    };

    animate();

    // Handle Window Resize
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth || 600;
      const newHeight = container.clientHeight || 420;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      sphereGeo.dispose();
      sphereMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '420px', borderRadius: '20px', overflow: 'hidden' }}>
      {/* Three.js Canvas Container */}
      <div ref={containerRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

      {/* Futuristic HUD Overlay */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '20px',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge-neon badge-neon-cyan" style={{ pointerEvents: 'auto' }}>
            <Globe size={12} /> THREE.JS 3D CONSTELLATION
          </span>
          <span className="badge-neon badge-neon-violet">
            <Zap size={12} /> MULTINATIONAL LEDGER
          </span>
        </div>
        <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#ffffff', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
          Global Financial Node Topology
        </h4>
        <p style={{ fontSize: '11px', color: '#94a3b8' }}>
          Drag 3D sphere to orbit • Curved laser streams indicate Avis multilateral netting pathways.
        </p>
      </div>

      {/* Interactive Entity Shortcuts Pill Bar */}
      <div style={{
        position: 'absolute',
        bottom: '16px',
        left: '20px',
        right: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(5, 10, 25, 0.75)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '8px 16px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>SUBSIDIARY NODES:</span>
          {['ALL', 'US01', 'EU02', 'JP03', 'UK04'].map((code) => {
            const isSelected = selectedBukrs === code;
            return (
              <button
                key={code}
                onClick={() => onSelectBukrs && onSelectBukrs(code)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: '700',
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(0, 242, 254, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                  border: isSelected ? '1px solid #00f2fe' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: isSelected ? '#00f2fe' : '#94a3b8',
                  transition: 'all 0.2s ease'
                }}
              >
                {code}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
          <ShieldCheck size={13} />
          <span>4 Active Nodes Reconciled</span>
        </div>
      </div>
    </div>
  );
}
