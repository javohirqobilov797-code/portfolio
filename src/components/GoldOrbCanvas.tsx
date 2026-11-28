import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SculptureMode = 'tourbillon' | 'exploded' | 'celestial';

interface GoldOrbCanvasProps {
  animationsEnabled: boolean;
  particlesEnabled: boolean;
  intensity: 'subtle' | 'cinematic' | 'high';
  respectReducedMotion: boolean;
  accentGold?: string;
  sculptureMode?: SculptureMode;
  paused?: boolean;
  colorMode?: 'dark' | 'light';
}

export function GoldOrbCanvas({
  animationsEnabled,
  particlesEnabled,
  intensity,
  respectReducedMotion,
  accentGold = '#C9A86A',
  sculptureMode = 'tourbillon',
  paused = false,
  colorMode = 'dark',
}: GoldOrbCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Store live interactive controls in refs so React updates never tear down the WebGL context
  const modeRef = useRef<SculptureMode>(sculptureMode);
  const pausedRef = useRef<boolean>(paused);
  const colorModeRef = useRef<'dark' | 'light'>(colorMode);

  useEffect(() => {
    modeRef.current = sculptureMode;
  }, [sculptureMode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    colorModeRef.current = colorMode;
  }, [colorMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animationsEnabled && !prefersReduced;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 560;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.7);

    // Mandatory Studio Environment Map for metallic & iridescent reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm Horological Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf3dfc0, 0x1a140d, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3dd, 2.7);
    keyLight.position.set(4.5, 5.2, 5.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc9a86a, 1.9);
    rimLight.position.set(-5.2, -2.4, -4.0);
    scene.add(rimLight);

    const warmCoreLight = new THREE.PointLight(0xe8d2a6, 2.4, 12, 2);
    warmCoreLight.position.set(0, 0, 2.4);
    scene.add(warmCoreLight);

    // Materials Library
    const goldColor = new THREE.Color(accentGold);
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: goldColor,
      metalness: 0.95,
      roughness: 0.17,
      anisotropy: 0.85,
      clearcoat: 0.65,
      clearcoatRoughness: 0.12,
    });

    const antiqueBronzeMat = new THREE.MeshPhysicalMaterial({
      color: 0x8a6d3b,
      metalness: 0.89,
      roughness: 0.32,
      clearcoat: 0.3,
    });

    const iridescentCrystalMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b150e,
      metalness: 0.35,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 520],
    });

    const champagneGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe8d2a6,
      metalness: 0.96,
      roughness: 0.12,
      emissive: 0x3b2c12,
      emissiveIntensity: 0.32,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      brushedGoldMat,
      antiqueBronzeMat,
      iridescentCrystalMat,
      champagneGoldMat,
    ];

    // Root Group: 12-Part Imperial Horological Celestial Tourbillon
    const centerpiece = new THREE.Group();
    scene.add(centerpiece);

    // Layer A (Core Assembly): Part 1 Faceted Crystal Core + Part 2 Inner Geodesic Lattice
    const coreGroup = new THREE.Group();
    centerpiece.add(coreGroup);

    const coreGeo = new THREE.OctahedronGeometry(0.56, 2);
    geometriesToDispose.push(coreGeo);
    const coreMesh = new THREE.Mesh(coreGeo, iridescentCrystalMat);
    coreGroup.add(coreMesh);

    const cageGeo = new THREE.IcosahedronGeometry(0.76, 1);
    const cageEdges = new THREE.EdgesGeometry(cageGeo, 1);
    geometriesToDispose.push(cageGeo, cageEdges);
    const cageLineMat = new THREE.LineBasicMaterial({
      color: 0xe8d2a6,
      transparent: true,
      opacity: 0.78,
    });
    materialsToDispose.push(cageLineMat);
    const cageLines = new THREE.LineSegments(cageEdges, cageLineMat);
    coreGroup.add(cageLines);

    // Layer B (Tourbillon Bridge Cage): Part 3 Three Parabolic Bridges + Hub
    const tourbillonCage = new THREE.Group();
    centerpiece.add(tourbillonCage);

    const bridgeCurvePoints = [
      new THREE.Vector3(0, -0.95, 0),
      new THREE.Vector3(0.78, -0.45, 0.35),
      new THREE.Vector3(0.95, 0, 0),
      new THREE.Vector3(0.78, 0.45, -0.35),
      new THREE.Vector3(0, 0.95, 0),
    ];
    const bridgeCurve = new THREE.CatmullRomCurve3(bridgeCurvePoints);
    const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 44, 0.022, 10, false);
    geometriesToDispose.push(bridgeGeo);

    for (let i = 0; i < 3; i++) {
      const bridgeMesh = new THREE.Mesh(bridgeGeo, brushedGoldMat);
      bridgeMesh.rotation.y = (i / 3) * Math.PI * 2;
      tourbillonCage.add(bridgeMesh);
    }

    const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.98, 24);
    geometriesToDispose.push(hubGeo);
    const hubAxis = new THREE.Mesh(hubGeo, antiqueBronzeMat);
    tourbillonCage.add(hubAxis);

    // Layer C (Dial & Chapter Assembly): Part 4 Lathe Stepped Bezel + Part 5 60-Tick Chapter + Part 6 12 Indices
    const dialGroup = new THREE.Group();
    dialGroup.rotation.x = Math.PI / 5.5;
    centerpiece.add(dialGroup);

    const lathePoints = [
      new THREE.Vector2(1.18, -0.05),
      new THREE.Vector2(1.24, -0.08),
      new THREE.Vector2(1.36, -0.06),
      new THREE.Vector2(1.38, 0.0),
      new THREE.Vector2(1.36, 0.06),
      new THREE.Vector2(1.24, 0.08),
      new THREE.Vector2(1.18, 0.05),
      new THREE.Vector2(1.18, -0.05),
    ];
    const bezelGeo = new THREE.LatheGeometry(lathePoints, 72);
    bezelGeo.rotateX(Math.PI / 2);
    geometriesToDispose.push(bezelGeo);
    const bezelMesh = new THREE.Mesh(bezelGeo, antiqueBronzeMat);
    dialGroup.add(bezelMesh);

    const tickGeo = new THREE.BoxGeometry(0.014, 0.068, 0.024);
    geometriesToDispose.push(tickGeo);
    const tickCount = 60;
    const ticksMesh = new THREE.InstancedMesh(tickGeo, champagneGoldMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const theta = (i / tickCount) * Math.PI * 2;
      dummy.position.set(Math.cos(theta) * 1.28, Math.sin(theta) * 1.28, 0.058);
      dummy.rotation.set(0, 0, theta + Math.PI / 2);
      dummy.scale.setScalar(i % 5 === 0 ? 1.25 : 0.82);
      dummy.updateMatrix();
      ticksMesh.setMatrixAt(i, dummy.matrix);
    }
    ticksMesh.instanceMatrix.needsUpdate = true;
    ticksMesh.computeBoundingSphere();
    dialGroup.add(ticksMesh);

    const hourGeo = new THREE.OctahedronGeometry(0.048, 0);
    geometriesToDispose.push(hourGeo);
    const hourIndices = new THREE.InstancedMesh(hourGeo, brushedGoldMat, 12);
    for (let i = 0; i < 12; i++) {
      const theta = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(theta) * 1.44, Math.sin(theta) * 1.44, 0);
      dummy.rotation.set(theta, theta * 0.5, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      hourIndices.setMatrixAt(i, dummy.matrix);
    }
    hourIndices.instanceMatrix.needsUpdate = true;
    hourIndices.computeBoundingSphere();
    dialGroup.add(hourIndices);

    // Layer D (Twin Helical Kinetic Ribbons): Part 7 & Part 8
    const ribbonGroup = new THREE.Group();
    centerpiece.add(ribbonGroup);

    const makeRibbonCurve = (phase: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 96;
      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const r = 1.62 + Math.sin(t * 3 + phase) * 0.14;
        const y = Math.sin(t * 2 + phase) * 0.42;
        pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
      }
      return new THREE.CatmullRomCurve3(pts, true);
    };

    const ribbonGeo1 = new THREE.TubeGeometry(makeRibbonCurve(0), 120, 0.018, 10, true);
    const ribbonGeo2 = new THREE.TubeGeometry(makeRibbonCurve(Math.PI), 120, 0.016, 10, true);
    geometriesToDispose.push(ribbonGeo1, ribbonGeo2);
    ribbonGroup.add(new THREE.Mesh(ribbonGeo1, brushedGoldMat));
    ribbonGroup.add(new THREE.Mesh(ribbonGeo2, champagneGoldMat));

    // Layer E (Gimballed Armillary Rings): Parts 9, 10, 11
    const ringInnerGeo = new THREE.TorusGeometry(1.52, 0.028, 20, 100);
    const ringMidGeo = new THREE.TorusGeometry(1.82, 0.036, 22, 110);
    const ringOuterGeo = new THREE.TorusGeometry(2.12, 0.024, 20, 128);
    geometriesToDispose.push(ringInnerGeo, ringMidGeo, ringOuterGeo);

    const ringInner = new THREE.Mesh(ringInnerGeo, brushedGoldMat);
    ringInner.rotation.x = Math.PI / 3;
    centerpiece.add(ringInner);

    const ringMid = new THREE.Mesh(ringMidGeo, antiqueBronzeMat);
    ringMid.rotation.y = Math.PI / 4;
    centerpiece.add(ringMid);

    const ringOuter = new THREE.Mesh(ringOuterGeo, champagneGoldMat);
    ringOuter.rotation.x = -Math.PI / 5;
    ringOuter.rotation.z = Math.PI / 7;
    centerpiece.add(ringOuter);

    // Part 11b: 4 Faceted Orbiting Gem Satellites with Micro-Halos
    const satGemGeo = new THREE.OctahedronGeometry(0.085, 0);
    const satHaloGeo = new THREE.TorusGeometry(0.145, 0.01, 12, 32);
    geometriesToDispose.push(satGemGeo, satHaloGeo);

    const satellites: THREE.Group[] = [];
    const satCoords: [number, number, number][] = [
      [1.52, 0, 0],
      [-1.82, 0, 0],
      [0, 2.12, 0],
      [0, -2.12, 0],
    ];
    const satParents = [ringInner, ringMid, ringOuter, ringOuter];

    satCoords.forEach((pos, idx) => {
      const satGroup = new THREE.Group();
      satGroup.position.set(pos[0], pos[1], pos[2]);
      const gem = new THREE.Mesh(satGemGeo, idx % 2 === 0 ? champagneGoldMat : brushedGoldMat);
      const halo = new THREE.Mesh(satHaloGeo, antiqueBronzeMat);
      halo.rotation.x = Math.PI / 2.5;
      satGroup.add(gem, halo);
      satParents[idx].add(satGroup);
      satellites.push(satGroup);
    });

    // Part 12: Floating Gold Constellation Particle Field
    let particlePoints: THREE.Points | null = null;
    let particleMat: THREE.PointsMaterial | null = null;
    if (particlesEnabled) {
      const pCount = intensity === 'high' ? 240 : intensity === 'cinematic' ? 150 : 80;
      const positions = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        const radius = 2.25 + Math.random() * 2.2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometriesToDispose.push(pGeo);

      particleMat = new THREE.PointsMaterial({
        color: 0xe8d2a6,
        size: 0.032,
        transparent: true,
        opacity: 0.72,
        sizeAttenuation: true,
      });
      materialsToDispose.push(particleMat);

      particlePoints = new THREE.Points(pGeo, particleMat);
      scene.add(particlePoints);
    }

    // Pointer Drag & Parallax Physics
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let lastClientX = 0;
    let lastClientY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (isDragging) {
        dragOffsetY += (e.clientX - lastClientX) * 0.009;
        dragOffsetX += (e.clientY - lastClientY) * 0.009;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    const baseSpeed = intensity === 'high' ? 1.3 : intensity === 'cinematic' ? 1.0 : 0.65;
    let explodeFactor = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const activeMode = modeRef.current;
      const isPaused = pausedRef.current;
      const isLight = colorModeRef.current === 'light';

      // Smoothly adapt particle contrast & light balance for Day vs Night mode
      if (particleMat) {
        particleMat.color.setHex(isLight ? 0x8a6d3b : 0xe8d2a6);
        particleMat.opacity = isLight ? 0.55 : 0.72;
      }
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, isLight ? 1.35 : 0.95, 5, delta);

      // Smooth Exploded-View Layer Separation via exponential damping
      const targetExplode = activeMode === 'exploded' ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5.5, delta);

      coreGroup.position.z = -explodeFactor * 0.45;
      tourbillonCage.position.z = explodeFactor * 0.25;
      tourbillonCage.scale.setScalar(1 + explodeFactor * 0.24);
      dialGroup.position.z = explodeFactor * 0.55;
      ribbonGroup.scale.setScalar(1 + explodeFactor * 0.16);
      ringInner.scale.setScalar(1 + explodeFactor * 0.12);
      ringMid.scale.setScalar(1 + explodeFactor * 0.2);
      ringOuter.scale.setScalar(1 + explodeFactor * 0.28);

      const spinMult = !shouldAnimate || isPaused ? 0 : activeMode === 'celestial' ? baseSpeed * 1.45 : baseSpeed;

      if (spinMult > 0) {
        const breath = 1 + Math.sin(elapsed * 1.3) * 0.04;
        coreGroup.rotation.y += delta * 0.42 * spinMult;
        coreGroup.rotation.x += delta * 0.22 * spinMult;
        coreMesh.scale.setScalar(breath);

        tourbillonCage.rotation.y -= delta * 0.65 * spinMult;
        tourbillonCage.rotation.z = Math.sin(elapsed * 0.65) * 0.28;

        dialGroup.rotation.z += delta * 0.26 * spinMult;

        ribbonGroup.rotation.y += delta * 0.48 * spinMult;
        ribbonGroup.rotation.x = Math.sin(elapsed * 0.5) * 0.16;

        ringInner.rotation.z += delta * 0.6 * spinMult;
        ringInner.rotation.x = Math.PI / 3 + Math.cos(elapsed * 0.7) * 0.25;

        ringMid.rotation.y += delta * 0.44 * spinMult;
        ringMid.rotation.z -= delta * 0.34 * spinMult;

        ringOuter.rotation.y -= delta * 0.26 * spinMult;
        ringOuter.rotation.x = -Math.PI / 5 + Math.sin(elapsed * 0.52) * 0.22;

        satellites.forEach((sat, idx) => {
          sat.rotation.y += delta * (1.2 + idx * 0.25) * spinMult;
          sat.rotation.x += delta * 0.8 * spinMult;
        });

        warmCoreLight.intensity = 2.2 + Math.sin(elapsed * 2.0) * 0.6;

        if (particlePoints) {
          particlePoints.rotation.y += delta * 0.08 * spinMult;
          particlePoints.rotation.x = Math.sin(elapsed * 0.3) * 0.08;
        }
      }

      const targetGroupRotY = dragOffsetY + pointerX * 0.38;
      const targetGroupRotX = dragOffsetX - pointerY * 0.28;
      centerpiece.rotation.y = THREE.MathUtils.damp(centerpiece.rotation.y, targetGroupRotY, 4.8, delta);
      centerpiece.rotation.x = THREE.MathUtils.damp(centerpiece.rotation.x, targetGroupRotX, 4.8, delta);

      renderer.render(scene, camera);

      if (!shouldAnimate) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (shouldAnimate) {
      tick();
    } else {
      renderer.render(scene, camera);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      envTarget.dispose();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [animationsEnabled, particlesEnabled, intensity, respectReducedMotion, accentGold]);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-64 h-64 rounded-full border border-[#C9A86A]/40 flex items-center justify-center bg-[var(--bg-surface)]">
          <span className="font-imperial text-5xl tracking-[0.2em] text-[var(--accent-gold-ink)]">JQ</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D Imperial Gold Tourbillon"
    />
  );
}
