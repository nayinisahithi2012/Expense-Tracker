import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js WebGL ambient particle field backdrop.
 * Falls back silently to the CSS mesh aura if WebGL context creation fails.
 */
export const AmbientCanvas: React.FC = React.memo(() => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId = 0;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      );
      camera.position.z = 26;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      const particleCount = 160;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const emerald = new THREE.Color('#10b981');
      const indigo = new THREE.Color('#6366f1');
      const cyan = new THREE.Color('#06b6d4');

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 56;
        positions[i3 + 1] = (Math.random() - 0.5) * 34;
        positions[i3 + 2] = (Math.random() - 0.5) * 20;

        const palette = i % 3 === 0 ? emerald : i % 3 === 1 ? indigo : cyan;
        colors[i3] = palette.r;
        colors[i3 + 1] = palette.g;
        colors[i3 + 2] = palette.b;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 0.24,
        vertexColors: true,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      // Subtle wireframe torus knot accent in deep background
      const ringGeo = new THREE.TorusGeometry(9.5, 0.04, 12, 80);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#10b981',
        transparent: true,
        opacity: 0.08,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(12, -4, -8);
      ring.rotation.x = Math.PI * 0.35;
      scene.add(ring);

      let mouseX = 0;
      let mouseY = 0;

      const handlePointerMove = (e: PointerEvent) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      };

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = window.requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        points.rotation.y = elapsed * 0.025 + mouseX * 0.06;
        points.rotation.x = elapsed * 0.012 - mouseY * 0.04;
        ring.rotation.z = elapsed * 0.06;
        ring.rotation.y = elapsed * 0.04;

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        window.cancelAnimationFrame(animationFrameId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('resize', handleResize);
        geometry.dispose();
        material.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        renderer?.dispose();
        if (renderer?.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-85"
    />
  );
});

AmbientCanvas.displayName = 'AmbientCanvas';
