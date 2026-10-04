import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { useReducedMotionSafe } from '../../hooks/useReducedMotionSafe';

/**
 * TUNING CONFIG: CoordinationOrb (§4)
 * All visual values kept in one named config object for live inspection & tuning.
 */
export const ORB_CONFIG = {
  center: { x: '50%', y: '60vh' },
  diameter: 'min(27vw, 64vh)',
  sphereColor: '#6a4cff',       // Bright indigo-violet (#6a4cff range #5a3cf0–#7a5cff)
  ringColor: '#7a5cff',         // Slightly brighter orbit ring
  frontOpacity: 0.88,           // Front-facing lines 85–90% opacity
  backOpacity: 0.40,            // Back-facing lines 35–45% opacity
  ringOpacityFront: 0.90,       // Orbit ring 90% opacity at front
  ringOpacityBack: 0.40,        // Orbit ring 40% opacity behind sphere
  sphereLineWidth: 1.4,         // Sphere line thickness 1.25–1.5px
  ringLineWidth: 1.85,          // Ring thickness 1.75–2.0px
  glowOpacity: 0.28,            // Soft duplicated line glow layer (25–30%)
  glowWidth: 4.5,               // Tight glow width (3–6px)
  bloomStrength: 0.5,           // Reference bloom balance
  nodeSize: 6,                  // 5–7px standard nodes
  nodeHighlightSize: 9,         // 8–10px highlighted node
  labelOpacity: 0.72,           // 65–75% label opacity
  axisTiltZDeg: 18,             // Axis tilt 15–20° Z
  axisTiltXDeg: 10,             // Slight X-tilt
  orbitAngleDeg: -23,           // Tilted orbit ring ~-23° (rising to right)
  ringScale: 1.9,               // ~1.9x sphere width
  ringSemiMinorFactor: 0.20,    // Semi-minor ~20% of semi-major
  pulseRed: '#F5452C',
};

// Shader helper to calculate depth-based opacity in WebGL (front: 85–90%, back: 35–45%)
function applyDepthShader(material, sphereRadius, frontOpacity, backOpacity) {
  material.uniforms.uSphereRadius = { value: sphereRadius };
  material.uniforms.uFrontOpacity = { value: frontOpacity };
  material.uniforms.uBackOpacity = { value: backOpacity };

  material.vertexShader =
    'uniform float uSphereRadius;\nuniform float uFrontOpacity;\nuniform float uBackOpacity;\nvarying float vDepthAlpha;\n' +
    material.vertexShader;

  material.vertexShader = material.vertexShader.replace(
    'gl_Position = clip;',
    `vec4 midLocal = vec4((instanceStart + instanceEnd) * 0.5, 1.0);
     vec4 worldMid = modelMatrix * midLocal;
     float zNorm = clamp(worldMid.z / uSphereRadius, -1.0, 1.0);
     vDepthAlpha = mix(uBackOpacity, uFrontOpacity, zNorm * 0.5 + 0.5);
     gl_Position = clip;`
  );

  material.fragmentShader =
    'varying float vDepthAlpha;\n' + material.fragmentShader;

  material.fragmentShader = material.fragmentShader.replace(
    'gl_FragColor = vec4( diffuseColor.rgb, alpha );',
    'gl_FragColor = vec4( diffuseColor.rgb, alpha * vDepthAlpha );'
  );
}

