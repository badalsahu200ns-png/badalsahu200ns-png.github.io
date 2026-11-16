import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SolarSystemEnvironmentProps {
  stage: string;
  progress: number; // 0 to 1
  reducedMotion?: boolean;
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
  const sunRef = useRef<THREE.Mesh>(null);
  const sunCoronaRef = useRef<THREE.Mesh>(null);
  const saturnRingsRef = useRef<THREE.Mesh>(null);

  // Planet meshes
  const mercuryRef = useRef<THREE.Mesh>(null);
  const venusRef = useRef<THREE.Mesh>(null);
  const marsRef = useRef<THREE.Mesh>(null);
  const jupiterRef = useRef<THREE.Mesh>(null);
  const saturnRef = useRef<THREE.Mesh>(null);
  const uranusRef = useRef<THREE.Mesh>(null);
  const neptuneRef = useRef<THREE.Mesh>(null);

  // Textures memoized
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

  // Asteroid belt particles between Mars and Jupiter
  const asteroidData = useMemo(() => {
    const count = 450;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
      const radius = 62 + (Math.random() - 0.5) * 8;
      const y = (Math.random() - 0.5) * 4;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 45;
      scales[i] = Math.random() * 0.35 + 0.1;
    }
    return { positions, scales };
  }, []);

  // Deep space background starfield
  const starData = useMemo(() => {
    const count = 2800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 260 + Math.random() * 100;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Star hues: mostly white with subtle cyan, yellow and blue-violet
      const hueChoice = Math.random();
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

    // BADAL//001 destination rotation & clouds
    if (badalPlanetRef.current) badalPlanetRef.current.rotation.y += delta * 0.035;
    if (badalCloudsRef.current) badalCloudsRef.current.rotation.y += delta * 0.055;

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
  });

  // Calculate dynamic Earth placement relative to flight stage
  // Stage 1 (auth/checklist/countdown): Rocket sits on Earth launchpad.
  // Stage 2 (launch): Earth gradually recedes downwards and backward as rocket ascends.
  // Stage 3 (solar travel): Earth is seen in the distance among the planets.
  // Stage 4 (arrival): BADAL//001 planet dominates the view.

  const isPreLaunch = stage === 'auth' || stage === 'checklist' || stage === 'countdown';
  const isLaunching = stage === 'launch' || stage === 'travel' && progress < 0.25;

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

      {/* 3. EARTH & LAUNCHPAD ENVIRONMENT */}
      <group position={[0, earthY, earthZ]}>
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

        {/* Launchpad Platform on the surface of Earth (only visible during launch sequence) */}
        {isPreLaunch && (
          <group position={[0, 6.0, 0]}>
            {/* Hexagonal Gantry Base */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[1.4, 1.8, 0.25, 6]} />
              <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.3} />
            </mesh>
            {/* Launch Guidance Pad Lights */}
            <pointLight position={[0, 0.4, 0]} color="#38bdf8" intensity={2.5} distance={8} />
            <pointLight position={[-1.2, 0.2, 0]} color="#10b981" intensity={1.5} distance={5} />
            <pointLight position={[1.2, 0.2, 0]} color="#10b981" intensity={1.5} distance={5} />

            {/* Launchpad Support Towers */}
            <mesh position={[-1.3, 0.8, -0.6]}>
              <boxGeometry args={[0.15, 1.8, 0.15]} />
              <meshStandardMaterial color="#334155" metalness={0.9} />
            </mesh>
            <mesh position={[1.3, 0.8, -0.6]}>
              <boxGeometry args={[0.15, 1.8, 0.15]} />
              <meshStandardMaterial color="#334155" metalness={0.9} />
            </mesh>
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

      {/* 5. DESTINATION EXOPLANET: BADAL // 001 */}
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

        {/* Luminous Turquoise/Cyan Rayleigh Atmosphere Halo */}
        <mesh>
          <sphereGeometry args={[16.35, 48, 48]} />
          <meshBasicMaterial
            color="#06b6d4"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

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
