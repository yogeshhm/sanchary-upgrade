import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAllVehicles } from '../scene/buildFleet';

export type StageMood = 'day' | 'golden';

interface FleetStage3DProps {
  /** Normalized scroll progress 0..1 across the 4 vehicles */
  scrollProgress: number;
  mood: StageMood;
}

function createSkyTex(mood: StageMood): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (mood === 'day') {
    grad.addColorStop(0.0, '#A5C2D6');
    grad.addColorStop(0.32, '#D7E4EC');
    grad.addColorStop(0.55, '#F3F0E8');
    grad.addColorStop(0.75, '#E9E4D9');
    grad.addColorStop(1.0, '#CFCBC0');
  } else {
    grad.addColorStop(0.0, '#1B2D3E');
    grad.addColorStop(0.32, '#4A5D6C');
    grad.addColorStop(0.52, '#C89260');
    grad.addColorStop(0.66, '#E8BA83');
    grad.addColorStop(0.84, '#434B50');
    grad.addColorStop(1.0, '#1F262A');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  // Refined brushed slate tarmac
  ctx.fillStyle = '#3A3E42';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 50 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // Crisp dashed highway lane markings
  ctx.fillStyle = 'rgba(242, 236, 220, 0.85)';
  ctx.fillRect(20, 248, 175, 14);
  ctx.fillRect(280, 248, 175, 14);
  // Subtle shoulder edge lines
  ctx.fillStyle = 'rgba(212, 138, 24, 0.72)';
  ctx.fillRect(0, 32, 512, 8);
  ctx.fillRect(0, 472, 512, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 1);
  tex.anisotropy = 4;
  return tex;
}

