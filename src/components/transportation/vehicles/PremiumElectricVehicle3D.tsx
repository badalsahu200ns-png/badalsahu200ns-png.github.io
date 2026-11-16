import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCarbonFiberTexture, getTireTreadTexture, getBrushedMetalTexture } from '../textures/pbrTextures';

interface VehicleProps {
  throttle?: number;
  banking?: { x: number; y: number };
  reducedMotion?: boolean;
}

/**
 * 09 COLLABORATION — PREMIUM ELECTRIC VEHICLE
 * Sophisticated Futuristic Luxury Flagship EV (Cyber Grand Tourer)
 * - Sculpted aerodynamic long-wheelbase luxury grand tourer
 * - Obsidian metallic paint with diamond gloss reflection
 * - Dynamic illuminated collaboration grille emblem
 * - 4 precision alloy turbine wheels with active steering
 * - Panoramic tinted glass fastback canopy
 * - Full-width laser taillight blade & dual LED projector matrix
 */
export function PremiumElectricVehicle3D({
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

  const carbonMap = useMemo(() => getCarbonFiberTexture(), []);
  const tireMap = useMemo(() => getTireTreadTexture(), []);
  const metalMap = useMemo(() => getBrushedMetalTexture(), []);

  // PBR Materials
  const luxuryPaintMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#090d16',
    metalness: 0.95,
    roughness: 0.12,
    envMapIntensity: 2.0,
  }), []);

  const roseAccentMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f43f5e',
    emissive: '#e11d48',
    emissiveIntensity: 0.8,
    metalness: 0.9,
    roughness: 0.15,
  }), []);

  const cyanAccentMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00e5ff',
    emissive: '#0891b2',
    emissiveIntensity: 0.8,
    metalness: 0.9,
    roughness: 0.15,
  }), []);

  const carbonMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#111827',
    map: carbonMap,
    metalness: 0.9,
    roughness: 0.25,
  }), [carbonMap]);

  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#020617',
    transmission: 0.85,
    opacity: 0.9,
    transparent: true,
    roughness: 0.04,
    metalness: 0.1,
    ior: 1.55,
  }), []);

  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0b0f19',
    bumpMap: tireMap,
    bumpScale: 0.06,
    roughness: 0.8,
    metalness: 0.1,
  }), [tireMap]);

  const turbineRimMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f1f5f9',
    map: metalMap,
    metalness: 0.96,
    roughness: 0.08,
  }), [metalMap]);

  const headlightMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff' }), []);
  const taillightMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f43f5e' }), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!reducedMotion) {
      const targetRoll = -banking.x * 0.16;
      const targetPitch = banking.y * 0.1;
      const targetYaw = -banking.x * 0.14;

      groupRef.current.rotation.z += (targetRoll - groupRef.current.rotation.z) * 0.1;
      groupRef.current.rotation.x += (targetPitch - groupRef.current.rotation.x) * 0.1;
      groupRef.current.rotation.y += (targetYaw - groupRef.current.rotation.y) * 0.1;

      // Ultra-smooth magnetic suspension glide
      const roadGlide = Math.sin(state.clock.elapsedTime * 24) * 0.005 * throttle;
      groupRef.current.position.y = roadGlide;
    }

    // Front steering
    const steerAngle = -banking.x * 0.38;
    if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.y = steerAngle;
    if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.y = steerAngle;

    // Wheel rotation
    const rot = delta * (16 + throttle * 26);
    if (frontLeftTireRef.current) frontLeftTireRef.current.rotation.x += rot;
    if (frontRightTireRef.current) frontRightTireRef.current.rotation.x += rot;
    if (rearLeftTireRef.current) rearLeftTireRef.current.rotation.x += rot;
    if (rearRightTireRef.current) rearRightTireRef.current.rotation.x += rot;
  });

  return (
    <group ref={groupRef} scale={[1.22, 1.22, 1.22]}>
      {/* ================= 1. LUXURY GRAND TOURER BODY ================= */}
      {/* Lower Carbon Fiber Undertray */}
      <mesh position={[0, 0.16, 0]} material={carbonMat} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.18, 4.5]} />
      </mesh>

      {/* Main Sculpted Luxury Coupe Fuselage */}
      <mesh position={[0, 0.42, 0.1]} material={luxuryPaintMat} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.36, 4.1]} />
      </mesh>

      {/* Sleek Long Hood */}
      <mesh position={[0, 0.39, -1.45]} rotation={[0.12, 0, 0]} material={luxuryPaintMat} castShadow>
        <boxGeometry args={[1.68, 0.24, 1.5]} />
      </mesh>

      {/* Front Sculpted Splitter & Grille */}
      <mesh position={[0, 0.16, -2.22]} material={carbonMat}>
        <boxGeometry args={[1.8, 0.1, 0.25]} />
      </mesh>

      {/* Illuminated Collaboration Grille Emblem */}
      <mesh position={[0, 0.36, -2.21]} material={roseAccentMat}>
        <boxGeometry args={[0.35, 0.12, 0.04]} />
      </mesh>

      {/* Tapered Rear Deck & Diffuser */}
      <mesh position={[0, 0.46, 1.7]} rotation={[-0.18, 0, 0]} material={luxuryPaintMat} castShadow>
        <boxGeometry args={[1.64, 0.28, 1.3]} />
      </mesh>
      <mesh position={[0, 0.15, 2.2]} material={carbonMat}>
        <boxGeometry args={[1.72, 0.14, 0.25]} />
      </mesh>

      {/* ================= 2. PANORAMIC FASTBACK CANOPY ================= */}
      <mesh position={[0, 0.76, 0.15]} material={glassMat}>
        <boxGeometry args={[1.42, 0.4, 2.4]} />
      </mesh>

      {/* Interior Executive Seats & Dashboard */}
      <mesh position={[-0.35, 0.6, 0.1]} material={carbonMat}>
        <boxGeometry args={[0.42, 0.48, 0.48]} />
      </mesh>
      <mesh position={[0.35, 0.6, 0.1]} material={carbonMat}>
        <boxGeometry args={[0.42, 0.48, 0.48]} />
      </mesh>
      {/* Interior Ambient Rose Mood Glow */}
      <pointLight position={[0, 0.72, 0.1]} intensity={2.2} distance={2.8} color="#f43f5e" />

      {/* ================= 3. PRECISION ALLOY TURBINE WHEELS ================= */}
      {/* Front Left */}
      <group ref={frontLeftWheelRef} position={[-0.9, 0.28, -1.4]}>
        <group ref={frontLeftTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.39, 0.39, 0.26, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={turbineRimMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.27, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={roseAccentMat}>
            <torusGeometry args={[0.22, 0.015, 8, 20]} />
          </mesh>
        </group>
      </group>

      {/* Front Right */}
      <group ref={frontRightWheelRef} position={[0.9, 0.28, -1.4]}>
        <group ref={frontRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.39, 0.39, 0.26, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={turbineRimMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.27, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={roseAccentMat}>
            <torusGeometry args={[0.22, 0.015, 8, 20]} />
          </mesh>
        </group>
      </group>

      {/* Rear Left */}
      <group position={[-0.9, 0.3, 1.5]}>
        <group ref={rearLeftTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.41, 0.41, 0.3, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={turbineRimMat}>
            <cylinderGeometry args={[0.29, 0.29, 0.31, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={roseAccentMat}>
            <torusGeometry args={[0.23, 0.015, 8, 20]} />
          </mesh>
        </group>
      </group>

      {/* Rear Right */}
      <group position={[0.9, 0.3, 1.5]}>
        <group ref={rearRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireMat} castShadow>
            <cylinderGeometry args={[0.41, 0.41, 0.3, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={turbineRimMat}>
            <cylinderGeometry args={[0.29, 0.29, 0.31, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={roseAccentMat}>
            <torusGeometry args={[0.23, 0.015, 8, 20]} />
          </mesh>
        </group>
      </group>

      {/* ================= 4. LIGHTING & PROJECTOR MATRIX ================= */}
      {/* Front Matrix Headlights */}
      <mesh position={[-0.65, 0.42, -2.18]} material={headlightMat}>
        <boxGeometry args={[0.28, 0.06, 0.04]} />
      </mesh>
      <mesh position={[0.65, 0.42, -2.18]} material={headlightMat}>
        <boxGeometry args={[0.28, 0.06, 0.04]} />
      </mesh>
      {/* Full-width Signature Light Strip */}
      <mesh position={[0, 0.44, -2.19]} material={cyanAccentMat}>
        <boxGeometry args={[1.5, 0.03, 0.02]} />
      </mesh>

      {/* Full-width Laser Taillight Blade */}
      <mesh position={[0, 0.52, 2.22]} material={taillightMat}>
        <boxGeometry args={[1.65, 0.05, 0.03]} />
      </mesh>

      {/* Luxury Collaboration Underglow */}
      <pointLight position={[0, 0.08, 0]} intensity={3.5} distance={4} color="#f43f5e" />
    </group>
  );
}
