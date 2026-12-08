import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface BadalTowerAndWorldProps {
  landingProgress: number; // 0 (start descent) to 1.0 (touched down)
  worldActive: boolean;
  reducedMotion?: boolean;
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function BadalTowerAndWorld({
  landingProgress,
  worldActive,
  reducedMotion = false,
}: BadalTowerAndWorldProps) {
  const worldGroupRef = useRef<THREE.Group>(null);
  const towerRef = useRef<THREE.Group>(null);
  const floatingRingRef = useRef<THREE.Mesh>(null);
  const skyCityGroupRef = useRef<THREE.Group>(null);
  const oceanWavesRef = useRef<THREE.Mesh>(null);
  const trafficRef = useRef<THREE.Points>(null);
  const landingPadLightRef = useRef<THREE.PointLight>(null);
  const guidanceBeaconsRef = useRef<THREE.Group>(null);

  // Instanced skyscrapers for Central Megacity
  const buildingData = useMemo(() => {
    const rand = seededRandom(1001);
    const count = 75;
    const positions: [number, number, number][] = [];
    const scales: [number, number, number][] = [];
    const colors: string[] = [];

    const cityPalettes = ['#0f172a', '#1e293b', '#0369a1', '#065f46', '#1e1b4b', '#0d9488'];

    for (let i = 0; i < count; i++) {
      // Clustered around center, avoiding Badal Tower's footprint at [0, 0]
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const radius = 8 + rand() * 26;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const height = 4 + rand() * 12;
      const width = 1.2 + rand() * 1.8;
      const depth = 1.2 + rand() * 1.8;

      positions.push([x, height / 2, z]);
      scales.push([width, height, depth]);
      colors.push(cityPalettes[i % cityPalettes.length]);
    }
    return { positions, scales, colors };
  }, []);

  // Floating platforms for Sky City
  const skyPlatforms = useMemo(() => {
    return [
      { pos: [-18, 16, -10], radius: 4.5, speed: 0.12 },
      { pos: [20, 18, -12], radius: 5.2, speed: -0.1 },
      { pos: [-12, 22, 16], radius: 3.8, speed: 0.15 },
      { pos: [15, 20, 14], radius: 4.0, speed: -0.14 },
    ];
  }, []);

  // Moving light traffic stream on smart highways
  const trafficData = useMemo(() => {
    const rand = seededRandom(2002);
    const count = 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const r = 7 + rand() * 22;
      pos[i * 3] = Math.cos(angle) * r;
      pos[i * 3 + 1] = 0.3 + (i % 3) * 0.8; // Elevated highway levels
      pos[i * 3 + 2] = Math.sin(angle) * r;
    }
    return pos;
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const time = state.clock.elapsedTime;
    const activeMultiplier = worldActive ? 1.3 : 1.0;

    // Levitation rotation of Badal Tower magnetic structural ring
    if (floatingRingRef.current) {
      floatingRingRef.current.rotation.y += delta * 0.45;
      floatingRingRef.current.position.y = 8.5 + Math.sin(time * 1.8) * 0.25;
    }

    // Sky City platforms gentle buoyancy + continuous orbital rotation when worldActive
    if (skyCityGroupRef.current) {
      skyCityGroupRef.current.rotation.y += delta * (worldActive ? 0.05 : 0.015);
      skyCityGroupRef.current.children.forEach((child, idx) => {
        child.position.y += Math.sin(time * 1.5 + idx) * 0.003;
      });
    }

    // Continuous world rotation of outer city atmosphere & rings
    if (worldGroupRef.current && worldActive) {
      worldGroupRef.current.rotation.y = Math.sin(time * 0.08) * 0.18;
    }

    // Ocean surface subtle pulsation
    if (oceanWavesRef.current) {
      oceanWavesRef.current.rotation.z += delta * 0.015;
    }

    // Moving highway traffic
    if (trafficRef.current) {
      trafficRef.current.rotation.y += delta * 0.08 * activeMultiplier;
    }

    // Guidance beacons strobe
    if (guidanceBeaconsRef.current) {
      const strobe = Math.sin(time * 8.0) > 0 ? 1 : 0.2;
      guidanceBeaconsRef.current.children.forEach((b) => {
        if ((b as THREE.Mesh).material) {
          ((b as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = strobe;
        }
      });
    }

    // Landing pad automated lighting intensification as rocket approaches
    if (landingPadLightRef.current) {
      const pulse = 1.0 + Math.sin(time * 10) * 0.2;
      landingPadLightRef.current.intensity = (2.0 + landingProgress * 4.0) * pulse;
    }
  });

  // Materials
  const towerMetal = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.95,
    roughness: 0.15,
  }), []);

  const towerGlass = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    transparent: true,
    opacity: 0.7,
    roughness: 0.05,
    metalness: 0.2,
    transmission: 0.6,
  }), []);

  const towerGlow = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00e5ff',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  }), []);

  const padMetal = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    metalness: 0.88,
    roughness: 0.28,
  }), []);

  const oceanMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0284c7',
    metalness: 0.85,
    roughness: 0.1,
    transparent: true,
    opacity: 0.88,
  }), []);

  const greenTechMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#059669',
    metalness: 0.4,
    roughness: 0.5,
  }), []);

  useEffect(() => {
    return () => {
      towerMetal.dispose();
      towerGlass.dispose();
      towerGlow.dispose();
      padMetal.dispose();
      oceanMaterial.dispose();
      greenTechMaterial.dispose();
    };
  }, [towerMetal, towerGlass, towerGlow, padMetal, oceanMaterial, greenTechMaterial]);

  return (
    <group ref={worldGroupRef} position={[0, -2, -145]}>
      
      {/* 1. TURQUOISE OCEANIC BASIN & COASTLINE */}
      <mesh
        ref={oceanWavesRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.2, 0]}
        receiveShadow
      >
        <planeGeometry args={[160, 160, 32, 32]} />
        <primitive object={oceanMaterial} attach="material" />
      </mesh>

      {/* Bioluminescent Underwater Oceanic Research City Domes */}
      <group position={[-25, -0.1, 15]}>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[2.8, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.6} wireframe />
        </mesh>
        <pointLight position={[0, 0.8, 0]} color="#22d3ee" intensity={2.5} distance={15} />
      </group>

      {/* 2. CENTRAL MEGACITY DISTRICT (Instanced Geometric Skyscrapers) */}
      <group>
        {buildingData.positions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh>
              <boxGeometry args={buildingData.scales[idx]} />
              <meshStandardMaterial
                color={buildingData.colors[idx]}
                metalness={0.88}
                roughness={0.22}
              />
            </mesh>
            {/* Illuminated window bands */}
            <mesh position={[0, 0, 0]} scale={[1.005, 0.9, 1.005]}>
              <boxGeometry args={buildingData.scales[idx]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? '#38bdf8' : '#34d399'}
                transparent
                opacity={0.25}
                wireframe
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. SMART HIGHWAYS & ELEVATED TRAFFIC CORRIDORS */}
      {/* Outer circular maglev ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0]}>
        <ringGeometry args={[12, 12.4, 64]} />
        <meshBasicMaterial color="#00e5ff" transparent opacity={0.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.2, 0]}>
        <ringGeometry args={[18, 18.3, 64]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.35} />
      </mesh>

      {/* Animated Light Traffic Flow */}
      <points ref={trafficRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[trafficData, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.35} color="#38bdf8" transparent opacity={0.9} />
      </points>

      {/* 4. AEROSPACE DISTRICT (Launchpads, Gantry Arrays & Radar Dishes) */}
      <group position={[24, 0, -18]}>
        {/* Launchpad Hex Base */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[4.5, 5.0, 0.4, 6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.3} />
        </mesh>
        {/* Secondary Gantry Towers */}
        <mesh position={[-2.5, 2.5, 0]}>
          <boxGeometry args={[0.3, 5.0, 0.3]} />
          <meshStandardMaterial color="#475569" metalness={0.9} />
        </mesh>
        <mesh position={[2.5, 2.5, 0]}>
          <boxGeometry args={[0.3, 5.0, 0.3]} />
          <meshStandardMaterial color="#475569" metalness={0.9} />
        </mesh>
        {/* Radar Array Dish */}
        <mesh position={[0, 4.0, -3]} rotation={[0.4, 0, 0]}>
          <coneGeometry args={[1.5, 0.8, 16, 1, true]} />
          <meshStandardMaterial color="#0ea5e9" metalness={0.8} />
        </mesh>
        <pointLight position={[0, 1.5, 0]} color="#38bdf8" intensity={2.0} distance={12} />
      </group>

      {/* 5. GREEN TECHNOLOGY DISTRICT (Terraced Bio-Domes & Wind Energy) */}
      <group position={[-22, 0, -20]}>
        {/* Bio-Dome 1 */}
        <mesh position={[0, 1.0, 0]}>
          <sphereGeometry args={[3.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <primitive object={greenTechMaterial} attach="material" />
        </mesh>
        {/* Bio-Dome Glass Hex Truss */}
        <mesh position={[0, 1.05, 0]}>
          <sphereGeometry args={[3.25, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshBasicMaterial color="#34d399" wireframe transparent opacity={0.4} />
        </mesh>
        {/* Vertical wind turbines */}
        <mesh position={[4, 2.5, 2]}>
          <cylinderGeometry args={[0.08, 0.12, 5, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} />
        </mesh>
      </group>

      {/* 6. SKY CITY DISTRICT (Floating Residential Hubs & Observation Balloons) */}
      <group ref={skyCityGroupRef}>
        {skyPlatforms.map((plat, idx) => (
          <group key={idx} position={plat.pos as [number, number, number]}>
            {/* Suspended Disk Base */}
            <mesh position={[0, -0.3, 0]}>
              <cylinderGeometry args={[plat.radius, plat.radius * 0.6, 0.6, 16]} />
              <meshStandardMaterial color="#0f172a" metalness={0.92} roughness={0.2} />
            </mesh>
            {/* Sky city residential spire */}
            <mesh position={[0, 1.5, 0]}>
              <cylinderGeometry args={[0.2, 0.8, 3.0, 8]} />
              <meshStandardMaterial color="#38bdf8" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Anti-gravity blue energy emitter below platform */}
            <pointLight position={[0, -0.8, 0]} color="#00e5ff" intensity={2.2} distance={8} />
          </group>
        ))}
      </group>

      {/* 7. BADAL TOWER — GLOBAL TECHNOLOGY & SPACE COMMAND (The Dominant Mega-Spire) */}
      <group ref={towerRef} position={[0, 0, 0]}>
        
        {/* Foundation Megastructure Base */}
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[2.8, 4.2, 3.0, 8]} />
          <primitive object={towerMetal} attach="material" />
        </mesh>

        {/* Central Primary Spire (Soaring to height 24.0, representing 1,200m) */}
        <mesh position={[0, 12.0, 0]}>
          <cylinderGeometry args={[0.45, 2.2, 21.0, 8]} />
          <primitive object={towerMetal} attach="material" />
        </mesh>

        {/* Crystalline Glass Elevator Core Conduits */}
        <mesh position={[0, 11.5, 0]}>
          <cylinderGeometry args={[0.6, 1.9, 19.5, 8]} />
          <primitive object={towerGlass} attach="material" />
        </mesh>

        {/* Flanking Supporting Pylon Columns */}
        <group>
          {[-1, 1].map((x) =>
            [-1, 1].map((z) => (
              <mesh key={`${x}-${z}`} position={[x * 1.8, 7.5, z * 1.8]}>
                <cylinderGeometry args={[0.15, 0.45, 14.0, 6]} />
                <primitive object={towerMetal} attach="material" />
              </mesh>
            ))
          )}
        </group>

        {/* Structural Sky Bridges linking the towers */}
        <mesh position={[0, 6.0, 0]}>
          <boxGeometry args={[4.4, 0.35, 4.4]} />
          <primitive object={towerMetal} attach="material" />
        </mesh>
        <mesh position={[0, 11.0, 0]}>
          <boxGeometry args={[3.2, 0.3, 3.2]} />
          <primitive object={towerMetal} attach="material" />
        </mesh>
        <mesh position={[0, 16.0, 0]}>
          <boxGeometry args={[2.2, 0.25, 2.2]} />
          <primitive object={towerMetal} attach="material" />
        </mesh>

        {/* Floating Levitating Magnetic Ring encircling mid-tier */}
        <mesh ref={floatingRingRef} position={[0, 8.5, 0]} rotation={[0.1, 0, 0]}>
          <torusGeometry args={[3.8, 0.18, 16, 48]} />
          <primitive object={towerGlow} attach="material" />
        </mesh>

        {/* Spire Crown & Rooftop Observation Dome */}
        <mesh position={[0, 23.2, 0]}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <primitive object={towerGlass} attach="material" />
        </mesh>
        {/* Sovereign Command Beacon */}
        <mesh position={[0, 24.5, 0]}>
          <coneGeometry args={[0.12, 2.0, 8]} />
          <meshBasicMaterial color="#00e5ff" />
        </mesh>
        <pointLight position={[0, 25.5, 0]} color="#10b981" intensity={4.5} distance={35} />

        {/* 8. DEDICATED ROCKET LANDING PLATFORM (Connected at Level ~7.5) */}
        {/* Cantilevered Landing Runway Platform extending toward +Z */}
        <group position={[0, 7.5, 2.4]}>
          
          {/* Heavy Structural Cantilever Trusses attaching to Tower */}
          <mesh position={[0, -0.4, -0.8]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[2.8, 0.35, 2.2]} />
            <primitive object={towerMetal} attach="material" />
          </mesh>

          {/* Primary Landing Deck (Runway surface) */}
          <mesh position={[0, 0, 1.2]}>
            <boxGeometry args={[4.2, 0.25, 5.2]} />
            <primitive object={padMetal} attach="material" />
          </mesh>

          {/* Landing Runway Guidance Marking (Glowing Cyan strip) */}
          <mesh position={[0, 0.13, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.25, 4.4]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>

          {/* Central Landing Target Ring */}
          <mesh position={[0, 0.14, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.15, 32]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          <mesh position={[0, 0.14, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.4, 0.55, 32]} />
            <meshBasicMaterial color="#00e5ff" />
          </mesh>

          {/* Platform Edge Guidance Strobe Beacons (Flashing amber/cyan) */}
          <group ref={guidanceBeaconsRef}>
            {[-2.0, 2.0].map((x) =>
              [-0.8, 0.8, 2.4, 3.6].map((z) => (
                <mesh key={`${x}-${z}`} position={[x, 0.25, z]}>
                  <cylinderGeometry args={[0.06, 0.08, 0.2, 8]} />
                  <meshBasicMaterial color="#38bdf8" />
                </mesh>
              ))
            )}
          </group>

          {/* Automated Landing Platform Floodlight */}
          <pointLight
            ref={landingPadLightRef}
            position={[0, 1.8, 1.6]}
            color="#00e5ff"
            intensity={3.5}
            distance={14}
          />

          {/* Platform Touchdown Contact Markers */}
          <mesh position={[-0.7, 0.14, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0.7, 0.14, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[-0.7, 0.14, 2.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[0.7, 0.14, 2.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>

          {/* BADAL COMMAND DECK Label on Platform */}
          <group position={[0, 0.14, 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <Text
              fontSize={0.24}
              color="#38bdf8"
              anchorX="center"
              anchorY="middle"
              font={undefined}
            >
              BADAL TOWER // LANDING DECK ALPHA
            </Text>
          </group>

        </group>

      </group>

      {/* Ambient Lighting for the World */}
      <ambientLight intensity={0.4} color="#0c4a6e" />
      <directionalLight position={[20, 30, 20]} intensity={1.8} color="#f8fafc" />
      <pointLight position={[0, 12, 0]} color="#0284c7" intensity={3.5} distance={45} />
    </group>
  );
}

export default BadalTowerAndWorld;