export function FleetStage3D({ scrollProgress, mood }: FleetStage3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(scrollProgress);
  progressRef.current = scrollProgress;

  const moodRefs = useRef<{
    scene: THREE.Scene;
    skyMat: THREE.MeshBasicMaterial;
    dayTex: THREE.CanvasTexture;
    goldenTex: THREE.CanvasTexture;
    sun: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
    rim: THREE.DirectionalLight;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#ECE9E0', 34, 115);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(aspect < 1 ? 38 : 32, aspect, 0.2, 200);

    // Sky dome
    const dayTex = createSkyTex('day');
    const goldenTex = createSkyTex('golden');
    const skyMat = new THREE.MeshBasicMaterial({
      map: dayTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(125, 24, 16), skyMat));

    // Studio Highway Tarmac strip + soft surrounding ground apron
    const roadTex = createRoadTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 8.8),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.74, metalness: 0.06 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.0;
    road.receiveShadow = true;
    scene.add(road);

    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 140),
      new THREE.MeshStandardMaterial({ color: '#DCD8CE', roughness: 0.94, metalness: 0.0 })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.02;
    apron.receiveShadow = true;
    scene.add(apron);

    // Subtle distant Western Ghats silhouette ridges for authentic Karnataka atmosphere!
    const hillMat1 = new THREE.MeshStandardMaterial({ color: '#9CAEA9', roughness: 0.98, fog: true });
    const hillMat2 = new THREE.MeshStandardMaterial({ color: '#7D928D', roughness: 0.98, fog: true });
    const hillCoords: Array<[number, number, number, number, THREE.Material]> = [
      [-32, -32, 28, 7.5, hillMat1],
      [-8, -38, 34, 9.2, hillMat1],
      [22, -34, 26, 7.0, hillMat1],
      [-20, -24, 18, 4.2, hillMat2],
      [14, -26, 22, 4.6, hillMat2],
    ];
    hillCoords.forEach(([hx, hz, hr, hh, mat]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 24), mat);
      m.position.set(hx, hh * 0.36 - 1.2, hz);
      m.scale.set(1.3, 1, 0.45);
      scene.add(m);
    });

    // Highway lighting rig
    const hemi = new THREE.HemisphereLight('#DCEAF4', '#8B8478', 1.0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF3DC', 2.45);
    sun.position.set(16, 22, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.left = -22;
    sun.shadow.camera.right = 22;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    scene.add(sun);

    const rim = new THREE.DirectionalLight('#B8D3EA', 0.9);
    rim.position.set(-16, 9, -12);
    scene.add(rim);

    moodRefs.current = { scene, skyMat, dayTex, goldenTex, sun, hemi, rim };

    // Build all 4 Sanchari vehicles!
    const vehicles = buildAllVehicles();
    vehicles.forEach((v) => {
      // Slight architectural 3/4 showcase rotation facing front-right toward camera
      v.group.rotation.y = -0.26;
      scene.add(v.group);
    });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.fov = camera.aspect < 1 ? 38 : 32;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let smoothProgress = progressRef.current;
    let lastStageX = smoothProgress * 3;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    // Camera distance presets tailored to each vehicle's real length!
    const vehicleCamDist = [9.8, 11.4, 19.6, 21.6]; // Innova, Tempo, Bus1, Bus2
    const vehicleTargetY = [1.05, 1.42, 1.85, 1.92];
    const SLOT_SPACING = 26.0; // Generous separation so only 1 hero vehicle owns center stage at a time!

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const targetP = progressRef.current;
      smoothProgress = reducedMotion ? targetP : THREE.MathUtils.lerp(smoothProgress, targetP, 0.09);

      const stagePos = smoothProgress * (vehicles.length - 1); // 0..3
      const deltaStage = stagePos - lastStageX;
      lastStageX = stagePos;

      // Scroll tarmac road texture gently opposite travel direction!
      roadTex.offset.x += deltaStage * 1.45;

      // Slide vehicles cleanly through center stage one by one along highway lane!
      vehicles.forEach((v, i) => {
        const rel = i - stagePos;
        v.group.position.x = rel * SLOT_SPACING;
        v.group.position.z = Math.abs(rel) * 0.4;
        // Rotate every spoked alloy wheel realistically with scroll velocity!
        v.wheels.forEach((w) => {
          w.rotation.z -= deltaStage * (SLOT_SPACING / (v.id === 'innova' ? 2.4 : v.id === 'tempo' ? 2.7 : 3.4));
        });
      });

      // Interpolate camera distance & height smoothly to fit current vehicle cleanly
      const idxLow = Math.floor(Math.max(0, Math.min(vehicles.length - 1, stagePos)));
      const idxHigh = Math.min(vehicles.length - 1, idxLow + 1);
      const frac = stagePos - idxLow;
      const baseDist = THREE.MathUtils.lerp(vehicleCamDist[idxLow], vehicleCamDist[idxHigh], frac);
      const baseY = THREE.MathUtils.lerp(vehicleTargetY[idxLow], vehicleTargetY[idxHigh], frac);

      // Responsive pullback for portrait phones (375px–430px) so FULL 11.4m bus fits with clean margins!
      const mobileScale =
        camera.aspect < 1.0
          ? 1 + THREE.MathUtils.clamp((1.0 - camera.aspect) / 0.52, 0, 1) * 1.48
          : camera.aspect < 1.35
            ? 1 + THREE.MathUtils.clamp((1.35 - camera.aspect) / 0.35, 0, 1) * 0.28
            : 1.0;

      const d = baseDist * mobileScale;
      const yBias = camera.aspect < 1.0 ? 0.2 : 0.22;

      desiredCamPos.set(d * 0.44, baseY + d * 0.14, d * 0.90);
      desiredTarget.set(camera.aspect < 1.0 ? 0.3 : 0.65, baseY + yBias, 0.0);

      if (camPos.lengthSq() === 0) {
        camPos.copy(desiredCamPos);
        camTarget.copy(desiredTarget);
      } else {
        camPos.lerp(desiredCamPos, reducedMotion ? 1 : 0.12);
        camTarget.lerp(desiredTarget, reducedMotion ? 1 : 0.12);
      }

      camera.position.copy(camPos);
      camera.lookAt(camTarget);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      pmrem.dispose();
      envTex.dispose();
      dayTex.dispose();
      goldenTex.dispose();
      roadTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      moodRefs.current = null;
    };
  }, []);

  useEffect(() => {
    const r = moodRefs.current;
    if (!r) return;
    if (mood === 'day') {
      r.skyMat.map = r.dayTex;
      r.scene.fog = new THREE.Fog('#ECE9E0', 34, 115);
      r.sun.color.set('#FFF3DC');
      r.sun.intensity = 2.45;
      r.sun.position.set(16, 22, 18);
      r.hemi.color.set('#DCEAF4');
      r.hemi.groundColor.set('#8B8478');
      r.hemi.intensity = 1.0;
      r.rim.intensity = 0.9;
      r.scene.environmentIntensity = 0.72;
    } else {
      r.skyMat.map = r.goldenTex;
      r.scene.fog = new THREE.Fog('#615D5D', 30, 108);
      r.sun.color.set('#FFB067');
      r.sun.intensity = 2.15;
      r.sun.position.set(-18, 9, 14);
      r.hemi.color.set('#5C748A');
      r.hemi.groundColor.set('#3A332E');
      r.hemi.intensity = 0.72;
      r.rim.intensity = 0.55;
      r.scene.environmentIntensity = 0.44;
    }
    r.skyMat.needsUpdate = true;
  }, [mood]);

  return (
    <div
      className="fleet-canvas-wrap"
      ref={containerRef}
      role="img"
      aria-label="Scroll-driven 3D Sanchari Milestone owned fleet showroom"
    />
  );
}
