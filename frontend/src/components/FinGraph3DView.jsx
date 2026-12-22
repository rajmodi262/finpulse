import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, ShieldAlert, Cpu, Eye, Zap } from 'lucide-react';

export default function FinGraph3DView({ onSelectDocument }) {
  const containerRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || 700;
    const height = container.clientHeight || 450;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 40, 220);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const graphGroup = new THREE.Group();
    scene.add(graphGroup);

    // G/L Account 3D Nodes
    const nodesData = [
      { id: '100100', name: 'Treasury Cash Pool', x: -60, y: -20, z: 20, color: 0x00f2fe, size: 7, isLoop: true, balance: '$18.5M' },
      { id: '120100', name: 'Raw Materials Inventory', x: -70, y: 50, z: -30, color: 0x38bdf8, size: 6, isLoop: false, balance: '$8.2M' },
      { id: '120200', name: 'Finished Goods Inventory', x: 20, y: 60, z: 10, color: 0xf43f5e, size: 8, isLoop: true, balance: '$12.4M' },
      { id: '211000', name: 'AP Trade Creditors', x: -20, y: -60, z: -40, color: 0xa855f7, size: 7, isLoop: false, balance: '$16.4M' },
      { id: '211200', name: 'GR/IR Clearing Suspense', x: 60, y: -40, z: -20, color: 0xfbbf24, size: 7, isLoop: false, balance: '$15.8M' },
      { id: '215000', name: 'Intercompany In-Transit', x: 70, y: 20, z: 40, color: 0xf43f5e, size: 9, isLoop: true, balance: '$14.0M' },
      { id: '500100', name: 'Cost of Goods Sold (COGS)', x: 0, y: 10, z: -60, color: 0x10b981, size: 7, isLoop: false, balance: '$22.4M' }
    ];

    const nodeMeshes = [];

    // Create 3D Spheres for Nodes
    nodesData.forEach((node) => {
      const geo = new THREE.SphereGeometry(node.size, 24, 24);
      const mat = new THREE.MeshBasicMaterial({
        color: node.color,
        wireframe: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(node.x, node.y, node.z);
      mesh.userData = node;
      graphGroup.add(mesh);
      nodeMeshes.push(mesh);

      // Glowing Outer Ring for wash trade loop nodes
      if (node.isLoop) {
        const ringGeo = new THREE.RingGeometry(node.size * 1.3, node.size * 1.6, 24);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.8
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.set(node.x, node.y, node.z);
        ringMesh.lookAt(camera.position);
        graphGroup.add(ringMesh);
      }
    });

    // Edges & Wash Loop Connections
    const edges = [
      { from: '100100', to: '120200', isLoop: true, label: '$350,000 Circular Leg 1' },
      { from: '120200', to: '215000', isLoop: true, label: '$350,000 Circular Leg 2' },
      { from: '215000', to: '100100', isLoop: true, label: '$350,000 Circular Leg 3 (Wash Complete)' },
      { from: '120100', to: '120200', isLoop: false, label: 'Standard Production Flow' },
      { from: '211200', to: '500100', isLoop: false, label: 'GR/IR Variance Settlement' },
      { from: '211000', to: '100100', isLoop: false, label: 'Vendor AP Cash Disbursement' }
    ];

    const nodeMap = {};
    nodesData.forEach(n => nodeMap[n.id] = n);

    edges.forEach((edge) => {
      const src = nodeMap[edge.from];
      const tgt = nodeMap[edge.to];
      if (!src || !tgt) return;

      const p1 = new THREE.Vector3(src.x, src.y, src.z);
      const p2 = new THREE.Vector3(tgt.x, tgt.y, tgt.z);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      const lineMat = new THREE.LineBasicMaterial({
        color: edge.isLoop ? 0xf43f5e : 0x00f2fe,
        transparent: true,
        opacity: edge.isLoop ? 0.95 : 0.4,
        linewidth: edge.isLoop ? 3 : 1
      });
      const line = new THREE.Line(lineGeo, lineMat);
      graphGroup.add(line);
    });

    // Mouse Controls (Drag to Rotate 3D Space)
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

      graphGroup.rotation.y += dx * 0.008;
      graphGroup.rotation.x += dy * 0.008;

      prevMouse = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Click Detection (Raycasting)
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeMeshes);

      if (intersects.length > 0) {
        setSelectedNode(intersects[0].object.userData);
      }
    };

    container.addEventListener('click', onClick);

    // Animation Loop
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (!isDragging) {
        graphGroup.rotation.y += 0.003; // Auto gentle orbit
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('click', onClick);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="vibrant-card p-6" style={{ display: 'flex', flexDirection: 'column', minHeight: '520px', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge-neon badge-neon-rose">
              <RotateCw size={12} /> THREE.JS 3D MULTIGRAPH
            </span>
            <span className="badge-neon badge-neon-cyan">
              INTERACTIVE 3D SPACE
            </span>
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff' }}>
            FinGraph™ 3D Topological Force Lattice & Wash Loop Orbit
          </h3>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            Drag to rotate in 3D • Click any G/L sphere to inspect account ledger telemetry • Red laser loop indicates $350k circular wash trade.
          </p>
        </div>

        <span className="badge-neon badge-neon-violet">O(V + E) JOHNSON SOLVER</span>
      </div>

      {/* 3D Canvas Box */}
      <div style={{ flex: 1, minHeight: '400px', position: 'relative', borderRadius: '16px', overflow: 'hidden', background: 'radial-gradient(circle at center, rgba(15, 23, 42, 0.9) 0%, rgba(5, 8, 20, 0.98) 100%)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div ref={containerRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

        {/* Selected Node Overlay Badge */}
        {selectedNode && (
          <div style={{
            position: 'absolute',
            bottom: '16px',
            right: '16px',
            background: 'rgba(10, 15, 30, 0.9)',
            backdropFilter: 'blur(16px)',
            border: selectedNode.isLoop ? '1px solid #f43f5e' : '1px solid #00f2fe',
            borderRadius: '12px',
            padding: '14px',
            maxWidth: '300px',
            fontFamily: 'var(--font-mono)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span className={`badge-neon ${selectedNode.isLoop ? 'badge-neon-rose' : 'badge-neon-cyan'}`} style={{ fontSize: '10px' }}>
                {selectedNode.isLoop ? 'WASH LOOP PARTICIPANT' : 'NORMAL ACCOUNT'}
              </span>
              <button onClick={() => setSelectedNode(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>✕</button>
            </div>
            <div style={{ fontSize: '13px', fontWeight: '800', color: '#ffffff' }}>
              G/L {selectedNode.id}
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px' }}>
              {selectedNode.name}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '6px' }}>
              <span style={{ color: '#64748b' }}>Ledger Balance:</span>
              <span style={{ color: '#38bdf8', fontWeight: '800' }}>{selectedNode.balance}</span>
            </div>
          </div>
        )}

        {/* Floating Legend Overlay */}
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          background: 'rgba(5, 10, 25, 0.75)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '10px',
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e', boxShadow: '0 0 8px #f43f5e' }} />
            <span style={{ color: '#fb7185' }}>Loop CYC-001 ($350K Circular Ring)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00f2fe', boxShadow: '0 0 8px #00f2fe' }} />
            <span style={{ color: '#38bdf8' }}>Standard Subledger Flow</span>
          </div>
        </div>

      </div>
    </div>
  );
}
