import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { getAsphaltRoadTexture } from '../textures/pbrTextures';

interface HighwayEnvProps {
  travelProgress: number;
  reducedMotion?: boolean;
}

/**
 * 04 PROJECTS — AUTONOMOUS AI TECHNOLOGY MEGA-HIGHWAY
 * Realistic 3D Autonomous Expressway & AI Tech Campus
 * - 4-lane smart cyber highway with asphalt texture & reflective lane markers
 * - Flanked by massive glowing quantum AI data towers & server monoliths
 * - 4 Project Milestone Stations with 3D architectural pavilions
 * - 3D cyber trees with illuminated foliage along road margins
 * - Highway overhead signage gantries and street lighting poles
 */
export function AutonomousHighwayEnvironment3D({ travelProgress, reducedMotion = false }: HighwayEnvProps) {
  const groupRef = useRef<THREE.Group>(null);
  const dataParticlesRef = useRef<THREE.Points>(null);

  const roadTexture = useMemo(() => getAsphaltRoadTexture(), []);

  // 4 Featured Project Destination Tech Hubs along the highway
  const projectHubs = useMemo(() => [
    {
      x: -16,
      z: -32,
      w: 12,
      h: 14,
      title: 'AUTONOMOUS AI AGENTS',
      subtitle: 'Gemini Multi-Agent System & Workflows',
      color: '#a855f7',
    },
    {
      x: 16,
      z: -72,
      w: 14,
      h: 16,
      title: 'ENTERPRISE GEMINI RAG',
      subtitle: 'Vector Search & Knowledge Graph Engine',
      color: '#00e5ff',
    },
    {
      x: -16,
      z: -112,
      w: 13,
      h: 15,
      title: 'PETABYTE BIGQUERY ENGINE',
      subtitle: 'GCP Analytics, Dataform & Pipelines',
      color: '#38bdf8',
    },
    {
      x: 16,
      z: -152,
      w: 15,
      h: 18,
      title: 'MULTIMODAL VISION AI',
      subtitle: 'Real-time Video & Image Intelligence',
      color: '#10b981',
    },
  ], []);

  // 3D Cyber Trees along highway shoulders
  const cyberTrees = useMemo(() => {
    const list: Array<{ x: number; z: number; scale: number }> = [];
    for (let z = -6; z > -180; z -= 14) {
      list.push({ x: -7.8, z, scale: 0.9 + ((Math.abs(z) * 3) % 4) * 0.1 });
      list.push({ x: 7.8, z: z - 7, scale: 0.9 + ((Math.abs(z) * 5) % 4) * 0.1 });
    }
    return list;
  }, []);

  // Highway Overhead Signage Gantries
  const gantries = useMemo(() => [-45, -95, -145], []);

  // Roadside Lighting Poles
  const lightPoles = useMemo(() => {
    const list: number[] = [];
    for (let z = -10; z > -180; z -= 25) {
      list.push(z);
    }
    return list;
  }, []);

  // High-speed digital telemetry particles streaming along the road
  const dataParticles = useMemo(() => {
    const count = 300;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const f1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const f2 = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const f3 = (Math.sin(i * 45.164) * 43758.5453) % 1;
      positions[i * 3] = (Math.abs(f1) - 0.5) * 12;
      positions[i * 3 + 1] = 0.2 + Math.abs(f2) * 2.5;
      positions[i * 3 + 2] = -Math.abs(f3) * 180;
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    if (!reducedMotion && dataParticlesRef.current) {
      const positions = dataParticlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3 + 2] += delta * 35;
        if (positions[i * 3 + 2] > 10) {
          positions[i * 3 + 2] = -180;
        }
      }
      dataParticlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // PBR Materials
  const serverMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#090d16',
    metalness: 0.9,
    roughness: 0.2,
  }), []);

  const barrierMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#334155',
    metalness: 0.85,
    roughness: 0.2,
  }), []);

  const gantryMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    metalness: 0.9,
    roughness: 0.25,
  }), []);

  const cyberTrunkMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.9,
    roughness: 0.3,
  }), []);

  const cyberFoliageMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00e5ff',
    emissive: '#0891b2',
    emissiveIntensity: 0.6,
    metalness: 0.7,
    roughness: 0.2,
  }), []);

  const purpleGlowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#a855f7' }), []);

  const zShift = travelProgress * 110;

  return (
    <group ref={groupRef} position={[0, 0, zShift]}>
      {/* ================= 1. 4-LANE SMART AUTONOMOUS HIGHWAY ================= */}
      {/* Center Asphalt Road Surface */}
      <mesh position={[0, -0.01, -90]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 200]} />
        <meshStandardMaterial map={roadTexture} roughness={0.65} metalness={0.25} />
      </mesh>

      {/* Safety Crash Barriers along shoulders */}
      <mesh position={[-5.3, 0.4, -90]} material={barrierMat} receiveShadow>
        <boxGeometry args={[0.3, 0.7, 200]} />
      </mesh>
      <mesh position={[5.3, 0.4, -90]} material={barrierMat} receiveShadow>
        <boxGeometry args={[0.3, 0.7, 200]} />
      </mesh>

      {/* Glowing Shoulder Neon Guide Rails */}
      <mesh position={[-5.1, 0.76, -90]} material={purpleGlowMat}>
        <boxGeometry args={[0.05, 0.05, 200]} />
      </mesh>
      <mesh position={[5.1, 0.76, -90]} material={purpleGlowMat}>
        <boxGeometry args={[0.05, 0.05, 200]} />
      </mesh>

      {/* Ground Surrounding Plateau */}
      <mesh position={[0, -0.05, -90]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[90, 200]} />
        <meshStandardMaterial color="#060b13" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* ================= 2. 3D CYBER TREES ================= */}
      {cyberTrees.map((t, idx) => (
        <group key={idx} position={[t.x, 0, t.z]} scale={[t.scale, t.scale, t.scale]}>
          <mesh position={[0, 1.2, 0]} material={cyberTrunkMat}>
            <cylinderGeometry args={[0.15, 0.22, 2.4, 8]} />
          </mesh>
          <mesh position={[0, 2.6, 0]} material={cyberFoliageMat}>
            <octahedronGeometry args={[1.1, 0]} />
          </mesh>
          <mesh position={[0, 3.6, 0]} material={cyberFoliageMat}>
            <octahedronGeometry args={[0.7, 0]} />
          </mesh>
        </group>
      ))}

      {/* ================= 3. OVERHEAD HIGHWAY GANTRIES ================= */}
      {gantries.map((z, idx) => (
        <group key={idx} position={[0, 0, z]}>
          {/* Support Columns */}
          <mesh position={[-5.8, 3.2, 0]} material={gantryMat}>
            <cylinderGeometry args={[0.18, 0.22, 6.4, 12]} />
          </mesh>
          <mesh position={[5.8, 3.2, 0]} material={gantryMat}>
            <cylinderGeometry args={[0.18, 0.22, 6.4, 12]} />
          </mesh>
          {/* Overhead Truss Beam */}
          <mesh position={[0, 6.2, 0]} material={gantryMat}>
            <boxGeometry args={[12.2, 0.8, 0.8]} />
          </mesh>
          {/* Digital Message Board */}
          <mesh position={[0, 6.2, 0.42]} material={serverMat}>
            <boxGeometry args={[9.5, 0.65, 0.08]} />
          </mesh>
          <Text
            position={[0, 6.2, 0.48]}
            fontSize={0.34}
            color="#00e5ff"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.03}
            outlineColor="#0891b2"
          >
            {idx === 0
              ? 'AUTONOMOUS AI HIGHWAY // SPEED 120 KM/H // ALL SENSORS NOMINAL'
              : idx === 1
              ? 'SECTOR 04 // GEMINI MULTI-AGENT ARCHITECTURE AHEAD'
              : 'APPROACHING FEATURED AI REPOSITORIES & ENTERPRISE PRODUCTION'}
          </Text>
        </group>
      ))}

      {/* ================= 4. STREET LIGHTING POLES ================= */}
      {lightPoles.map((z, idx) => (
        <group key={idx}>
          <group position={[-5.8, 0, z]}>
            <mesh position={[0, 3.0, 0]} material={gantryMat}>
              <cylinderGeometry args={[0.08, 0.12, 6.0, 8]} />
            </mesh>
            <mesh position={[0.6, 5.9, 0]} material={gantryMat}>
              <boxGeometry args={[1.2, 0.08, 0.15]} />
            </mesh>
            <pointLight position={[1.0, 5.7, 0]} color="#38bdf8" intensity={3.5} distance={14} />
          </group>
          <group position={[5.8, 0, z]}>
            <mesh position={[0, 3.0, 0]} material={gantryMat}>
              <cylinderGeometry args={[0.08, 0.12, 6.0, 8]} />
            </mesh>
            <mesh position={[-0.6, 5.9, 0]} material={gantryMat}>
              <boxGeometry args={[1.2, 0.08, 0.15]} />
            </mesh>
            <pointLight position={[-1.0, 5.7, 0]} color="#38bdf8" intensity={3.5} distance={14} />
          </group>
        </group>
      ))}

      {/* ================= 5. 4 FEATURED PROJECT DATA TOWERS ================= */}
      {projectHubs.map((h, idx) => (
        <group key={idx} position={[h.x, 0, h.z]}>
          {/* Main Monolithic Server Tower */}
          <mesh position={[0, h.h / 2, 0]} material={serverMat} castShadow receiveShadow>
            <boxGeometry args={[h.w, h.h, 12]} />
          </mesh>

          {/* Pulsating Glowing Edge Beams */}
          <mesh position={[h.x > 0 ? -h.w / 2 : h.w / 2, h.h / 2, 0]}>
            <boxGeometry args={[0.2, h.h, 12]} />
            <meshStandardMaterial
              color={h.color}
              emissive={h.color}
              emissiveIntensity={0.8}
              roughness={0.2}
              metalness={0.8}
            />
          </mesh>

          {/* Holographic Station Billboard */}
          <group position={[h.x > 0 ? -h.w / 2 - 2.5 : h.w / 2 + 2.5, h.h - 2, 0]} rotation={[0, h.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
            <Text
              fontSize={1.2}
              color={h.color}
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.06}
              outlineColor="#000000"
            >
              {h.title}
            </Text>
            <Text
              position={[0, -0.9, 0]}
              fontSize={0.46}
              color="#e2e8f0"
              anchorX="center"
              anchorY="middle"
            >
              {h.subtitle}
            </Text>
          </group>
        </group>
      ))}

      {/* ================= 6. STREAMING DATA PARTICLES ================= */}
      <points ref={dataParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[dataParticles, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.18}
          color="#00e5ff"
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* ================= 7. ARRIVAL GATEWAY ================= */}
      <group position={[0, 0, -170]}>
        <mesh position={[-6.5, 5, 0]} material={gantryMat}>
          <boxGeometry args={[1.4, 10, 1.4]} />
        </mesh>
        <mesh position={[6.5, 5, 0]} material={gantryMat}>
          <boxGeometry args={[1.4, 10, 1.4]} />
        </mesh>
        <mesh position={[0, 9.8, 0]} material={gantryMat}>
          <boxGeometry args={[14.4, 1.4, 1.6]} />
        </mesh>
        <Text
          position={[0, 9.8, 0.9]}
          fontSize={0.75}
          color="#a855f7"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.05}
          outlineColor="#6b21a8"
        >
          PROJECTS DATASTATION // SECTOR 04 REACHED
        </Text>
      </group>
    </group>
  );
}
