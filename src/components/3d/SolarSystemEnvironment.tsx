import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface SolarSystemEnvironmentProps {
  stage: string;
  progress: number; // 0 to 1
  reducedMotion?: boolean;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Procedural texture helper for planets without external image dependencies
function createPlanetTexture(
  type: 'earth' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'badal' | 'sun'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const w = canvas.width;
  const h = canvas.height;

  if (type === 'sun') {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.2, '#fffbeb');
    grad.addColorStop(0.4, '#fde047');
    grad.addColorStop(0.7, '#f97316');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Solar granulometry
    for (let i = 0; i < 1500; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 8 + 2;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(234,88,12,0.3)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'earth') {
    // Deep ocean blue base
    ctx.fillStyle = '#0a2342';
    ctx.fillRect(0, 0, w, h);

    // Continents (green & warm earth)
    ctx.fillStyle = '#1e3f20';
    // North America & Eurasia approximation
    ctx.beginPath();
    ctx.ellipse(w * 0.25, h * 0.35, w * 0.15, h * 0.22, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.65, h * 0.32, w * 0.22, h * 0.2, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // South America & Africa & Australia
    ctx.fillStyle = '#2d5a27';
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.65, w * 0.08, h * 0.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.55, h * 0.58, w * 0.11, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.82, h * 0.7, w * 0.07, h * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mountain ridges & desert arid belts
    ctx.fillStyle = '#854d0e';
    ctx.beginPath();
    ctx.ellipse(w * 0.52, h * 0.44, w * 0.08, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();

    // Polar ice caps
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, w, h * 0.08);
    ctx.fillRect(0, h * 0.92, w, h * 0.08);
  } else if (type === 'badal') {
    // BADAL//001: Turquoise & azure exoplanet with vibrant coastal shelf glow & megacity clusters
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#042f2e');
    grad.addColorStop(0.3, '#0e7490');
    grad.addColorStop(0.7, '#0369a1');
    grad.addColorStop(1, '#082f49');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Exotic Archipelagos & Continental plates
    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h * 0.4, w * 0.14, h * 0.25, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.7, h * 0.45, w * 0.18, h * 0.26, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.72, w * 0.12, h * 0.16, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Luminous coastal coral shelves (Cyan glow)
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h * 0.4, w * 0.145, h * 0.255, 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w * 0.7, h * 0.45, w * 0.185, h * 0.265, -0.3, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing Coastal Megacity clusters (Amber & Emerald lights)
    for (let i = 0; i < 350; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 60 + 20;
      const cx = w * 0.3 + Math.cos(angle) * dist;
      const cy = h * 0.4 + Math.sin(angle) * dist;
      ctx.fillStyle = Math.random() > 0.3 ? '#34d399' : '#38bdf8';
      ctx.fillRect(cx, cy, 2, 2);
    }

    // Polar frost
    ctx.fillStyle = '#cffafe';
    ctx.fillRect(0, 0, w, h * 0.06);
    ctx.fillRect(0, h * 0.94, w, h * 0.06);
  } else if (type === 'mercury') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, w, h);
    // Crater speckles
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 6 + 1;
      ctx.fillStyle = Math.random() > 0.5 ? '#334155' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'venus') {
    // Dense swirling amber sulfur clouds
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.3, '#d97706');
    grad.addColorStop(0.5, '#fbbf24');
    grad.addColorStop(0.7, '#b45309');
    grad.addColorStop(1, '#78350f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = `rgba(254, 240, 138, ${0.1 + Math.sin(y * 0.05) * 0.08})`;
      ctx.fillRect(0, y, w, 2);
    }
  } else if (type === 'mars') {
    // Rust-red ferric surface & polar caps
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, w, h);
    // Canyon shades
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(w * 0.2, h * 0.45, w * 0.5, h * 0.1);
    // Dark volcanic highlands
    ctx.beginPath();
    ctx.ellipse(w * 0.4, h * 0.35, w * 0.12, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    // Polar white cap
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h * 0.05);
    ctx.fillRect(0, h * 0.95, w, h * 0.05);
  } else if (type === 'jupiter') {
    // Gas giant atmospheric bands
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.2, '#fde68a');
    grad.addColorStop(0.35, '#c2410c');
    grad.addColorStop(0.5, '#fed7aa');
    grad.addColorStop(0.65, '#ea580c');
    grad.addColorStop(0.8, '#fef3c7');
    grad.addColorStop(1, '#9a3412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Wavy atmospheric shears
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = `rgba(255,255,255,${0.12 + Math.sin(y * 0.12) * 0.1})`;
      ctx.fillRect(0, y, w, 3);
    }

    // The Great Red Spot
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(w * 0.65, h * 0.62, w * 0.09, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (type === 'saturn') {
    // Golden cream bands
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#713f12');
    grad.addColorStop(0.25, '#fef08a');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(0.75, '#fde047');
    grad.addColorStop(1, '#854d0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (type === 'uranus') {
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(0, 0, w, h);
    // Pale cyan mist
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(0, h * 0.4, w, h * 0.2);
  } else if (type === 'neptune') {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, w, h);
    // Dark spot and white methane storms
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.45, w * 0.08, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(w * 0.35, h * 0.4, w * 0.25, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// Procedural clouds texture
function createCloudsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Cloud swirling wisps
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const rx = Math.random() * 80 + 30;
    const ry = Math.random() * 25 + 10;
    const rot = (Math.random() - 0.5) * 0.4;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.45 + 0.15})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// Procedural Saturn Rings texture
function createSaturnRingsTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Concentric ring transparency and golden beige tones
  for (let x = 0; x < canvas.width; x++) {
    const norm = x / canvas.width;
    // Cassini division gap
    if (norm > 0.55 && norm < 0.62) {
      continue;
    }
    const opacity = (Math.sin(norm * Math.PI) * 0.75 + Math.sin(norm * 45) * 0.25) * 0.85;
    ctx.fillStyle = `rgba(234, 179, 8, ${Math.max(0, opacity)})`;
    ctx.fillRect(x, 0, 1, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function SolarSystemEnvironment({
  stage,
  progress,
  reducedMotion = false,
}: SolarSystemEnvironmentProps) {
  const earthRef = useRef<THREE.Mesh>(null);
  const earthCloudsRef = useRef<THREE.Mesh>(null);
  const badalPlanetRef = useRef<THREE.Mesh>(null);
  const badalCloudsRef = useRef<THREE.Mesh>(null);
  const spaceStationsRef = useRef<THREE.Group>(null);
  const hqCloudsRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Points>(null);
  const sunRef = useRef<THREE.Mesh>(null);
  const sunCoronaRef = useRef<THREE.Mesh>(null);
  const saturnRingsRef = useRef<THREE.Mesh>(null);
  const portalOuterRef = useRef<THREE.Mesh>(null);
  const portalInnerRef = useRef<THREE.Mesh>(null);
  const portalParticlesRef = useRef<THREE.Points>(null);

  // Load BADAL SAHU TECHWORKS emblem texture for HQ billboard
  const [techworksTex, setTechworksTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    loader.load(
      `${import.meta.env.BASE_URL}images/badal-sahu-techworks.jpg`,
      (tex) => {
        if (mounted) {
          tex.colorSpace = THREE.SRGBColorSpace;
          setTechworksTex(tex);
        } else {
          tex.dispose();
        }
      },
      undefined,
      () => {
        // Fallback silently if texture missing
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      techworksTex?.dispose();
    };
  }, [techworksTex]);

  // Launchpad exhaust smoke particles
  const smokeData = useMemo(() => {
    const rand = seededRandom(3003);
    const count = 160;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 0.6;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = rand() * 0.4;
      positions[i * 3 + 2] = Math.sin(a) * r;
      velocities[i * 3] = Math.cos(a) * (0.4 + rand() * 1.2);
      velocities[i * 3 + 1] = 0.2 + rand() * 0.6;
      velocities[i * 3 + 2] = Math.sin(a) * (0.4 + rand() * 1.2);
    }
    return { positions, velocities };
  }, []);

  // Planet meshes
  const mercuryRef = useRef<THREE.Mesh>(null);
  const venusRef = useRef<THREE.Mesh>(null);
  const marsRef = useRef<THREE.Mesh>(null);
  const jupiterRef = useRef<THREE.Mesh>(null);
  const saturnRef = useRef<THREE.Mesh>(null);
  const uranusRef = useRef<THREE.Mesh>(null);
  const neptuneRef = useRef<THREE.Mesh>(null);

  // Textures memoized + disposed on unmount
  const textures = useMemo(() => {
    return {
      sun: createPlanetTexture('sun'),
      earth: createPlanetTexture('earth'),
      clouds: createCloudsTexture(),
      badal: createPlanetTexture('badal'),
      mercury: createPlanetTexture('mercury'),
      venus: createPlanetTexture('venus'),
      mars: createPlanetTexture('mars'),
      jupiter: createPlanetTexture('jupiter'),
      saturn: createPlanetTexture('saturn'),
      saturnRings: createSaturnRingsTexture(),
      uranus: createPlanetTexture('uranus'),
      neptune: createPlanetTexture('neptune'),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  // Scene 4 Energy Portal vortex particles
  const portalParticleData = useMemo(() => {
    const rand = seededRandom(9009);
    const count = 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.2;
      const r = 3.2 + rand() * 3.4;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (rand() - 0.5) * 4.5;
    }
    return pos;
  }, []);

  // Asteroid belt particles between Mars and Jupiter
  const asteroidData = useMemo(() => {
    const rand = seededRandom(4004);
    const count = 450;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.15;
      const radius = 62 + (rand() - 0.5) * 8;
      const y = (rand() - 0.5) * 4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 45;
      scales[i] = rand() * 0.35 + 0.1;
    }
    return { positions, scales };
  }, []);

  // Deep space background starfield
  const starData = useMemo(() => {
    const rand = seededRandom(5005);
    const count = 2800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 260 + rand() * 100;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Star hues: mostly white with subtle cyan, yellow and blue-violet
      const hueChoice = rand();
      if (hueChoice < 0.7) {
        colors[i * 3] = 0.95;
        colors[i * 3 + 1] = 0.98;
        colors[i * 3 + 2] = 1.0;
      } else if (hueChoice < 0.85) {
        colors[i * 3] = 0.4;
        colors[i * 3 + 1] = 0.9;
        colors[i * 3 + 2] = 1.0; // cyan
      } else {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.85;
        colors[i * 3 + 2] = 0.5; // gold
      }
    }
    return { positions, colors };
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const time = state.clock.elapsedTime;

    // Earth rotation & clouds
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.05;
    if (earthCloudsRef.current) earthCloudsRef.current.rotation.y += delta * 0.075;

    // BADAL//001 destination rotation & clouds & orbiting space stations
    if (badalPlanetRef.current) badalPlanetRef.current.rotation.y += delta * 0.045;
    if (badalCloudsRef.current) badalCloudsRef.current.rotation.y += delta * 0.068;
    if (spaceStationsRef.current) {
      spaceStationsRef.current.rotation.y += delta * 0.14;
    }

    // Animated clouds around Badal Sahu Techworks HQ
    if (hqCloudsRef.current) {
      hqCloudsRef.current.children.forEach((c, idx) => {
        c.position.x = Math.sin(time * 0.25 + idx * 1.7) * 2.8;
      });
    }

    // Launch exhaust smoke plume during ignition / liftoff
    if (smokeRef.current) {
      const activeSmoke = stage === 'countdown' || (stage === 'travel' && progress < 0.2);
      smokeRef.current.visible = activeSmoke;
      if (activeSmoke) {
        const pos = smokeRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < pos.length / 3; i++) {
          pos[i * 3] += smokeData.velocities[i * 3] * delta * 1.8;
          pos[i * 3 + 1] += smokeData.velocities[i * 3 + 1] * delta * 1.2;
          pos[i * 3 + 2] += smokeData.velocities[i * 3 + 2] * delta * 1.8;
          if (pos[i * 3 + 1] > 1.6 || Math.hypot(pos[i * 3], pos[i * 3 + 2]) > 2.6) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * 0.35;
            pos[i * 3] = Math.cos(a) * r;
            pos[i * 3 + 1] = 0.05;
            pos[i * 3 + 2] = Math.sin(a) * r;
          }
        }
        smokeRef.current.geometry.attributes.position.needsUpdate = true;
      }
    }

    // Sun corona pulsation
    if (sunCoronaRef.current) {
      const scale = 1.05 + Math.sin(time * 3.0) * 0.025;
      sunCoronaRef.current.scale.set(scale, scale, scale);
    }

    // Solar system planets slow orbital motion
    if (mercuryRef.current) mercuryRef.current.rotation.y += delta * 0.12;
    if (venusRef.current) venusRef.current.rotation.y -= delta * 0.08;
    if (marsRef.current) marsRef.current.rotation.y += delta * 0.06;
    if (jupiterRef.current) jupiterRef.current.rotation.y += delta * 0.14;
    if (saturnRef.current) saturnRef.current.rotation.y += delta * 0.11;
    if (uranusRef.current) uranusRef.current.rotation.z += delta * 0.09;
    if (neptuneRef.current) neptuneRef.current.rotation.y += delta * 0.08;

    // Scene 4 Energy Portal rotation & shimmer
    if (portalOuterRef.current) portalOuterRef.current.rotation.z += delta * 0.65;
    if (portalInnerRef.current) portalInnerRef.current.rotation.z -= delta * 1.1;
    if (portalParticlesRef.current) portalParticlesRef.current.rotation.z += delta * 0.45;
  });

  // Calculate dynamic Earth placement relative to flight stage
  // Stage 1 (auth/checklist/countdown): Rocket sits on Earth launchpad.
  // Stage 2 (launch): Earth gradually recedes downwards and backward as rocket ascends.
  // Stage 3 (solar travel): Earth is seen in the distance among the planets.
  // Stage 4 (arrival): BADAL//001 planet dominates the view.

  const isPreLaunch = stage === 'auth' || stage === 'checklist' || stage === 'countdown';
  const isLaunching = stage === 'launch' || (stage === 'travel' && progress < 0.25);
  const showEarthBase = isPreLaunch || isLaunching;

  // Earth coordinates:
  // When pre-launch, Earth is right below rocket: rocket is at [0, 0, 0], Earth center is [0, -6.2, 0.4] with radius 6.0
  const earthY = isPreLaunch
    ? -6.05
    : isLaunching
    ? -6.05 - Math.min(60, progress * 160)
    : -85;
  const earthZ = isPreLaunch
    ? 0.2
    : isLaunching
    ? 0.2 + progress * 75
    : 45;
  // Earth shrinks naturally in perspective as it recedes, enhanced by subtle scale attenuation
  const earthScale = isPreLaunch ? 1 : isLaunching ? Math.max(0.55, 1 - progress * 1.4) : 0.7;

  return (
    <group>
      {/* 1. Deep Space Starfield */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starData.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[starData.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={1.4} vertexColors transparent opacity={0.92} sizeAttenuation={true} />
      </points>

      {/* 2. Central Sun (Luminous Star at [ -120, 25, -60 ]) */}
      <group position={[-110, 22, -60]}>
        {/* Core Sun Sphere */}
        <mesh ref={sunRef}>
          <sphereGeometry args={[14, 32, 32]} />
          <meshBasicMaterial map={textures.sun} />
        </mesh>
        {/* Animated Radiant Corona */}
        <mesh ref={sunCoronaRef}>
          <sphereGeometry args={[15.5, 32, 32]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
        {/* Distant Solar PointLight illuminating entire solar system */}
        <pointLight color="#fff7ed" intensity={4.5} distance={380} decay={1.2} />
      </group>

      {/* 3. EARTH & BADAL SAHU TECHWORKS HQ + LAUNCHPAD ENVIRONMENT */}
      <group position={[0, earthY, earthZ]} scale={[earthScale, earthScale, earthScale]}>
        {/* Earth Planet Sphere */}
        <mesh ref={earthRef} receiveShadow>
          <sphereGeometry args={[6.0, 64, 64]} />
          <meshStandardMaterial
            map={textures.earth}
            roughness={0.65}
            metalness={0.15}
          />
        </mesh>

        {/* Rotating Cloud Layer */}
        <mesh ref={earthCloudsRef}>
          <sphereGeometry args={[6.05, 64, 64]} />
          <meshStandardMaterial
            map={textures.clouds}
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Atmospheric Rayleigh Blue Scattering Glow */}
        <mesh>
          <sphereGeometry args={[6.14, 48, 48]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* BADAL SAHU TECHWORKS HEADQUARTERS & DEDICATED LAUNCHPAD */}
        {showEarthBase && (
          <group position={[0, 6.0, 0]}>
            {/* Hexagonal Gantry Launchpad Base */}
            <mesh position={[0, -0.05, 0]} receiveShadow>
              <cylinderGeometry args={[1.55, 1.95, 0.28, 6]} />
              <meshStandardMaterial color="#0f172a" metalness={0.88} roughness={0.28} />
            </mesh>
            {/* Glowing Pad Perimeter Ring */}
            <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.25, 1.45, 6]} />
              <meshBasicMaterial color="#00e5ff" transparent opacity={0.75} />
            </mesh>
            {/* Launch Guidance Pad Lights */}
            <pointLight position={[0, 0.45, 0]} color="#38bdf8" intensity={3.0} distance={9} />
            <pointLight position={[-1.2, 0.25, 0]} color="#10b981" intensity={2.0} distance={6} />
            <pointLight position={[1.2, 0.25, 0]} color="#10b981" intensity={2.0} distance={6} />

            {/* Launchpad Support Towers & Clamp Arms */}
            <mesh position={[-1.3, 0.9, -0.6]}>
              <boxGeometry args={[0.16, 1.9, 0.16]} />
              <meshStandardMaterial color="#334155" metalness={0.9} />
            </mesh>
            <mesh position={[1.3, 0.9, -0.6]}>
              <boxGeometry args={[0.16, 1.9, 0.16]} />
              <meshStandardMaterial color="#334155" metalness={0.9} />
            </mesh>
            {/* Service umbilical arm */}
            <mesh position={[-0.75, 1.35, -0.45]}>
              <boxGeometry args={[1.1, 0.08, 0.12]} />
              <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.8} />
            </mesh>

            {/* Connecting Skybridge from Techworks HQ to Launchpad */}
            <mesh position={[-1.9, 0.38, -0.35]}>
              <boxGeometry args={[1.5, 0.12, 0.42]} />
              <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[-1.9, 0.46, -0.35]}>
              <boxGeometry args={[1.45, 0.03, 0.08]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>

            {/* BADAL SAHU TECHWORKS FUTURISTIC HEADQUARTERS BUILDING */}
            <group position={[-2.95, 0, -0.45]}>
              {/* HQ Foundation Plaza */}
              <mesh position={[0, 0.05, 0]} receiveShadow>
                <boxGeometry args={[2.1, 0.16, 1.65]} />
                <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.3} />
              </mesh>
              {/* Main Futuristic Glass & Titanium Office Tower */}
              <mesh position={[0, 0.88, 0]} castShadow>
                <boxGeometry args={[1.55, 1.55, 1.1]} />
                <meshStandardMaterial color="#0b1528" metalness={0.92} roughness={0.14} />
              </mesh>
              {/* Illuminated Glass Curtain Bands */}
              {[0.4, 0.72, 1.04, 1.36].map((yPos, idx) => (
                <mesh key={idx} position={[0, yPos, 0]}>
                  <boxGeometry args={[1.58, 0.09, 1.13]} />
                  <meshStandardMaterial
                    color="#06b6d4"
                    emissive={idx % 2 === 0 ? '#06b6d4' : '#10b981'}
                    emissiveIntensity={1.4}
                  />
                </mesh>
              ))}
              {/* Wing Annex */}
              <mesh position={[-0.9, 0.45, 0.1]}>
                <boxGeometry args={[0.55, 0.85, 0.85]} />
                <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.2} />
              </mesh>
              {/* Rooftop Observatory Crown & Antenna Spire */}
              <mesh position={[0, 1.72, 0]}>
                <cylinderGeometry args={[0.35, 0.55, 0.22, 8]} />
                <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.8} metalness={0.8} />
              </mesh>
              <mesh position={[0, 2.08, 0]}>
                <cylinderGeometry args={[0.02, 0.05, 0.6, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.95} />
              </mesh>
              <pointLight position={[0, 2.4, 0]} color="#00e5ff" intensity={2.2} distance={8} />

              {/* Holographic BADAL SAHU TECHWORKS Logo Crest Panel */}
              {techworksTex && (
                <mesh position={[0, 1.12, 0.59]}>
                  <planeGeometry args={[0.85, 0.85]} />
                  <meshBasicMaterial map={techworksTex} transparent />
                </mesh>
              )}

              {/* Office Signage Display: BADAL SAHU TECHWORKS */}
              <group position={[0, 1.9, 0.62]}>
                <mesh position={[0, 0, -0.04]}>
                  <boxGeometry args={[2.15, 0.34, 0.06]} />
                  <meshStandardMaterial color="#020617" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, -0.01]}>
                  <boxGeometry args={[2.2, 0.38, 0.02]} />
                  <meshBasicMaterial color="#00e5ff" transparent opacity={0.35} />
                </mesh>
                <Text
                  fontSize={0.14}
                  color="#38bdf8"
                  anchorX="center"
                  anchorY="middle"
                  outlineWidth={0.008}
                  outlineColor="#000000"
                >
                  BADAL SAHU TECHWORKS
                </Text>
              </group>
            </group>

            {/* Launch Exhaust Smoke & Ignition Plume */}
            <points ref={smokeRef} visible={false} position={[0, 0.15, 0]}>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[smokeData.positions, 3]} />
              </bufferGeometry>
              <pointsMaterial
                size={0.42}
                color="#e2e8f0"
                transparent
                opacity={0.55}
                depthWrite={false}
              />
            </points>

            {/* Drifting Atmospheric Clouds around HQ */}
            <group ref={hqCloudsRef}>
              {[
                [-1.8, 2.3, -1.6],
                [1.6, 2.6, -1.8],
                [0.2, 3.0, -2.4],
              ].map((p, idx) => (
                <mesh key={idx} position={p as [number, number, number]} scale={[1.6, 0.45, 0.8]}>
                  <sphereGeometry args={[0.48, 12, 10]} />
                  <meshBasicMaterial color="#bae6fd" transparent opacity={0.16} depthWrite={false} />
                </mesh>
              ))}
            </group>
          </group>
        )}
      </group>

      {/* 4. RECOGNIZABLE SOLAR SYSTEM PLANETS (Arranged along the travel corridor) */}
      {/* Mercury: close to Sun */}
      <group position={[-85, 12, -45]} ref={mercuryRef}>
        <mesh>
          <sphereGeometry args={[1.4, 24, 24]} />
          <meshStandardMaterial map={textures.mercury} roughness={0.9} />
        </mesh>
      </group>

      {/* Venus: dense golden clouds */}
      <group position={[-55, 6, -30]} ref={venusRef}>
        <mesh>
          <sphereGeometry args={[2.5, 32, 32]} />
          <meshStandardMaterial map={textures.venus} roughness={0.4} />
        </mesh>
        {/* Toxic amber atmosphere glow */}
        <mesh>
          <sphereGeometry args={[2.58, 24, 24]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.2} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Mars: Red Planet with ice cap */}
      <group position={[-25, -2, -50]} ref={marsRef}>
        <mesh>
          <sphereGeometry args={[2.0, 32, 32]} />
          <meshStandardMaterial map={textures.mars} roughness={0.8} />
        </mesh>
      </group>

      {/* Asteroid Belt between Mars and Jupiter */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[asteroidData.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.65} color="#94a3b8" />
      </points>

      {/* Jupiter: Massive Banded Gas Giant */}
      <group position={[35, 15, -75]} ref={jupiterRef}>
        <mesh>
          <sphereGeometry args={[7.5, 48, 48]} />
          <meshStandardMaterial map={textures.jupiter} roughness={0.5} />
        </mesh>
      </group>

      {/* Saturn: Iconic Rings & Cream Atmosphere */}
      <group position={[70, 8, -95]} ref={saturnRef}>
        <mesh>
          <sphereGeometry args={[5.2, 40, 40]} />
          <meshStandardMaterial map={textures.saturn} roughness={0.45} />
        </mesh>
        {/* Saturn's Rings (Tilted concentric disk) */}
        <mesh ref={saturnRingsRef} rotation={[1.1, 0.4, -0.2]}>
          <ringGeometry args={[6.2, 11.5, 64]} />
          <meshStandardMaterial
            map={textures.saturnRings}
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
            roughness={0.6}
          />
        </mesh>
      </group>

      {/* Uranus: Cyan Ice Giant */}
      <group position={[95, -12, -115]} ref={uranusRef}>
        <mesh>
          <sphereGeometry args={[3.2, 32, 32]} />
          <meshStandardMaterial map={textures.uranus} roughness={0.35} />
        </mesh>
      </group>

      {/* Neptune: Deep Azure Ice Giant */}
      <group position={[115, -4, -135]} ref={neptuneRef}>
        <mesh>
          <sphereGeometry args={[3.0, 32, 32]} />
          <meshStandardMaterial map={textures.neptune} roughness={0.4} />
        </mesh>
      </group>

      {/* 5. SCENE 4 ENERGY PORTAL (Gateway before BADAL//001) */}
      <group position={[0, 0.7, -120]}>
        <mesh ref={portalOuterRef}>
          <torusGeometry args={[5.4, 0.16, 16, 72]} />
          <meshStandardMaterial
            color="#10b981"
            emissive="#10b981"
            emissiveIntensity={1.6}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
        <mesh ref={portalInnerRef}>
          <torusGeometry args={[4.4, 0.1, 14, 64]} />
          <meshBasicMaterial color="#76ff03" transparent opacity={0.85} />
        </mesh>
        <mesh>
          <ringGeometry args={[3.4, 4.35, 64]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <points ref={portalParticlesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[portalParticleData, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.22} color="#34d399" transparent opacity={0.85} />
        </points>
        <pointLight color="#10b981" intensity={5.5} distance={28} />
      </group>

      {/* 6. DESTINATION EXOPLANET: BADAL // 001 */}
      {/* Positioned ahead along the flight vector: Z = -140 */}
      <group position={[0, -2, -145]}>
        {/* Exoplanet Sphere */}
        <mesh ref={badalPlanetRef}>
          <sphereGeometry args={[16.0, 64, 64]} />
          <meshStandardMaterial
            map={textures.badal}
            roughness={0.55}
            metalness={0.2}
          />
        </mesh>

        {/* Atmospheric Clouds */}
        <mesh ref={badalCloudsRef}>
          <sphereGeometry args={[16.12, 64, 64]} />
          <meshStandardMaterial
            map={textures.clouds}
            transparent
            opacity={0.38}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Luminous Neon Blue & Green Dual Atmosphere Halos */}
        <mesh>
          <sphereGeometry args={[16.38, 48, 48]} />
          <meshBasicMaterial
            color="#06b6d4"
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[16.75, 48, 48]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Orbiting Space Stations & Orbital Ring Array */}
        <group ref={spaceStationsRef}>
          <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
            <torusGeometry args={[19.2, 0.045, 8, 96]} />
            <meshBasicMaterial color="#00e5ff" transparent opacity={0.28} />
          </mesh>
          {[
            [18.8, 4.5, 4.0],
            [-18.2, 5.2, -5.0],
            [4.5, 8.5, 17.5],
          ].map((pos, idx) => (
            <group key={idx} position={pos as [number, number, number]}>
              <mesh>
                <cylinderGeometry args={[0.25, 0.25, 1.1, 10]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh>
                <boxGeometry args={[2.2, 0.04, 0.48]} />
                <meshStandardMaterial color="#0284c7" emissive="#06b6d4" emissiveIntensity={0.6} metalness={0.85} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.55, 0.04, 8, 20]} />
                <meshBasicMaterial color="#10b981" />
              </mesh>
              <pointLight color="#00e5ff" intensity={1.8} distance={8} />
            </group>
          ))}
        </group>

        {/* BADAL TOWER Landmark Beacon Spire rising into the upper atmosphere */}
        <group position={[0, 15.9, 0]}>
          {/* Spire needle */}
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.04, 0.15, 0.9, 8]} />
            <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.2} />
          </mesh>
          {/* Summit Pulsing Navigation Beacon */}
          <pointLight position={[0, 0.9, 0]} color="#10b981" intensity={3.5} distance={25} />
        </group>
      </group>
    </group>
  );
}

export default SolarSystemEnvironment;