export function CoordinationOrb({ scrollRotation = 0 }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotionSafe();
  const [hasWebGL, setHasWebGL] = useState(true);

  // Sector labels with status and 3D surface coordinates
  const sectorData = [
    { label: 'ENTRY GATE', lat: 0.26, lon: -0.65, isRed: true },
    { label: 'MAIN STAGE', lat: 0.38, lon: 0.72, isRed: false },
    { label: 'REGISTRATION', lat: -0.32, lon: 0.15, isRed: false },
    { label: 'FOOD ZONE', lat: -0.48, lon: -0.85, isRed: true },
    { label: 'BACKSTAGE', lat: -0.15, lon: 1.35, isRed: false },
  ];

  const labelRefs = useRef([]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setHasWebGL(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 4.2;

    const materialsToUpdate = [];

    // Master Globe Group with tilt: 18° Z, 10° X
    const globeGroup = new THREE.Group();
    globeGroup.rotation.z = THREE.MathUtils.degToRad(ORB_CONFIG.axisTiltZDeg);
    globeGroup.rotation.x = THREE.MathUtils.degToRad(ORB_CONFIG.axisTiltXDeg);
    scene.add(globeGroup);

    // Glow group for soft duplicate lines with additive blending
    const glowGroup = new THREE.Group();
    globeGroup.add(glowGroup);

    const R = 1.05;
    const SEGMENTS = 96;

    // Helper to build closed Line2 loops with geometry and glow duplicates
    const createLineLoop = (pointsArr, isRing = false) => {
      // Ensure closed loop
      const closedPoints = [...pointsArr, pointsArr[0], pointsArr[1], pointsArr[2]];

      const geometry = new LineGeometry();
      geometry.setPositions(closedPoints);

      // 1. Crisp Line2
      const colorHex = isRing
        ? new THREE.Color(ORB_CONFIG.ringColor)
        : new THREE.Color(ORB_CONFIG.sphereColor);

      const mat = new LineMaterial({
        color: colorHex,
        linewidth: isRing ? ORB_CONFIG.ringLineWidth : ORB_CONFIG.sphereLineWidth,
        transparent: true,
        depthTest: true,
      });

      applyDepthShader(
        mat,
        isRing ? R * ORB_CONFIG.ringScale : R,
        isRing ? ORB_CONFIG.ringOpacityFront : ORB_CONFIG.frontOpacity,
        isRing ? ORB_CONFIG.ringOpacityBack : ORB_CONFIG.backOpacity
      );

      materialsToUpdate.push(mat);
      const lineMesh = new Line2(geometry, mat);

      // 2. Soft glow duplicate (wider linewidth, additive blending, ~28% opacity)
      const glowMat = new LineMaterial({
        color: colorHex,
        linewidth: ORB_CONFIG.glowWidth,
        transparent: true,
        opacity: ORB_CONFIG.glowOpacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      applyDepthShader(
        glowMat,
        isRing ? R * ORB_CONFIG.ringScale : R,
        isRing ? ORB_CONFIG.ringOpacityFront : ORB_CONFIG.frontOpacity,
        isRing ? ORB_CONFIG.ringOpacityBack : ORB_CONFIG.backOpacity
      );

      materialsToUpdate.push(glowMat);
      const glowMesh = new Line2(geometry, glowMat);

      return { lineMesh, glowMesh };
    };

    // Parallels (6 horizontal ellipses: 5–7 parallels)
    const parallelsY = [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8];
    parallelsY.forEach((yFrac) => {
      const y = yFrac * R;
      const r = Math.sqrt(Math.max(0, R * R - y * y));
      const points = [];
      for (let i = 0; i < SEGMENTS; i++) {
        const theta = (i / SEGMENTS) * Math.PI * 2;
        points.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      }
      const { lineMesh, glowMesh } = createLineLoop(points, false);
      globeGroup.add(lineMesh);
      glowGroup.add(glowMesh);
    });

    // Meridians (7 vertical longitude line loops: 6–8 meridians)
    const MERIDIAN_COUNT = 7;
    for (let m = 0; m < MERIDIAN_COUNT; m++) {
      const phi = (m / MERIDIAN_COUNT) * Math.PI;
      const points = [];
      for (let i = 0; i < SEGMENTS; i++) {
        const theta = (i / SEGMENTS) * Math.PI * 2;
        const x = R * Math.cos(theta) * Math.cos(phi);
        const y = R * Math.sin(theta);
        const z = R * Math.cos(theta) * Math.sin(phi);
        points.push(x, y, z);
      }
      const { lineMesh, glowMesh } = createLineLoop(points, false);
      globeGroup.add(lineMesh);
      glowGroup.add(glowMesh);
    }

    // Extended Orbit Ring Group (tilted -23° rising right, 1.9x sphere width)
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.z = THREE.MathUtils.degToRad(ORB_CONFIG.orbitAngleDeg);
    scene.add(orbitGroup);

    const orbitA = R * ORB_CONFIG.ringScale;
    const orbitB = orbitA * ORB_CONFIG.ringSemiMinorFactor;
    const orbitPoints = [];
    for (let i = 0; i < SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2;
      orbitPoints.push(Math.cos(theta) * orbitA, Math.sin(theta) * orbitB, 0);
    }
    const { lineMesh: orbitLine, glowMesh: orbitGlow } = createLineLoop(orbitPoints, true);
    orbitGroup.add(orbitLine);
    orbitGroup.add(orbitGlow);

    // Helper to create nodes with soft 10–14px halos at ~40% opacity
    const createNodeMesh = (coreRadius, haloRadius, colorHex, isHighlighted = false) => {
      const group = new THREE.Group();

      const coreGeom = new THREE.SphereGeometry(coreRadius, 16, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const core = new THREE.Mesh(coreGeom, coreMat);
      group.add(core);

      const haloGeom = new THREE.SphereGeometry(haloRadius, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: isHighlighted ? 0.55 : 0.40,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(haloGeom, haloMat);
      group.add(halo);

      return { group, coreMat, haloMat, coreGeom, haloGeom };
    };

    // Moving Nodes (14–30s loops along ring and meridians)
    const nodeConfigs = [
      // 1. Highlighted node in PULSE red on orbit ring (8–10px)
      { orbit: true, speed: (Math.PI * 2) / 18, offset: 0, coreR: 0.038, haloR: 0.075, color: ORB_CONFIG.pulseRed, isHigh: true },
      // 2. White node on orbit ring
      { orbit: true, speed: (Math.PI * 2) / 24, offset: 2.1, coreR: 0.026, haloR: 0.055, color: 0xffffff },
      // 3. Light indigo node on orbit ring
      { orbit: true, speed: (Math.PI * 2) / 29, offset: 4.4, coreR: 0.026, haloR: 0.055, color: 0xa5b4fc },
      // 4. PULSE red node on meridian 2
      { meridian: 2, speed: (Math.PI * 2) / 20, offset: 1.2, coreR: 0.030, haloR: 0.060, color: ORB_CONFIG.pulseRed },
      // 5. White node on meridian 5
      { meridian: 5, speed: (Math.PI * 2) / 26, offset: 3.5, coreR: 0.025, haloR: 0.052, color: 0xffffff },
      // 6. Light indigo node on parallel
      { parallelY: 0.2 * R, speed: (Math.PI * 2) / 22, offset: 0.8, coreR: 0.025, haloR: 0.052, color: 0xa5b4fc },
    ];

    const nodes = nodeConfigs.map((cfg) => {
      const nodeObj = createNodeMesh(cfg.coreR, cfg.haloR, cfg.color, cfg.isHigh);
      if (cfg.orbit) {
        orbitGroup.add(nodeObj.group);
      } else {
        globeGroup.add(nodeObj.group);
      }
      return { ...cfg, ...nodeObj };
    });

    // 3D Sector label anchor markers on globe surface
    const labelAnchors = sectorData.map((s) => {
      const anchor = new THREE.Object3D();
      const rAtY = Math.cos(s.lat) * R;
      anchor.position.x = rAtY * Math.sin(s.lon);
      anchor.position.y = Math.sin(s.lat) * R;
      anchor.position.z = rAtY * Math.cos(s.lon);
      globeGroup.add(anchor);
      return anchor;
    });

    // Resize handler updating renderer, camera, and LineMaterial resolution
    const handleResize = () => {
      if (!canvas || !container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);

      materialsToUpdate.forEach((mat) => {
        if (mat.resolution) {
          mat.resolution.set(width, height);
        }
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Pause render loop when hero is off-screen (§4, §10)
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(container);

    // Animation Loop (Slow idle rotation 120s+ per rev + scroll-linked)
    let animId;
    const clock = new THREE.Clock();
    const tempVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Idle rotation: ~140s per revolution + scroll linked
      const idleAngle = elapsed * ((Math.PI * 2) / 140);
      globeGroup.rotation.y = idleAngle + scrollRotation * 0.7;

      // Update traveling nodes
      nodes.forEach((n) => {
        const t = elapsed * n.speed + n.offset;
        if (n.orbit) {
          n.group.position.x = Math.cos(t) * orbitA;
          n.group.position.y = Math.sin(t) * orbitB;
          n.group.position.z = 0;
        } else if (n.meridian !== undefined) {
          const phi = (n.meridian / MERIDIAN_COUNT) * Math.PI;
          n.group.position.x = R * Math.cos(t) * Math.cos(phi);
          n.group.position.y = R * Math.sin(t);
          n.group.position.z = R * Math.cos(t) * Math.sin(phi);
        } else if (n.parallelY !== undefined) {
          const y = n.parallelY;
          const r = Math.sqrt(Math.max(0, R * R - y * y));
          n.group.position.x = Math.cos(t) * r;
          n.group.position.y = y;
          n.group.position.z = Math.sin(t) * r;
        }
      });

      // Update 3D Sector labels with screen projection and back-side fading (§4)
      const containerW = container.clientWidth;
      const containerH = container.clientHeight;

      labelAnchors.forEach((anchor, i) => {
        const el = labelRefs.current[i];
        if (!el) return;

        anchor.getWorldPosition(tempVec);

        // Compute depth: fade only labels on the back side (z < 0)
        const frontFactor = THREE.MathUtils.smoothstep(tempVec.z, -0.25, 0.25);
        const targetOpacity = ORB_CONFIG.labelOpacity * (0.12 + 0.88 * frontFactor);

        tempVec.project(camera);
        const screenX = (tempVec.x * 0.5 + 0.5) * containerW;
        const screenY = (-tempVec.y * 0.5 + 0.5) * containerH;

        el.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%)`;
        el.style.opacity = targetOpacity.toFixed(3);
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      renderer.dispose();
      materialsToUpdate.forEach((m) => m.dispose());
      nodes.forEach((n) => {
        n.coreGeom.dispose();
        n.haloGeom.dispose();
        n.coreMat.dispose();
        n.haloMat.dispose();
      });
    };
  }, [shouldReduceMotion, scrollRotation]);

  return (
    <div
      ref={containerRef}
      id="coordination-orb-container"
      style={{
        position: 'absolute',
        top: ORB_CONFIG.center.y,
        left: ORB_CONFIG.center.x,
        transform: 'translate(-50%, -50%)',
        width: 'min(58vw, 130vh)',
        height: 'min(34vw, 78vh)',
        pointerEvents: 'none',
        zIndex: 2,
        overflow: 'visible',
      }}
      aria-hidden="true"
    >
      {hasWebGL && !shouldReduceMotion ? (
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
          }}
        />
      ) : (
        /* Static SVG Fallback (§4, §10, §11) with crisp stroke and blurred glow */
        <svg
          viewBox="0 0 800 600"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
        >
          <defs>
            <filter id="orb-soft-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Tilted Sphere Wireframe Group */}
          <g transform="translate(400, 300) rotate(18)">
            {/* Soft glow layer under crisp lines */}
            <g stroke="#6a4cff" fill="none" opacity="0.45" filter="url(#orb-soft-glow)">
              <ellipse rx="180" ry="40" strokeWidth="3" />
              <ellipse rx="160" ry="32" cy="-65" strokeWidth="2.5" />
              <ellipse rx="160" ry="32" cy="65" strokeWidth="2.5" />
              <ellipse rx="55" ry="180" strokeWidth="2.5" />
              <ellipse rx="125" ry="180" strokeWidth="2.5" />
              <circle r="180" strokeWidth="3" />
            </g>

            {/* Crisp Parallels: Back half dimmer (40%), front half brighter (88%) */}
            <g fill="none" vectorEffect="non-scaling-stroke">
              <ellipse rx="180" ry="40" stroke="#6a4cff" strokeWidth="1.4" opacity="0.88" />
              <ellipse rx="160" ry="32" cy="-65" stroke="#6a4cff" strokeWidth="1.3" opacity="0.65" />
              <ellipse rx="160" ry="32" cy="65" stroke="#6a4cff" strokeWidth="1.3" opacity="0.65" />
              <ellipse rx="100" ry="20" cy="-125" stroke="#6a4cff" strokeWidth="1.2" opacity="0.45" />
              <ellipse rx="100" ry="20" cy="125" stroke="#6a4cff" strokeWidth="1.2" opacity="0.45" />

              {/* Crisp Meridians */}
              <ellipse rx="55" ry="180" stroke="#6a4cff" strokeWidth="1.3" opacity="0.75" />
              <ellipse rx="125" ry="180" stroke="#6a4cff" strokeWidth="1.3" opacity="0.75" />
              <circle r="180" stroke="#6a4cff" strokeWidth="1.4" opacity="0.88" />
            </g>
          </g>

          {/* Extended Orbit Ring Group (tilted -23°, 1.9x sphere width) */}
          <g transform="translate(400, 300) rotate(-23)">
            {/* Glow under ring */}
            <ellipse
              rx="342"
              ry="68"
              fill="none"
              stroke="#7a5cff"
              strokeWidth="4"
              opacity="0.5"
              filter="url(#orb-soft-glow)"
            />
            {/* Crisp ring */}
            <ellipse
              rx="342"
              ry="68"
              fill="none"
              stroke="#7a5cff"
              strokeWidth="1.85"
              opacity="0.90"
              vectorEffect="non-scaling-stroke"
            />
            {/* Traveling Nodes with soft halos */}
            <circle cx="210" cy="54" r="8" fill="#F5452C" opacity="0.4" />
            <circle cx="210" cy="54" r="4.5" fill="#F5452C" />
            <circle cx="-180" cy="-58" r="6" fill="#ffffff" opacity="0.35" />
            <circle cx="-180" cy="-58" r="3.2" fill="#ffffff" />
            <circle cx="80" cy="-66" r="6" fill="#a5b4fc" opacity="0.35" />
            <circle cx="80" cy="-66" r="3" fill="#a5b4fc" />
          </g>
        </svg>
      )}

      {/* Atmospheric Sector Labels (11px mono, letter-spacing 0.08em, small red dot) */}
      {sectorData.map((item, idx) => (
        <div
          key={idx}
          ref={(el) => (labelRefs.current[idx] = el)}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '11px',
            color: '#c7d2fe',
            letterSpacing: '0.08em',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            willChange: 'transform, opacity',
            opacity: 0,
          }}
        >
          <span
            style={{
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              backgroundColor: item.isRed ? '#F5452C' : '#6a4cff',
              boxShadow: item.isRed ? '0 0 6px #F5452C' : '0 0 6px #6a4cff',
              flexShrink: 0,
            }}
          />
          <span style={{ textShadow: '0 0 8px rgba(10, 10, 16, 0.9)' }}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default CoordinationOrb;
