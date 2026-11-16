import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { getAsphaltRoadTexture } from '../textures/pbrTextures';

interface CampusEnvProps {
  travelProgress: number;
  reducedMotion?: boolean;
}

/**
 * 05 EDUCATION — EDUCATIONAL TECHNOLOGY UNIVERSITY CAMPUS
 * Realistic 3D University Technology Campus
 * - Paved transit avenue with asphalt road and stone sidewalks
 * - Realistic 3D campus trees with wooden trunks & lush foliage
 * - Architectural academic halls & modern glass library towers
 * - Milestone academic gates: Amity MCA, IMIS PGDM, Utkal B.Com
 * - Solar lighting posts, manicured green lawns, and campus ambient atmosphere
 */
export function EducationalCampusEnvironment3D({ travelProgress, reducedMotion = false }: CampusEnvProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<THREE.Group>(null);

  const roadTexture = useMemo(() => getAsphaltRoadTexture(), []);

  // Academic Milestone Campus Buildings
  const academicHalls = useMemo(() => [
    {
      x: -16,
      z: -30,
      w: 12,
      h: 9,
      d: 14,
      title: 'AMITY UNIVERSITY',
      subtitle: 'FACULTY OF ADVANCED COMPUTING // MCA',
      color: '#0284c7',
    },
    {
      x: 16,
      z: -70,
      w: 14,
      h: 11,
      d: 16,
      title: 'IMIS BHUBANESWAR',
      subtitle: 'CENTER FOR MANAGEMENT STUDIES // PGDM',
      color: '#0369a1',
    },
    {
      x: -16,
      z: -110,
      w: 12,
      h: 8,
      d: 14,
      title: 'UTKAL UNIVERSITY',
      subtitle: 'SCHOOL OF COMMERCE & ANALYTICS // B.COM',
      color: '#0ea5e9',
    },
    {
      x: 16,
      z: -150,
      w: 16,
      h: 14,
      d: 18,
      title: 'ACADEMIC ARCHIVE',
      subtitle: 'CENTRAL DIGITAL LIBRARY & RESEARCH DOME',
      color: '#38bdf8',
    },
  ], []);

  // 3D Campus Trees along both sides of the transit avenue
  const trees = useMemo(() => {
    const list: Array<{ x: number; z: number; scale: number }> = [];
    for (let z = -5; z > -180; z -= 12) {
      list.push({ x: -7.5, z, scale: 0.85 + ((Math.abs(z) * 3) % 4) * 0.1 });
      list.push({ x: 7.5, z: z - 6, scale: 0.85 + ((Math.abs(z) * 5) % 4) * 0.1 });
      // Background groves
      list.push({ x: -25, z: z - 3, scale: 1.1 });
      list.push({ x: 25, z: z - 9, scale: 1.1 });
    }
    return list;
  }, []);

  // Campus Solar Street Lamps
  const lampPosts = useMemo(() => {
    const list: number[] = [];
    for (let z = -8; z > -180; z -= 24) {
      list.push(z);
    }
    return list;
  }, []);

  useFrame((state) => {
    if (!reducedMotion && leavesRef.current) {
      // Gentle wind rustling trees
      leavesRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.03;
    }
  });

  // PBR Materials
  const lawnMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#15803d',
    roughness: 0.9,
    metalness: 0.05,
  }), []);

  const sidewalkMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    roughness: 0.8,
    metalness: 0.15,
  }), []);

  const stoneBuildingMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.4,
    metalness: 0.6,
  }), []);

  const glassWindowMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.4,
    roughness: 0.1,
    metalness: 0.9,
  }), []);

  const trunkMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#78350f',
    roughness: 0.95,
  }), []);

  const foliageMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#16a34a',
    roughness: 0.85,
    metalness: 0.05,
  }), []);

  const lampMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#64748b',
    metalness: 0.9,
    roughness: 0.2,
  }), []);

  const zShift = travelProgress * 110;

  return (
    <group ref={groupRef} position={[0, 0, zShift]}>
      {/* ================= 1. CAMPUS ROADS & SIDEWALKS ================= */}
      {/* Center Asphalt Transit Avenue */}
      <mesh position={[0, -0.01, -90]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 200]} />
        <meshStandardMaterial map={roadTexture} roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Sidewalks (Stone Curbs) */}
      <mesh position={[-5.5, 0.05, -90]} material={sidewalkMat} receiveShadow>
        <boxGeometry args={[2, 0.12, 200]} />
      </mesh>
      <mesh position={[5.5, 0.05, -90]} material={sidewalkMat} receiveShadow>
        <boxGeometry args={[2, 0.12, 200]} />
      </mesh>

      {/* Expansive Campus Lawns & Grounds */}
      <mesh position={[-35, -0.02, -90]} rotation={[-Math.PI / 2, 0, 0]} material={lawnMat} receiveShadow>
        <planeGeometry args={[60, 200]} />
      </mesh>
      <mesh position={[35, -0.02, -90]} rotation={[-Math.PI / 2, 0, 0]} material={lawnMat} receiveShadow>
        <planeGeometry args={[60, 200]} />
      </mesh>

      {/* ================= 2. 3D CAMPUS TREES ================= */}
      <group ref={leavesRef}>
        {trees.map((t, idx) => (
          <group key={idx} position={[t.x, 0, t.z]} scale={[t.scale, t.scale, t.scale]}>
            {/* Tree Trunk */}
            <mesh position={[0, 1.4, 0]} material={trunkMat} castShadow>
              <cylinderGeometry args={[0.22, 0.32, 2.8, 8]} />
            </mesh>
            {/* Tree Foliage Layers */}
            <mesh position={[0, 3.2, 0]} material={foliageMat} castShadow>
              <coneGeometry args={[1.5, 2.2, 8]} />
            </mesh>
            <mesh position={[0, 4.4, 0]} material={foliageMat} castShadow>
              <coneGeometry args={[1.2, 1.8, 8]} />
            </mesh>
            <mesh position={[0, 5.3, 0]} material={foliageMat} castShadow>
              <coneGeometry args={[0.8, 1.4, 8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= 3. CAMPUS SOLAR STREET LAMPS ================= */}
      {lampPosts.map((z, idx) => (
        <group key={idx}>
          {/* Left Lamp Post */}
          <group position={[-5.8, 0, z]}>
            <mesh position={[0, 2.2, 0]} material={lampMat}>
              <cylinderGeometry args={[0.06, 0.08, 4.4, 8]} />
            </mesh>
            <mesh position={[0.4, 4.3, 0]} material={lampMat}>
              <boxGeometry args={[0.9, 0.06, 0.12]} />
            </mesh>
            <pointLight position={[0.6, 4.1, 0]} color="#fef08a" intensity={2.5} distance={10} />
          </group>

          {/* Right Lamp Post */}
          <group position={[5.8, 0, z]}>
            <mesh position={[0, 2.2, 0]} material={lampMat}>
              <cylinderGeometry args={[0.06, 0.08, 4.4, 8]} />
            </mesh>
            <mesh position={[-0.4, 4.3, 0]} material={lampMat}>
              <boxGeometry args={[0.9, 0.06, 0.12]} />
            </mesh>
            <pointLight position={[-0.6, 4.1, 0]} color="#fef08a" intensity={2.5} distance={10} />
          </group>
        </group>
      ))}

      {/* ================= 4. ARCHITECTURAL ACADEMIC HALLS ================= */}
      {academicHalls.map((h, idx) => (
        <group key={idx} position={[h.x, 0, h.z]}>
          {/* Main Academic Complex Building */}
          <mesh position={[0, h.h / 2, 0]} material={stoneBuildingMat} castShadow receiveShadow>
            <boxGeometry args={[h.w, h.h, h.d]} />
          </mesh>

          {/* Glass Atrium Centerpiece */}
          <mesh position={[h.x > 0 ? -h.w / 2 + 0.1 : h.w / 2 - 0.1, h.h / 2, 0]} material={glassWindowMat}>
            <boxGeometry args={[0.2, h.h - 1, h.d * 0.7]} />
          </mesh>

          {/* Entrance Portico Columns */}
          <mesh position={[h.x > 0 ? -h.w / 2 - 1.2 : h.w / 2 + 1.2, 2.5, 0]} material={sidewalkMat}>
            <boxGeometry args={[2.2, 0.2, 6]} />
          </mesh>

          {/* 3D Floating Campus Signage */}
          <group position={[h.x > 0 ? -h.w / 2 - 2.5 : h.w / 2 + 2.5, h.h - 1.5, 0]} rotation={[0, h.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
            <Text
              fontSize={1.1}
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
              fontSize={0.44}
              color="#e2e8f0"
              anchorX="center"
              anchorY="middle"
            >
              {h.subtitle}
            </Text>
          </group>
        </group>
      ))}

      {/* ================= 5. DESTINATION ARRIVAL PORTAL ================= */}
      <group position={[0, 0, -170]}>
        {/* Welcome Campus Arch */}
        <mesh position={[-6, 4.5, 0]} material={sidewalkMat}>
          <boxGeometry args={[1.2, 9, 1.2]} />
        </mesh>
        <mesh position={[6, 4.5, 0]} material={sidewalkMat}>
          <boxGeometry args={[1.2, 9, 1.2]} />
        </mesh>
        <mesh position={[0, 8.8, 0]} material={sidewalkMat}>
          <boxGeometry args={[13.2, 1.2, 1.4]} />
        </mesh>

        <Text
          position={[0, 8.8, 0.8]}
          fontSize={0.7}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.05}
          outlineColor="#0369a1"
        >
          ACADEMIC CAMPUS FOUNDATIONS // DESTINATION REACHED
        </Text>
      </group>
    </group>
  );
}
