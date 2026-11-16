import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCarbonFiberTexture, getBrushedMetalTexture } from '../textures/pbrTextures';

interface VehicleProps {
  throttle?: number;
  banking?: { x: number; y: number };
  reducedMotion?: boolean;
}

/**
 * 06 CERTIFICATES — AERIAL TRANSPORT
 * Advanced Futuristic Supersonic Sky Cruiser
 * - Sculpted delta-wing lifting-body aerodynamic fuselage
 * - Forward aerodynamic canards and canted twin tail stabilizers
 * - Tinted polarized gold-reflecting cockpit canopy
 * - Twin vectoring ion/plasma jet engines with pulsating exhaust plumes
 * - Flashing wingtip navigation strobes (red port / green starboard)
 * - Dynamic aerial banking, climb pitch, and atmospheric flight physics
 */
export function AerialTransport3D({
  throttle = 0.9,
  banking = { x: 0, y: 0 },
  reducedMotion = false,
}: VehicleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftEnginePlumeRef = useRef<THREE.Mesh>(null);
  const rightEnginePlumeRef = useRef<THREE.Mesh>(null);
  const leftVortexRef = useRef<THREE.Mesh>(null);
  const rightVortexRef = useRef<THREE.Mesh>(null);
  const portStrobeRef = useRef<THREE.PointLight>(null);
  const stbdStrobeRef = useRef<THREE.PointLight>(null);

  const carbonMap = useMemo(() => getCarbonFiberTexture(), []);
  const metalMap = useMemo(() => getBrushedMetalTexture(), []);

  // Materials
  const titaniumHullMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e293b',
    map: metalMap,
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 1.6,
  }), [metalMap]);

  const goldAccentMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#f59e0b',
    emissive: '#d97706',
    emissiveIntensity: 0.6,
    metalness: 0.92,
    roughness: 0.15,
  }), []);

  const carbonMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#0f172a',
    map: carbonMap,
    metalness: 0.9,
    roughness: 0.25,
  }), [carbonMap]);

  const canopyGlassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: '#fbbf24',
    transmission: 0.75,
    opacity: 0.9,
    transparent: true,
    roughness: 0.04,
    metalness: 0.3,
    ior: 1.6,
  }), []);

  const ionGlowMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00e5ff',
    transparent: true,
    opacity: 0.85,
  }), []);

  const vaporMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#e2e8f0',
    transparent: true,
    opacity: 0.4,
  }), []);

  useFrame((state) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      // Dynamic aircraft flight banking, pitch climb, and gentle turbulence
      const targetRoll = -banking.x * 0.55;
      const targetPitch = banking.y * 0.35 + 0.08; // slight upward climb angle
      const targetYaw = -banking.x * 0.22;

      groupRef.current.rotation.z += (targetRoll - groupRef.current.rotation.z) * 0.1;
      groupRef.current.rotation.x += (targetPitch - groupRef.current.rotation.x) * 0.1;
      groupRef.current.rotation.y += (targetYaw - groupRef.current.rotation.y) * 0.1;

      // High-altitude atmospheric wave bob
      const altitudeWave = Math.sin(t * 2.5) * 0.04 + Math.sin(t * 8) * 0.008;
      groupRef.current.position.y = altitudeWave;
    }

    // Engine exhaust plasma plume pulse
    const pulse = 0.88 + Math.sin(t * 35) * 0.12;
    const plumeLength = Math.max(0.8, throttle * pulse * 3.2);
    if (leftEnginePlumeRef.current) leftEnginePlumeRef.current.scale.set(1, plumeLength, 1);
    if (rightEnginePlumeRef.current) rightEnginePlumeRef.current.scale.set(1, plumeLength, 1);

    // Wingtip vapor trails
    if (leftVortexRef.current && rightVortexRef.current) {
      const vPulse = 1.0 + Math.sin(t * 12) * 0.2;
      leftVortexRef.current.scale.set(1, vPulse, 1);
      rightVortexRef.current.scale.set(1, vPulse, 1);
    }

    // Strobe lights (1 Hz blink)
    const flash = Math.sin(t * 7) > 0.4;
    if (portStrobeRef.current) portStrobeRef.current.intensity = flash ? 3.0 : 0.2;
    if (stbdStrobeRef.current) stbdStrobeRef.current.intensity = flash ? 3.0 : 0.2;
  });

  return (
    <group ref={groupRef} scale={[1.15, 1.15, 1.15]}>
      {/* ================= 1. CENTRAL FUSELAGE ================= */}
      {/* Main Streamlined Lifting Body */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={titaniumHullMat} castShadow>
        <coneGeometry args={[0.7, 4.4, 6]} />
      </mesh>

      {/* Cockpit Canopy */}
      <mesh position={[0, 0.22, -0.6]} rotation={[-0.15, 0, 0]} material={canopyGlassMat}>
        <sphereGeometry args={[0.34, 16, 16]} />
      </mesh>

      {/* Nose Cone Probe */}
      <mesh position={[0, 0, -2.5]} rotation={[Math.PI / 2, 0, 0]} material={goldAccentMat}>
        <cylinderGeometry args={[0.02, 0.08, 0.8, 8]} />
      </mesh>

      {/* ================= 2. DELTA WINGS & CANARDS ================= */}
      {/* Main Swept Delta Wing Structure */}
      <mesh position={[0, -0.04, 0.5]} material={titaniumHullMat} castShadow>
        <boxGeometry args={[4.2, 0.08, 2.2]} />
      </mesh>

      {/* Wing Leading Edge Sweeps */}
      <mesh position={[-1.2, -0.04, 0.2]} rotation={[0, -0.4, 0]} material={carbonMat}>
        <boxGeometry args={[1.8, 0.07, 1.2]} />
      </mesh>
      <mesh position={[1.2, -0.04, 0.2]} rotation={[0, 0.4, 0]} material={carbonMat}>
        <boxGeometry args={[1.8, 0.07, 1.2]} />
      </mesh>

      {/* Forward Aerodynamic Canards */}
      <mesh position={[-0.7, 0.05, -1.0]} rotation={[0, -0.3, 0]} material={goldAccentMat}>
        <boxGeometry args={[0.7, 0.04, 0.45]} />
      </mesh>
      <mesh position={[0.7, 0.05, -1.0]} rotation={[0, 0.3, 0]} material={goldAccentMat}>
        <boxGeometry args={[0.7, 0.04, 0.45]} />
      </mesh>

      {/* Winglet Vertical Stabilizers (Wingtip fins) */}
      <mesh position={[-2.1, 0.25, 0.7]} rotation={[0, 0, -0.18]} material={carbonMat}>
        <boxGeometry args={[0.06, 0.6, 0.9]} />
      </mesh>
      <mesh position={[2.1, 0.25, 0.7]} rotation={[0, 0, 0.18]} material={carbonMat}>
        <boxGeometry args={[0.06, 0.6, 0.9]} />
      </mesh>

      {/* Twin Canted Central Vertical Stabilizers */}
      <mesh position={[-0.45, 0.45, 1.2]} rotation={[0, 0, -0.22]} material={titaniumHullMat} castShadow>
        <boxGeometry args={[0.06, 0.85, 1.1]} />
      </mesh>
      <mesh position={[0.45, 0.45, 1.2]} rotation={[0, 0, 0.22]} material={titaniumHullMat} castShadow>
        <boxGeometry args={[0.06, 0.85, 1.1]} />
      </mesh>

      {/* ================= 3. TWIN SCRAMJET / ION ENGINES ================= */}
      {/* Left Engine Nacelle */}
      <mesh position={[-0.6, -0.05, 1.1]} rotation={[Math.PI / 2, 0, 0]} material={titaniumHullMat} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 1.8, 16]} />
      </mesh>
      {/* Right Engine Nacelle */}
      <mesh position={[0.6, -0.05, 1.1]} rotation={[Math.PI / 2, 0, 0]} material={titaniumHullMat} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 1.8, 16]} />
      </mesh>

      {/* Left Ion Plasma Exhaust Plume */}
      <mesh ref={leftEnginePlumeRef} position={[-0.6, -0.05, 2.3]} rotation={[Math.PI / 2, 0, 0]} material={ionGlowMat}>
        <coneGeometry args={[0.22, 1.4, 16]} />
      </mesh>
      {/* Right Ion Plasma Exhaust Plume */}
      <mesh ref={rightEnginePlumeRef} position={[0.6, -0.05, 2.3]} rotation={[Math.PI / 2, 0, 0]} material={ionGlowMat}>
        <coneGeometry args={[0.22, 1.4, 16]} />
      </mesh>

      {/* Wingtip Condensation Vapor Lines */}
      <mesh ref={leftVortexRef} position={[-2.1, 0.15, 2.4]} rotation={[Math.PI / 2, 0, 0]} material={vaporMat}>
        <cylinderGeometry args={[0.02, 0.04, 3.2, 8]} />
      </mesh>
      <mesh ref={rightVortexRef} position={[2.1, 0.15, 2.4]} rotation={[Math.PI / 2, 0, 0]} material={vaporMat}>
        <cylinderGeometry args={[0.02, 0.04, 3.2, 8]} />
      </mesh>

      {/* ================= 4. NAVIGATION STROBES & LIGHTS ================= */}
      {/* Port Wingtip Red Strobe */}
      <pointLight ref={portStrobeRef} position={[-2.12, 0.55, 0.7]} color="#ef4444" intensity={2.5} distance={6} />
      {/* Starboard Wingtip Green Strobe */}
      <pointLight ref={stbdStrobeRef} position={[2.12, 0.55, 0.7]} color="#10b981" intensity={2.5} distance={6} />
      {/* Engine Bay Radiance */}
      <pointLight position={[0, -0.1, 2.0]} color="#00e5ff" intensity={4.5} distance={7} />
    </group>
  );
}
