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
 * 04 PROJECTS — FUTURISTIC AUTONOMOUS TRANSPORT
 * Advanced Autonomous Electric Vehicle (EV)
 * - Sculpted aerodynamic cyber-coupe body with metallic paint
 * - 4 realistic 3D wheels with rubber tread & turbine rims
 * - Front-wheel steering linked to banking
 * - High-speed wheel rotation linked to throttle
 * - Full-width LED matrix headlights & laser taillight strip
 * - Panoramic glass canopy with cockpit interior
 * - Rooftop spinning autonomous LiDAR sensor puck
 * - Active rear spoiler and neon underglow
 */
export function AutonomousTransport3D({
  throttle = 0.85,
  banking = { x: 0, y: 0 },
  reducedMotion = false,
}: VehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const frontLeftWheelRef = useRef<THREE.Group>(null);
  const frontRightWheelRef = useRef<THREE.Group>(null);
  const rearLeftWheelRef = useRef<THREE.Group>(null);
  const rearRightWheelRef = useRef<THREE.Group>(null);
  const frontLeftTireRef = useRef<THREE.Mesh>(null);
  const frontRightTireRef = useRef<THREE.Mesh>(null);
  const rearLeftTireRef = useRef<THREE.Mesh>(null);
  const rearRightTireRef = useRef<THREE.Mesh>(null);
  const lidarRef = useRef<THREE.Group>(null);
  const spoilerRef = useRef<THREE.Mesh>(null);

  const carbonMap = useMemo(() => getCarbonFiberTexture(), []);
  const tireTreadMap = useMemo(() => getTireTreadTexture(), []);
  const brushedMetalMap = useMemo(() => getBrushedMetalTexture(), []);

  // Shared PBR Materials
  const carPaintMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0e1726',
    metalness: 0.92,
    roughness: 0.18,
    envMapIntensity: 1.5,
  }), []);

  const accentCyanMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00e5ff',
    emissive: '#00b4d8',
    emissiveIntensity: 0.9,
    metalness: 0.85,
    roughness: 0.2,
  }), []);

  const carbonMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#111827',
    map: carbonMap,
    metalness: 0.9,
    roughness: 0.25,
  }), [carbonMap]);

  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#030712',
    transmission: 0.82,
    opacity: 0.9,
    transparent: true,
    roughness: 0.05,
    metalness: 0.1,
    ior: 1.52,
  }), []);

  const tireRubberMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    bumpMap: tireTreadMap,
    bumpScale: 0.08,
    roughness: 0.82,
    metalness: 0.1,
  }), [tireTreadMap]);

  const rimAlloyMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#e2e8f0',
    map: brushedMetalMap,
    metalness: 0.95,
    roughness: 0.12,
  }), [brushedMetalMap]);

  const headlightGlowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ffffff',
  }), []);

  const taillightGlowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ef4444',
  }), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!reducedMotion) {
      // Natural vehicle suspension roll and pitch
      const targetRoll = -banking.x * 0.18;
      const targetPitch = banking.y * 0.12 - (throttle - 0.7) * 0.04;
      const targetYaw = -banking.x * 0.15;

      groupRef.current.rotation.z += (targetRoll - groupRef.current.rotation.z) * 0.1;
      groupRef.current.rotation.x += (targetPitch - groupRef.current.rotation.x) * 0.1;
      groupRef.current.rotation.y += (targetYaw - groupRef.current.rotation.y) * 0.1;

      // Road suspension vibration
      const roadVibe = Math.sin(state.clock.elapsedTime * 32) * 0.008 * throttle;
      groupRef.current.position.y = roadVibe;
    }

    // Dynamic front-wheel steering linked to banking
    const steerAngle = -banking.x * 0.42;
    if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.y = steerAngle;
    if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.y = steerAngle;

    // High-speed wheel rotation with forward travel
    const wheelRotSpeed = delta * (18 + throttle * 28);
    if (frontLeftTireRef.current) frontLeftTireRef.current.rotation.x += wheelRotSpeed;
    if (frontRightTireRef.current) frontRightTireRef.current.rotation.x += wheelRotSpeed;
    if (rearLeftTireRef.current) rearLeftTireRef.current.rotation.x += wheelRotSpeed;
    if (rearRightTireRef.current) rearRightTireRef.current.rotation.x += wheelRotSpeed;

    // Autonomous LiDAR rotating sensor
    if (lidarRef.current) {
      lidarRef.current.rotation.y += delta * 14;
    }

    // Active rear aerodynamic spoiler deployment at high speeds
    if (spoilerRef.current) {
      const targetSpoilerTilt = -0.15 * throttle;
      spoilerRef.current.rotation.x += (targetSpoilerTilt - spoilerRef.current.rotation.x) * 0.1;
    }
  });

  return (
    <group ref={groupRef} scale={[1.2, 1.2, 1.2]}>
      {/* ================= 1. SCULPTED CHASSIS & LOWER BODY ================= */}
      {/* Lower Chassis Base */}
      <mesh position={[0, 0.18, 0]} material={carbonMat} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.22, 4.2]} />
      </mesh>

      {/* Main Sculpted Body Center */}
      <mesh position={[0, 0.42, 0.1]} material={carPaintMat} castShadow receiveShadow>
        <boxGeometry args={[1.68, 0.38, 3.8]} />
      </mesh>

      {/* Aerodynamic Tapered Front Hood */}
      <mesh position={[0, 0.4, -1.35]} rotation={[0.16, 0, 0]} material={carPaintMat} castShadow>
        <boxGeometry args={[1.62, 0.26, 1.3]} />
      </mesh>

      {/* Front Carbon Splitter */}
      <mesh position={[0, 0.12, -2.1]} material={carbonMat}>
        <boxGeometry args={[1.76, 0.05, 0.4]} />
      </mesh>

      {/* Aerodynamic Side Rocker Skirts */}
      <mesh position={[-0.86, 0.14, 0]} material={carbonMat}>
        <boxGeometry args={[0.08, 0.16, 3.6]} />
      </mesh>
      <mesh position={[0.86, 0.14, 0]} material={carbonMat}>
        <boxGeometry args={[0.08, 0.16, 3.6]} />
      </mesh>

      {/* Rear Sculpted Hatch & Diffuser */}
      <mesh position={[0, 0.48, 1.55]} rotation={[-0.2, 0, 0]} material={carPaintMat} castShadow>
        <boxGeometry args={[1.6, 0.3, 1.1]} />
      </mesh>
      <mesh position={[0, 0.14, 2.05]} material={carbonMat}>
        <boxGeometry args={[1.7, 0.18, 0.3]} />
      </mesh>

      {/* ================= 2. PANORAMIC COCKPIT & INTERIOR ================= */}
      {/* Glass Greenhouse Canopy */}
      <mesh position={[0, 0.76, 0.15]} material={glassMat}>
        <boxGeometry args={[1.4, 0.42, 2.2]} />
      </mesh>

      {/* Internal Cockpit Dashboard & Dual Cyber Seats */}
      <mesh position={[0, 0.52, -0.4]} material={carbonMat}>
        <boxGeometry args={[1.2, 0.16, 0.45]} />
      </mesh>
      <mesh position={[-0.35, 0.62, 0.2]} material={carbonMat}>
        <boxGeometry args={[0.42, 0.5, 0.45]} />
      </mesh>
      <mesh position={[0.35, 0.62, 0.2]} material={carbonMat}>
        <boxGeometry args={[0.42, 0.5, 0.45]} />
      </mesh>
      {/* Holographic Instrument Cluster Display */}
      <mesh position={[0, 0.62, -0.32]} material={accentCyanMat}>
        <boxGeometry args={[0.6, 0.12, 0.02]} />
      </mesh>

      {/* ================= 3. ROOFTOP AUTONOMOUS SENSOR SUITE ================= */}
      {/* Aerodynamic Roof Pod */}
      <mesh position={[0, 1.0, 0.1]} material={carbonMat}>
        <cylinderGeometry args={[0.22, 0.26, 0.1, 16]} />
      </mesh>
      {/* Spinning Autonomous 360-LiDAR Puck */}
      <group ref={lidarRef} position={[0, 1.08, 0.1]}>
        <mesh material={rimAlloyMat}>
          <cylinderGeometry args={[0.14, 0.14, 0.09, 16]} />
        </mesh>
        <mesh position={[0, 0, 0.11]} material={accentCyanMat}>
          <boxGeometry args={[0.06, 0.05, 0.04]} />
        </mesh>
      </group>

      {/* ================= 4. REALISTIC 4-WHEEL SUSPENSION & TIRES ================= */}
      {/* Front Left Wheel Assembly */}
      <group ref={frontLeftWheelRef} position={[-0.88, 0.26, -1.35]}>
        <group ref={frontLeftTireRef}>
          {/* Rubber Tire */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireRubberMat} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          </mesh>
          {/* Alloy Turbine Rim */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={rimAlloyMat}>
            <cylinderGeometry args={[0.26, 0.26, 0.29, 16]} />
          </mesh>
          {/* Cyan Aero Rim Accents */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={accentCyanMat}>
            <torusGeometry args={[0.2, 0.02, 8, 24]} />
          </mesh>
        </group>
        {/* Brake Caliper (stationary) */}
        <mesh position={[-0.08, 0.14, 0]} material={accentCyanMat}>
          <boxGeometry args={[0.06, 0.12, 0.14]} />
        </mesh>
      </group>

      {/* Front Right Wheel Assembly */}
      <group ref={frontRightWheelRef} position={[0.88, 0.26, -1.35]}>
        <group ref={frontRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireRubberMat} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={rimAlloyMat}>
            <cylinderGeometry args={[0.26, 0.26, 0.29, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={accentCyanMat}>
            <torusGeometry args={[0.2, 0.02, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0.08, 0.14, 0]} material={accentCyanMat}>
          <boxGeometry args={[0.06, 0.12, 0.14]} />
        </mesh>
      </group>

      {/* Rear Left Wheel Assembly */}
      <group ref={rearLeftWheelRef} position={[-0.88, 0.28, 1.45]}>
        <group ref={rearLeftTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireRubberMat} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.32, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={rimAlloyMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.33, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={accentCyanMat}>
            <torusGeometry args={[0.22, 0.02, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[-0.08, 0.14, 0]} material={accentCyanMat}>
          <boxGeometry args={[0.06, 0.12, 0.14]} />
        </mesh>
      </group>

      {/* Rear Right Wheel Assembly */}
      <group ref={rearRightWheelRef} position={[0.88, 0.28, 1.45]}>
        <group ref={rearRightTireRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={tireRubberMat} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.32, 24]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={rimAlloyMat}>
            <cylinderGeometry args={[0.28, 0.28, 0.33, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={accentCyanMat}>
            <torusGeometry args={[0.22, 0.02, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0.08, 0.14, 0]} material={accentCyanMat}>
          <boxGeometry args={[0.06, 0.12, 0.14]} />
        </mesh>
      </group>

      {/* ================= 5. LIGHTING & PROJECTORS ================= */}
      {/* Full-width Signature LED Headlight Bar */}
      <mesh position={[0, 0.42, -2.04]} material={headlightGlowMat}>
        <boxGeometry args={[1.5, 0.05, 0.04]} />
      </mesh>
      {/* Dual High-Beam Projector Headlight Pods */}
      <mesh position={[-0.6, 0.38, -2.02]} material={headlightGlowMat}>
        <boxGeometry args={[0.24, 0.08, 0.06]} />
      </mesh>
      <mesh position={[0.6, 0.38, -2.02]} material={headlightGlowMat}>
        <boxGeometry args={[0.24, 0.08, 0.06]} />
      </mesh>

      {/* Full-width Rear Laser Taillight Bar */}
      <mesh position={[0, 0.54, 2.06]} material={taillightGlowMat}>
        <boxGeometry args={[1.56, 0.06, 0.04]} />
      </mesh>

      {/* Active Carbon Rear Spoiler */}
      <mesh ref={spoilerRef} position={[0, 0.88, 1.95]} material={carbonMat}>
        <boxGeometry args={[1.65, 0.04, 0.35]} />
      </mesh>
      {/* Spoiler Struts */}
      <mesh position={[-0.55, 0.74, 1.9]} material={carbonMat}>
        <boxGeometry args={[0.04, 0.28, 0.08]} />
      </mesh>
      <mesh position={[0.55, 0.74, 1.9]} material={carbonMat}>
        <boxGeometry args={[0.04, 0.28, 0.08]} />
      </mesh>

      {/* Neon Cyber Underglow */}
      <pointLight position={[0, 0.08, 0]} intensity={3.5} distance={3.8} color="#00e5ff" />
    </group>
  );
}
