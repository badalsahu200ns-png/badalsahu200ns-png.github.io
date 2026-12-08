import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { JourneyStageId, RiderPosture } from './TransportationConfig';

interface RiderAvatar3DProps {
  stage: JourneyStageId;
  stageProgress: number;
  posture: RiderPosture;
  seatOffset: [number, number, number];
  boardingSideOffset: [number, number, number];
  steering: number;
  primaryColor: string;
  reducedMotion?: boolean;
}

/**
 * Articulated 3D Explorer / Pilot Avatar synchronized with all 8 journey stages:
 * - Standing & walking during arrival/boarding/exit
 * - Seated passenger / cockpit pilot / motorcycle riding posture during transit
 */
export function RiderAvatar3D({
  stage,
  stageProgress,
  posture,
  seatOffset,
  boardingSideOffset,
  steering,
  primaryColor,
  reducedMotion = false,
}: RiderAvatar3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armLRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Group>(null);
  const legRRef = useRef<THREE.Group>(null);

  const suitMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        metalness: 0.6,
        roughness: 0.35,
      }),
    []
  );

  const trimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.75,
        roughness: 0.25,
      }),
    []
  );

  const visorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: primaryColor,
        emissive: primaryColor,
        emissiveIntensity: 1.8,
        metalness: 0.9,
        roughness: 0.1,
      }),
    [primaryColor]
  );

  useFrame((state) => {
    if (!rootRef.current || !torsoRef.current || !armLRef.current || !armRRef.current || !legLRef.current || !legRRef.current) {
      return;
    }

    const t = state.clock.elapsedTime;
    const isInside =
      stage === 'RIDING' || stage === 'JOURNEY' || stage === 'ARRIVAL';

    // Target position relative to vehicle
    let px = seatOffset[0];
    let py = seatOffset[1];
    let pz = seatOffset[2];
    let bodyYaw = 0;

    if (stage === 'VEHICLE_ARRIVAL' || stage === 'BOARDING') {
      // Wait on boarding pad beside vehicle
      px = boardingSideOffset[0];
      py = boardingSideOffset[1];
      pz = boardingSideOffset[2];
      bodyYaw = boardingSideOffset[0] < 0 ? -Math.PI / 2 : Math.PI / 2;
    } else if (stage === 'ENTRY') {
      // Walk/board from boarding pad into seat
      const ease = THREE.MathUtils.smoothstep(stageProgress, 0, 1);
      px = THREE.MathUtils.lerp(boardingSideOffset[0], seatOffset[0], ease);
      py = THREE.MathUtils.lerp(boardingSideOffset[1], seatOffset[1] + 0.15 * Math.sin(ease * Math.PI), ease);
      pz = THREE.MathUtils.lerp(boardingSideOffset[2], seatOffset[2], ease);
      bodyYaw = THREE.MathUtils.lerp(
        boardingSideOffset[0] < 0 ? -Math.PI / 2 : Math.PI / 2,
        0,
        ease
      );
    } else if (stage === 'EXIT' || stage === 'DESTINATION_REVEAL') {
      const ease = stage === 'EXIT' ? THREE.MathUtils.smoothstep(stageProgress, 0, 1) : 1;
      px = THREE.MathUtils.lerp(seatOffset[0], -1.8, ease);
      py = THREE.MathUtils.lerp(seatOffset[1], 0, ease);
      pz = THREE.MathUtils.lerp(seatOffset[2], 0, ease);
      bodyYaw = THREE.MathUtils.lerp(0, Math.PI, ease);
    }

    rootRef.current.position.set(px, py, pz);
    rootRef.current.rotation.y = bodyYaw;

    // Articulated limb postures
    let torsoPitch = 0;
    let armPitchL = 0.05;
    let armPitchR = 0.05;
    let armSpread = 0;
    let legPitchL = 0;
    let legPitchR = 0;
    let legSpread = 0;

    if (stage === 'ENTRY' || stage === 'EXIT') {
      // Walking stride animation
      const walkSwing = reducedMotion ? 0 : Math.sin(t * 10) * 0.55;
      legPitchL = walkSwing;
      legPitchR = -walkSwing;
      armPitchL = -walkSwing * 0.7;
      armPitchR = walkSwing * 0.7;
      torsoPitch = -0.06;
    } else if (isInside) {
      if (posture === 'motorcycle') {
        // Aggressive forward-leaning motorcycle riding posture
        torsoPitch = -0.52;
        armPitchL = 1.05 - steering * 0.12;
        armPitchR = 1.05 + steering * 0.12;
        armSpread = 0.22;
        legPitchL = 0.75;
        legPitchR = 0.75;
        legSpread = 0.26;
        rootRef.current.rotation.z = -steering * 0.22;
      } else if (posture === 'standing') {
        // Standing upright in balloon basket gripping burner rail
        armPitchL = 0.45;
        armPitchR = 0.45;
        armSpread = 0.12;
      } else {
        // Seated passenger / cockpit pilot posture
        torsoPitch = posture === 'cockpit' ? -0.14 : -0.05;
        armPitchL = 0.85;
        armPitchR = 0.85;
        armSpread = 0.1;
        legPitchL = 1.38;
        legPitchR = 1.38;
        legSpread = 0.08;
        rootRef.current.rotation.z = -steering * 0.08;
      }
    } else {
      // Standing idle with subtle breathing
      torsoPitch = reducedMotion ? 0 : Math.sin(t * 2.5) * 0.03;
      rootRef.current.rotation.z = 0;
    }

    torsoRef.current.rotation.x = torsoPitch;
    armLRef.current.rotation.set(armPitchL, 0, armSpread);
    armRRef.current.rotation.set(armPitchR, 0, -armSpread);
    legLRef.current.rotation.set(legPitchL, 0, legSpread);
    legRRef.current.rotation.set(legPitchR, 0, -legSpread);

    if (headRef.current && !reducedMotion) {
      headRef.current.rotation.y = steering * 0.25 + (isInside ? 0 : Math.sin(t * 1.4) * 0.12);
    }
  });

  // Ground-to-waist ~0.46 so standing feet rest cleanly at y=0
  return (
    <group ref={rootRef} scale={[0.72, 0.72, 0.72]}>
      {/* Torso + Helmet + Arms pivot at hips (y = 0.48) */}
      <group ref={torsoRef} position={[0, 0.48, 0]}>
        {/* Chest armor */}
        <mesh position={[0, 0.22, 0]} material={suitMat} castShadow>
          <boxGeometry args={[0.34, 0.42, 0.22]} />
        </mesh>
        {/* Glowing chest telemetry strip */}
        <mesh position={[0, 0.24, -0.12]} material={visorMat}>
          <boxGeometry args={[0.16, 0.08, 0.02]} />
        </mesh>
        {/* Shoulder pads */}
        <mesh position={[0, 0.38, 0]} material={trimMat}>
          <boxGeometry args={[0.42, 0.08, 0.24]} />
        </mesh>

        {/* Helmet & Glowing Pilot Visor */}
        <group ref={headRef} position={[0, 0.56, 0]}>
          <mesh material={trimMat} castShadow>
            <sphereGeometry args={[0.145, 16, 14]} />
          </mesh>
          <mesh position={[0, 0.01, -0.09]} material={visorMat}>
            <boxGeometry args={[0.2, 0.09, 0.12]} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={armLRef} position={[-0.22, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]} material={suitMat} castShadow>
            <cylinderGeometry args={[0.055, 0.048, 0.36, 10]} />
          </mesh>
          <mesh position={[0, -0.35, 0]} material={trimMat}>
            <sphereGeometry args={[0.055, 8, 8]} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={armRRef} position={[0.22, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]} material={suitMat} castShadow>
            <cylinderGeometry args={[0.055, 0.048, 0.36, 10]} />
          </mesh>
          <mesh position={[0, -0.35, 0]} material={trimMat}>
            <sphereGeometry args={[0.055, 8, 8]} />
          </mesh>
        </group>
      </group>

      {/* Left Leg */}
      <group ref={legLRef} position={[-0.1, 0.46, 0]}>
        <mesh position={[0, -0.22, 0]} material={suitMat} castShadow>
          <cylinderGeometry args={[0.068, 0.055, 0.44, 10]} />
        </mesh>
        <mesh position={[0, -0.44, -0.03]} material={trimMat}>
          <boxGeometry args={[0.11, 0.07, 0.18]} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={legRRef} position={[0.1, 0.46, 0]}>
        <mesh position={[0, -0.22, 0]} material={suitMat} castShadow>
          <cylinderGeometry args={[0.068, 0.055, 0.44, 10]} />
        </mesh>
        <mesh position={[0, -0.44, -0.03]} material={trimMat}>
          <boxGeometry args={[0.11, 0.07, 0.18]} />
        </mesh>
      </group>
    </group>
  );
}

export default RiderAvatar3D;
