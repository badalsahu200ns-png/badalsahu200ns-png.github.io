import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface LabEnvProps {
  travelProgress: number;
  reducedMotion?: boolean;
}

/**
 * 02 CURRENT INTERNSHIPS — ADVANCED AI & TECHNOLOGY CAMPUS
 * Realistic 3D Innovation Airport & AI Campus:
 * - Runway with threshold markings, edge navigation lights, and center dashes
 * - Flanked by aviation research hangars (Edunet, Neo Skillz)
 * - 3D trees and green grass airfield surrounding
 * - Gently rotating wind turbines and radar tracking tower
 * - Autonomous reconnaissance drone landing helipad destination
 */
export function InnovationLabEnvironment3D({ travelProgress, reducedMotion = false }: LabEnvProps) {
  const groupRef = useRef<THREE.Group>(null);
  const radarRef = useRef<THREE.Group>(null);
  const turbine1Ref = useRef<THREE.Group>(null);
  const turbine2Ref = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  // Runway edge navigation lights
  const runwayLights = useMemo(() => {
    const list: number[] = [];
    for (let z = 0; z > -180; z -= 12) {
      list.push(z);
    }
    return list;
  }, []);

  // Aviation hangars flanking the runway
  const hangars = useMemo(() => [
    { x: -18, z: -35, name: 'HANGAR 01 // EDUNET AI FLIGHT LAB', color: '#06b6d4' },
    { x: 18, z: -70, name: 'HANGAR 02 // NEO SKILLZ INNOVATION BAY', color: '#38bdf8' },
    { x: -18, z: -105, name: 'HANGAR 03 // AUTONOMOUS AGENT RESEARCH', color: '#10b981' },
  ], []);

  // 3D Campus Trees along the green periphery
  const trees = useMemo(() => {
    const list: Array<{ x: number; z: number; scale: number }> = [];
    for (let z = -10; z > -180; z -= 16) {
      list.push({ x: -14, z, scale: 0.9 + ((Math.abs(z) * 3) % 4) * 0.1 });
      list.push({ x: 14, z: z - 8, scale: 0.9 + ((Math.abs(z) * 5) % 4) * 0.1 });
      list.push({ x: -26, z: z - 4, scale: 1.15 });
      list.push({ x: 26, z: z - 12, scale: 1.15 });
    }
    return list;
  }, []);

  // Airflow dust particles
  const particles = useMemo(() => {
    const count = 250;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const f1 = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const f2 = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const f3 = (Math.sin(i * 45.164) * 43758.5453) % 1;
      positions[i * 3] = (Math.abs(f1) - 0.5) * 25;
      positions[i * 3 + 1] = 0.5 + Math.abs(f2) * 8;
      positions[i * 3 + 2] = -Math.abs(f3) * 160;
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    if (!reducedMotion) {
      if (radarRef.current) {
        radarRef.current.rotation.y += delta * 2.2;
      }
      if (turbine1Ref.current) {
        turbine1Ref.current.rotation.z += delta * 3.5;
      }
      if (turbine2Ref.current) {
        turbine2Ref.current.rotation.z += delta * 3.2;
      }
      if (dustRef.current) {
        const positions = dustRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < positions.length / 3; i++) {
          positions[i * 3 + 2] += delta * 22;
          if (positions[i * 3 + 2] > 10) {
            positions[i * 3 + 2] = -160;
          }
        }
        dustRef.current.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  const runwayConcreteMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#334155',
    roughness: 0.85,
    metalness: 0.1,
  }), []);

  const runwayGrassMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#064e3b',
    roughness: 0.95,
  }), []);

  const stripeWhiteMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f8fafc' }), []);
  const stripeYellowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f59e0b' }), []);
  const hangarMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    metalness: 0.8,
    roughness: 0.3,
  }), []);

  const trunkMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#451a03',
    roughness: 0.9,
  }), []);

  const foliageMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#16a34a',
    roughness: 0.85,
    metalness: 0.05,
  }), []);

  const turbineMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    metalness: 0.9,
    roughness: 0.15,
  }), []);

  const zShift = travelProgress * 110;

  return (
    <group ref={groupRef} position={[0, 0, zShift]}>
      {/* 1. Open Aviation Horizon Sky Backdrop */}
      <mesh position={[0, 25, -170]}>
        <planeGeometry args={[260, 110]} />
        <meshBasicMaterial color="#0c2340" />
      </mesh>

      {/* 2. Airfield Surrounding Grass Field Ground */}
      <mesh position={[0, -2.1, -85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 190]} />
        <primitive object={runwayGrassMat} attach="material" />
      </mesh>

      {/* 3. CONCRETE AVIATION RUNWAY WITH THRESHOLD MARKINGS */}
      <mesh position={[0, -2.0, -85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 190]} />
        <primitive object={runwayConcreteMat} attach="material" />
      </mesh>

      {/* Runway White Centerline Dashes */}
      {runwayLights.map((z, idx) => (
        <mesh key={`dash-${idx}`} position={[0, -1.98, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.6, 6]} />
          <primitive object={stripeWhiteMat} attach="material" />
        </mesh>
      ))}

      {/* Runway White Edge Boundary Lines */}
      <mesh position={[-7.5, -1.98, -85]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3, 190]} />
        <primitive object={stripeWhiteMat} attach="material" />
      </mesh>
      <mesh position={[7.5, -1.98, -85]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.3, 190]} />
        <primitive object={stripeWhiteMat} attach="material" />
      </mesh>

      {/* Runway Threshold Piano Keys (Starting Edge) */}
      {[-5, -3, -1, 1, 3, 5].map((x, idx) => (
        <mesh key={`piano-${idx}`} position={[x, -1.98, -5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.0, 10]} />
          <primitive object={stripeWhiteMat} attach="material" />
        </mesh>
      ))}

      {/* 4. RUNWAY EDGE LIGHTING FIXTURES */}
      {runwayLights.map((z, idx) => {
        const isNearStart = z > -25;
        const lightColor = isNearStart ? '#10b981' : z < -130 ? '#ef4444' : '#f8fafc';
        return (
          <group key={`light-${idx}`} position={[0, 0, z]}>
            <group position={[-8.3, -2.0, 0]}>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
                <meshStandardMaterial color="#64748b" />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshBasicMaterial color={lightColor} />
              </mesh>
              <pointLight position={[0, 0.6, 0]} color={lightColor} intensity={1.5} distance={8} />
            </group>

            <group position={[8.3, -2.0, 0]}>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
                <meshStandardMaterial color="#64748b" />
              </mesh>
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.12, 12, 12]} />
                <meshBasicMaterial color={lightColor} />
              </mesh>
              <pointLight position={[0, 0.6, 0]} color={lightColor} intensity={1.5} distance={8} />
            </group>
          </group>
        );
      })}

      {/* 5. 3D CAMPUS TREES ALONG LAWNS */}
      {trees.map((t, idx) => (
        <group key={idx} position={[t.x, -2.0, t.z]} scale={[t.scale, t.scale, t.scale]}>
          <mesh position={[0, 1.2, 0]} material={trunkMat} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 2.4, 8]} />
          </mesh>
          <mesh position={[0, 2.8, 0]} material={foliageMat} castShadow>
            <coneGeometry args={[1.4, 2.2, 8]} />
          </mesh>
          <mesh position={[0, 4.0, 0]} material={foliageMat} castShadow>
            <coneGeometry args={[1.0, 1.8, 8]} />
          </mesh>
        </group>
      ))}

      {/* 6. ROTATING SUSTAINABLE ENERGY WIND TURBINES */}
      <group position={[-28, -2.0, -80]}>
        <mesh position={[0, 7, 0]} material={turbineMat} castShadow>
          <cylinderGeometry args={[0.25, 0.5, 14, 12]} />
        </mesh>
        <group ref={turbine1Ref} position={[0, 14, 0.3]}>
          <mesh material={turbineMat}><sphereGeometry args={[0.4, 12, 12]} /></mesh>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
            <mesh key={i} rotation={[0, 0, angle]} position={[0, 2.5, 0]} material={turbineMat}>
              <boxGeometry args={[0.2, 5.0, 0.05]} />
            </mesh>
          ))}
        </group>
      </group>
      <group position={[28, -2.0, -120]}>
        <mesh position={[0, 7, 0]} material={turbineMat} castShadow>
          <cylinderGeometry args={[0.25, 0.5, 14, 12]} />
        </mesh>
        <group ref={turbine2Ref} position={[0, 14, 0.3]}>
          <mesh material={turbineMat}><sphereGeometry args={[0.4, 12, 12]} /></mesh>
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
            <mesh key={i} rotation={[0, 0, angle]} position={[0, 2.5, 0]} material={turbineMat}>
              <boxGeometry args={[0.2, 5.0, 0.05]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 7. AVIATION HANGARS & AIRPORT RESEARCH FACILITIES */}
      {hangars.map((h, idx) => (
        <group key={`hangar-${idx}`} position={[h.x, -2.0, h.z]}>
          <mesh material={hangarMat} position={[0, 3.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[7, 7, 18, 16, 1, false, 0, Math.PI]} />
          </mesh>
          <mesh position={[0, 1.8, 8.8]}>
            <planeGeometry args={[11, 4.5]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.3} />
          </mesh>
          <group position={[0, 6.2, 9.1]}>
            <Text fontSize={0.55} color={h.color} anchorX="center" anchorY="middle">
              {h.name}
            </Text>
          </group>
          <pointLight position={[0, 5, 10]} color={h.color} intensity={4} distance={18} />
        </group>
      ))}

      {/* 8. AIR TRAFFIC CONTROL TOWER WITH ROTATING RADAR DISH */}
      <group position={[22, -2.0, -45]}>
        <mesh material={hangarMat} position={[0, 6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.8, 2.5, 12, 16]} />
        </mesh>
        <mesh position={[0, 12.5, 0]}>
          <cylinderGeometry args={[3.2, 2.4, 2.2, 16]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} transparent opacity={0.7} />
        </mesh>
        <group ref={radarRef} position={[0, 14.5, 0]}>
          <mesh material={hangarMat}>
            <cylinderGeometry args={[0.2, 0.2, 1.2, 8]} />
          </mesh>
          <mesh material={hangarMat} position={[0, 0.8, 0]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[1.4, 0.1, 0.4, 16]} />
          </mesh>
        </group>
        <pointLight position={[0, 13, 0]} color="#00e5ff" intensity={4} distance={25} />
      </group>

      {/* 9. DRONE RUNWAY DUST PARTICLES */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.2} color="#94a3b8" transparent opacity={0.65} />
      </points>

      {/* 10. DESTINATION AUTONOMOUS DRONE LANDING HELIPAD */}
      <group position={[0, -1.95, -135]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[7, 32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[6.2, 6.7, 32]} />
          <primitive object={stripeYellowMat} attach="material" />
        </mesh>
        <mesh position={[-1.5, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.0, 5.0]} />
          <primitive object={stripeWhiteMat} attach="material" />
        </mesh>
        <mesh position={[1.5, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.0, 5.0]} />
          <primitive object={stripeWhiteMat} attach="material" />
        </mesh>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.0, 1.0]} />
          <primitive object={stripeWhiteMat} attach="material" />
        </mesh>

        <pointLight position={[0, 2.5, 0]} color="#06b6d4" intensity={8} distance={40} />
      </group>
    </group>
  );
}

export default InnovationLabEnvironment3D;
