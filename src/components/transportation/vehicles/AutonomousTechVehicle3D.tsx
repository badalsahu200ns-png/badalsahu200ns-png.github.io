import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCarbonFiberTexture, getTireTreadTexture, getSciFiHullPlatesTexture, getBrushedMetalTexture } from '../textures/pbrTextures';

interface VehicleProps {
  throttle?: number;
  banking?: { x: number; y: number };
  reducedMotion?: boolean;
}

/**
 * 07 CORE SKILLS — AUTONOMOUS TECHNOLOGY VEHICLE
 * Advanced Futuristic Cyber Mobility Vehicle
 * - Articulated high-clearance off-road cyber chassis
 * - 4 high-traction cyber wheels with deep knobby treads & emerald neon hubs
 * - Front-wheel steering linked to banking
 * - Central glowing AI quantum core with energy conduits
 * - Rotating radar / telemetry mast
 * - Roll cage architecture & dual high-intensity LED searchlights
 */
export function AutonomousTechVehicle3D({
  throttle = 0.85,
  banking = { x: 0, y: 0 },
  reducedMotion = false,
}: VehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const frontLeftWheelRef = useRef<THREE.Group>(null);
  const frontRightWheelRef = useRef<THREE.Group>(null);
  const frontLeftTireRef = useRef<THREE.Mesh>(null);
  const frontRightTireRef = useRef<THREE.Mesh>(null);
  const rearLeftTireRef = useRef<THREE.Mesh>(null);
  const rearRightTireRef = useRef<THREE.Mesh>(null);
  const radarRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const carbonMap = useMemo(() => getCarbonFiberTexture(), []);
  const tireMap = useMemo(() => getTireTreadTexture(), []);
  const hullMap = useMemo(() => getSciFiHullPlatesTexture(), []);
  const metalMap = useMemo(() => getBrushedMetalTexture(), []);

  // Materials
  const chassisMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#064e3b',
    map: hullMap,
    metalness: 0.85,
    roughness: 0.25,
  }), [hullMap]);

  const frameMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    map: carbonMap,
    metalness: 0.9,
    roughness: 0.2,
  }), [carbonMap]);

  const emeraldGlowMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#10b981',
    emissive: '#059669',
    emissiveIntensity: 0.9,
    metalness: 0.8,
    roughness: 0.2,
  }), []);

  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#090d16',
    bumpMap: tireMap,
    bumpScale: 0.1,
    roughness: 0.85,
    metalness: 0.1,
  }), [tireMap]);

  const alloyMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#cbd5e1',
    map: metalMap,
    metalness: 0.95,
    roughness: 0.1,
  }), [metalMap]);

  const lightGlowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#fef08a' }), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      const targetRoll = -banking.x * 0.22;
      const targetPitch = banking.y * 0.15;
      groupRef.current.rotation.z += (targetRoll - groupRef.current.rotation.z) * 0.1;
      groupRef.current.rotation.x += (targetPitch - groupRef.current.rotation.x) * 0.1;

      // Rugged terrain suspension bobbing
      const suspensionBob = Math.sin(t * 22) * 0.012 * throttle;
      groupRef.current.position.y = suspensionBob;
    }

    // Steering
    const steerAngle = -banking.x * 0.35;
    if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.y = steerAngle;
    if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.y = steerAngle;

    // Wheel rotation
    const rot = delta * (18 + throttle * 26);
    if (frontLeftTireRef.current) frontLeftTireRef.current.rotation.x += rot;
    if (frontRightTireRef.current) frontRightTireRef.current.rotation.x += rot;
    if (rearLeftTireRef.current) rearLeftTireRef.current.rotation.x += rot;
    if (rearRightTireRef.current) rearRightTireRef.current.rotation.x += rot;

    // Rotating sensor mast
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 4.5;
    }

    // Core pulsing
    if (coreRef.current) {
      const scale = 1.0 + Math.sin(t * 10) * 0.1;
      coreRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group ref={groupRef} scale={[1.2, 1.2, 1.2]}>
      {/* ================= 1. HEAVY ARMORED CHASSIS ================= */}
      {/* Lower Skid Plate */}
      <mesh position={[0, 0.25, 0]} material={frameMat} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.18, 3.8]} />
      </mesh>

      {/* Armored Cockpit Tub */}
      <mesh position={[0, 0.58, -0.1]} material={chassisMat} castShadow>
        <boxGeometry args={[1.35, 0.5, 2.6]} />
      </mesh>

      {/* Front Bull-Bar Bumper */}
      <mesh position={[0, 0.35, -2.0]} material={frameMat}>
        <boxGeometry args={[1.6, 0.25, 0.25]} />
      </mesh>

      {/* Tubular Roll Cage Structure */}
      {/* Front Struts */}
      <mesh position={[-0.6, 0.95, -0.9]} rotation={[0.2, 0, 0]} material={frameMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
      </mesh>
      <mesh position={[0.6, 0.95, -0.9]} rotation={[0.2, 0, 0]} material={frameMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
      </mesh>
      {/* Roof Bars */}
      <mesh position={[0, 1.35, -0.2]} material={frameMat}>
        <boxGeometry args={[1.25, 0.06, 1.4]} />
      </mesh>
      {/* Rear Cage Supports */}
      <mesh position={[-0.6, 0.95, 0.5]} rotation={[-0.2, 0, 0]} material={frameMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
      </mesh>
      <mesh position={[0.6, 0.95, 0.5]} rotation={[-0.2, 0, 0]} material={frameMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.9, 8]} />
      </mesh>

      {/* ================= 2. QUANTUM AI CORE & POWER MATRIX ================= */}
      <group position={[0, 0.72, 0.1]}>
        <mesh ref={coreRef} material={emeraldGlowMat}>
          <octahedronGeometry args={[0.3, 0]} />
        </mesh>
        <pointLight position={[0, 0, 0]} intensity={4.5} distance={4} color="#10b981" />
      </group>

      {/* Rotating Sensor Radar Mast */}
      <group ref={radarRef} position={[0, 1.48, -0.3]}>
        <mesh material={alloyMat}>
          <cylinderGeometry args={[0.03, 0.03, 0.22, 8]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} material={emeraldGlowMat}>
          <boxGeometry args={[0.32, 0.06, 0.12]} />
        </mesh>
      </group>

      {/* ================= 3. RUGGED WHEELS & INDEPENDENT SUSPENSION ================= */}
      {/* Front Left */}
      <group ref={frontLeftWheelRef} position={[-0.92, 0.35, -1.25]}>
        <group ref={frontLeftTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.35, 20]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
            <cylinderGeometry args={[0.26, 0.26, 0.36, 12]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={emeraldGlowMat}>
            <torusGeometry args={[0.22, 0.02, 8, 16]} />
          </mesh>
        </group>
      </group>

      {/* Front Right */}
      <group ref={frontRightWheelRef} position={[0.92, 0.35, -1.25]}>
        <group ref={frontRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.35, 20]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
            <cylinderGeometry args={[0.26, 0.26, 0.36, 12]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={emeraldGlowMat}>
            <torusGeometry args={[0.22, 0.02, 8, 16]} />
          </mesh>
        </group>
      </group>

      {/* Rear Left */}
      <group position={[-0.92, 0.35, 1.25]}>
        <group ref={rearLeftTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 0.38, 20]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.39, 12]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={emeraldGlowMat}>
            <torusGeometry args={[0.24, 0.02, 8, 16]} />
          </mesh>
        </group>
      </group>

      {/* Rear Right */}
      <group position={[0.92, 0.35, 1.25]}>
        <group ref={rearRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 0.38, 20]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.39, 12]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={emeraldGlowMat}>
            <torusGeometry args={[0.24, 0.02, 8, 16]} />
          </mesh>
        </group>
      </group>

      {/* ================= 4. DUAL HIGH-POWER FLOODLIGHTS ================= */}
      <mesh position={[-0.45, 0.72, -1.4]} material={lightGlowMat}>
        <boxGeometry args={[0.22, 0.15, 0.1]} />
      </mesh>
      <mesh position={[0.45, 0.72, -1.4]} material={lightGlowMat}>
        <boxGeometry args={[0.22, 0.15, 0.1]} />
      </mesh>

      {/* Cyber Underglow */}
      <pointLight position={[0, 0.15, 0]} intensity={3.5} distance={4} color="#10b981" />
    </group>
  );
}
