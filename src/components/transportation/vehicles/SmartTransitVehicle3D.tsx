import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getSolarPanelTexture, getBrushedMetalTexture } from '../textures/pbrTextures';

interface VehicleProps {
  throttle?: number;
  banking?: { x: number; y: number };
  reducedMotion?: boolean;
}

/**
 * 05 EDUCATION — SMART TRANSIT VEHICLE
 * Futuristic Electric Campus Transit Shuttle
 * - Aerodynamic monocoque body with smooth curves
 * - Panoramic observation glass canopy
 * - Rooftop photovoltaic solar array
 * - Glowing digital destination marquee ("EDUCATION // SMART TRANSIT")
 * - 4 aerodynamic enclosed electric wheel pods with spinning turbine rims
 * - Soft interior passenger cabin lighting & route display
 */
export function SmartTransitVehicle3D({
  throttle = 0.85,
  banking = { x: 0, y: 0 },
  reducedMotion = false,
}: VehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const frontLeftWheelRef = useRef<THREE.Mesh>(null);
  const frontRightWheelRef = useRef<THREE.Mesh>(null);
  const rearLeftWheelRef = useRef<THREE.Mesh>(null);
  const rearRightWheelRef = useRef<THREE.Mesh>(null);

  const solarMap = useMemo(() => getSolarPanelTexture(), []);
  const metalMap = useMemo(() => getBrushedMetalTexture(), []);

  // Materials
  const bodyPaintMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    metalness: 0.7,
    roughness: 0.15,
  }), []);

  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0284c7',
    emissive: '#0369a1',
    emissiveIntensity: 0.5,
    metalness: 0.8,
    roughness: 0.2,
  }), []);

  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#075985',
    transmission: 0.85,
    opacity: 0.88,
    transparent: true,
    roughness: 0.05,
    metalness: 0.1,
    ior: 1.5,
  }), []);

  const solarMat = useMemo(() => new THREE.MeshStandardMaterial({
    map: solarMap,
    metalness: 0.8,
    roughness: 0.25,
  }), [solarMap]);

  const wheelMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    metalness: 0.9,
    roughness: 0.2,
  }), []);

  const rimMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#38bdf8',
    map: metalMap,
    metalness: 0.95,
    roughness: 0.1,
  }), [metalMap]);

  const lightGlowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#38bdf8',
  }), []);

  const marqueeGlowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#0284c7',
  }), []);

  const taillightMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ef4444',
  }), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (!reducedMotion) {
      const targetRoll = -banking.x * 0.15;
      const targetPitch = banking.y * 0.1;
      groupRef.current.rotation.z += (targetRoll - groupRef.current.rotation.z) * 0.08;
      groupRef.current.rotation.x += (targetPitch - groupRef.current.rotation.x) * 0.08;

      // Smooth electric suspension float
      const hoverFloat = Math.sin(state.clock.elapsedTime * 6) * 0.015;
      groupRef.current.position.y = hoverFloat;
    }

    // Wheel rotation speed
    const rot = delta * (14 + throttle * 22);
    if (frontLeftWheelRef.current) frontLeftWheelRef.current.rotation.x += rot;
    if (frontRightWheelRef.current) frontRightWheelRef.current.rotation.x += rot;
    if (rearLeftWheelRef.current) rearLeftWheelRef.current.rotation.x += rot;
    if (rearRightWheelRef.current) rearRightWheelRef.current.rotation.x += rot;
  });

  return (
    <group ref={groupRef} scale={[1.25, 1.25, 1.25]}>
      {/* ================= 1. MONOCOQUE CHASSIS ================= */}
      {/* Lower Chassis Frame */}
      <mesh position={[0, 0.2, 0]} material={wheelMat} castShadow receiveShadow>
        <boxGeometry args={[1.75, 0.2, 4.4]} />
      </mesh>

      {/* Main Streamlined Body Lower Half */}
      <mesh position={[0, 0.52, 0]} material={bodyPaintMat} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.44, 4.2]} />
      </mesh>

      {/* Aerodynamic Front Nose Curved Cap */}
      <mesh position={[0, 0.52, -2.1]} rotation={[0, Math.PI / 2, Math.PI / 2]} material={bodyPaintMat}>
        <cylinderGeometry args={[0.85, 0.85, 0.44, 16, 1, false, 0, Math.PI]} />
      </mesh>

      {/* Aerodynamic Rear Cap */}
      <mesh position={[0, 0.52, 2.1]} rotation={[0, -Math.PI / 2, Math.PI / 2]} material={bodyPaintMat}>
        <cylinderGeometry args={[0.85, 0.85, 0.44, 16, 1, false, 0, Math.PI]} />
      </mesh>

      {/* Smart Cyan Accent Side Stripes */}
      <mesh position={[-0.86, 0.46, 0]} material={trimMat}>
        <boxGeometry args={[0.02, 0.12, 4.0]} />
      </mesh>
      <mesh position={[0.86, 0.46, 0]} material={trimMat}>
        <boxGeometry args={[0.02, 0.12, 4.0]} />
      </mesh>

      {/* ================= 2. PANORAMIC GLASS PASSENGER CABIN ================= */}
      {/* Continuous 360 Glass Greenhouse */}
      <mesh position={[0, 0.96, 0]} material={glassMat}>
        <boxGeometry args={[1.6, 0.46, 3.8]} />
      </mesh>

      {/* Roof Canopy Structure */}
      <mesh position={[0, 1.22, 0]} material={bodyPaintMat} castShadow>
        <boxGeometry args={[1.68, 0.08, 4.1]} />
      </mesh>

      {/* Photovoltaic Solar Panel Array on Roof */}
      <mesh position={[0, 1.27, 0.1]} material={solarMat} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 3.2]} />
      </mesh>

      {/* Digital Destination Marquee above windshield */}
      <mesh position={[0, 1.15, -1.95]} material={marqueeGlowMat}>
        <boxGeometry args={[1.2, 0.12, 0.04]} />
      </mesh>

      {/* Internal Passenger Seats (silhouettes inside glass) */}
      {[-0.8, -0.1, 0.6, 1.3].map((z, idx) => (
        <group key={idx} position={[0, 0.74, z]}>
          <mesh position={[-0.45, 0, 0]} material={trimMat}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
          </mesh>
          <mesh position={[0.45, 0, 0]} material={trimMat}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
          </mesh>
        </group>
      ))}

      {/* Interior Ambient Blue Mood Glow */}
      <pointLight position={[0, 0.9, 0]} intensity={1.8} distance={3.2} color="#38bdf8" />

      {/* ================= 3. ENCLOSED ELECTRIC WHEEL PODS ================= */}
      {/* Front Left */}
      <group position={[-0.88, 0.22, -1.3]}>
        <mesh ref={frontLeftWheelRef} rotation={[0, 0, Math.PI / 2]} material={rimMat}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 16]} />
        </mesh>
      </group>
      {/* Front Right */}
      <group position={[0.88, 0.22, -1.3]}>
        <mesh ref={frontRightWheelRef} rotation={[0, 0, Math.PI / 2]} material={rimMat}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 16]} />
        </mesh>
      </group>
      {/* Rear Left */}
      <group position={[-0.88, 0.22, 1.3]}>
        <mesh ref={rearLeftWheelRef} rotation={[0, 0, Math.PI / 2]} material={rimMat}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 16]} />
        </mesh>
      </group>
      {/* Rear Right */}
      <group position={[0.88, 0.22, 1.3]}>
        <mesh ref={rearRightWheelRef} rotation={[0, 0, Math.PI / 2]} material={rimMat}>
          <cylinderGeometry args={[0.32, 0.32, 0.2, 16]} />
        </mesh>
      </group>

      {/* ================= 4. LIGHTING & OPTICS ================= */}
      {/* Front Smart LED Lightbar */}
      <mesh position={[0, 0.5, -2.15]} material={lightGlowMat}>
        <boxGeometry args={[1.4, 0.06, 0.04]} />
      </mesh>
      {/* Rear Safety Lightbar */}
      <mesh position={[0, 0.5, 2.15]} material={taillightMat}>
        <boxGeometry args={[1.4, 0.06, 0.04]} />
      </mesh>

      {/* Underbody Transit Aura */}
      <pointLight position={[0, 0.06, 0]} intensity={2.8} distance={3.5} color="#0284c7" />
    </group>
  );
}
