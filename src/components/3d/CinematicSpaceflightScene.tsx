import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Spacecraft3D } from './Spacecraft3D';
import { SolarSystemEnvironment } from './SolarSystemEnvironment';
import { BadalTowerAndWorld } from './BadalTowerAndWorld';

export type CinematicFlightStage =
  | 'auth'
  | 'checklist'
  | 'countdown'
  | 'travel'
  | 'arrival'
  | 'landing'
  | 'landed'
  | 'world_active';

interface CinematicSpaceflightSceneProps {
  stage: CinematicFlightStage;
  flightProgress: number; // 0 (start) to 1.0 (arrival at BADAL//001 orbit)
  landingProgress: number; // 0 (start descent) to 1.0 (touchdown on Badal Tower)
  mouseOffset: { x: number; y: number };
  reducedMotion?: boolean;
  activeSection?: string | null;
}

const SECTION_ACCENT_LIGHTS: Record<string, string> = {
  profile: '#10b981',
  internships: '#06b6d4',
  experience: '#f59e0b',
  projects: '#76ff03',
  education: '#38bdf8',
  certifications: '#fbbf24',
  'core-skills': '#34d399',
  'technical-skills': '#22d3ee',
  contact: '#10b981',
};

function ContinuousFlightRig({
  stage,
  flightProgress,
  landingProgress,
  mouseOffset,
  reducedMotion = false,
}: CinematicSpaceflightSceneProps) {
  const { camera } = useThree();
  const currentCamPos = useRef(new THREE.Vector3(0, 1.2, 5.5));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, -10));

  useFrame((state, delta) => {
    let targetCamX = 0;
    let targetCamY = 1.3;
    let targetCamZ = 5.5;
    let targetLookX = 0;
    let targetLookY = 0.2;
    let targetLookZ = -10;

    // Mouse parallax
    const px = reducedMotion ? 0 : mouseOffset.x * 1.2;
    const py = reducedMotion ? 0 : -mouseOffset.y * 0.8;

    if (stage === 'auth' || stage === 'checklist') {
      // 1. Earth Launchpad & Badal Sahu Techworks HQ View: Frames both HQ building + signage and rocket
      targetCamX = 1.5 + px;
      targetCamY = 1.2 + py;
      targetCamZ = 5.2;
      targetLookX = -1.1;
      targetLookY = 0.9;
      targetLookZ = -0.2;
    } else if (stage === 'countdown') {
      // 2. Pre-Ignition / Ignition Shake Close-Up
      const shake = (Math.random() - 0.5) * 0.05;
      targetCamX = 1.8 + px + shake;
      targetCamY = 0.4 + py + shake;
      targetCamZ = 3.0;
      targetLookX = 0;
      targetLookY = 0.5;
      targetLookZ = 0;
    } else if (stage === 'travel') {
      // 3. Phase A Solar System Flight: Rocket moves from Z = 0 to Z = -135
      const shipZ = -flightProgress * 135;

      if (flightProgress < 0.15) {
        // Initial Liftoff: Vertical ascent transitioning to horizontal
        targetCamX = 0 + px;
        targetCamY = 1.4 + py;
        targetCamZ = shipZ + 4.8;
        targetLookX = 0;
        targetLookY = 0.2;
        targetLookZ = shipZ - 10;
      } else if (flightProgress < 0.72) {
        // High-Speed Solar System Travel: Dynamic rear-quarter chase past Sun & 8 planets
        targetCamX = (flightProgress > 0.4 ? 1.0 : -0.8) + px;
        targetCamY = 1.3 + py;
        targetCamZ = shipZ + 6.0;
        targetLookX = 0;
        targetLookY = 0.2;
        targetLookZ = shipZ - 20;
      } else if (flightProgress < 0.89) {
        // Scene 4 — New World & Energy Portal Turn: Camera follows rocket turning toward portal
        const turnT = (flightProgress - 0.72) / 0.17;
        targetCamX = THREE.MathUtils.lerp(1.0, -1.6, Math.sin(turnT * Math.PI)) + px;
        targetCamY = THREE.MathUtils.lerp(1.3, 1.9, turnT) + py;
        targetCamZ = shipZ + 6.2;
        targetLookX = 0;
        targetLookY = 0.7;
        targetLookZ = -120; // Framed on Energy Portal
      } else {
        // Scene 5 — Portal Emergence & Arrival at BADAL//001
        const arrivalT = (flightProgress - 0.89) / 0.11;
        targetCamX = THREE.MathUtils.lerp(-0.4, 0.8, arrivalT) + px;
        targetCamY = THREE.MathUtils.lerp(1.9, 1.5, arrivalT) + py;
        targetCamZ = shipZ + THREE.MathUtils.lerp(6.2, 11.0, arrivalT);
        targetLookX = 0;
        targetLookY = 0.5;
        targetLookZ = -145; // Looking directly at BADAL//001 planet
      }
    } else if (stage === 'arrival') {
      // 4. Pilot Welcome Screen Orbital Holding Staging Position:
      // Rocket sits at [1.8, 1.2, -135] framing the central hero title smoothly
      targetCamX = 0.2 + px * 0.5;
      targetCamY = 1.4 + py * 0.5;
      targetCamZ = -124;
      targetLookX = 0;
      targetLookY = 0.5;
      targetLookZ = -145;
    } else if (stage === 'landing') {
      // 5. Phase B Landing Sequence: Continuous descent from orbit to Badal Tower platform
      // Landing progress 0.0 -> 1.0 (8 to 12s)
      if (landingProgress < 0.35) {
        // Atmospheric Entry: Tail chase through re-entry plasma
        const p1 = landingProgress / 0.35;
        const curZ = THREE.MathUtils.lerp(-135, -138, p1);
        targetCamX = 0 + px;
        targetCamY = THREE.MathUtils.lerp(1.4, 2.5, p1) + py;
        targetCamZ = curZ + 5.5;
        targetLookX = 0;
        targetLookY = THREE.MathUtils.lerp(0.5, 3.5, p1);
        targetLookZ = -145;
      } else if (landingProgress < 0.75) {
        // Tower Approach: Badal Tower dominates view, rocket aligns with landing deck
        const p2 = (landingProgress - 0.35) / 0.4;
        const curZ = THREE.MathUtils.lerp(-138, -141, p2);
        targetCamX = 0.6 + px;
        targetCamY = THREE.MathUtils.lerp(2.5, 6.2, p2) + py;
        targetCamZ = curZ + 5.0;
        targetLookX = 0;
        targetLookY = THREE.MathUtils.lerp(3.5, 6.5, p2);
        targetLookZ = -143;
      } else {
        // Touchdown on platform: Camera eases into dramatic quarter view of touchdown
        const p3 = (landingProgress - 0.75) / 0.25;
        targetCamX = THREE.MathUtils.lerp(0.6, 2.8, p3) + px;
        targetCamY = THREE.MathUtils.lerp(6.2, 7.8, p3) + py;
        targetCamZ = THREE.MathUtils.lerp(-136, -137, p3);
        targetLookX = 0;
        targetLookY = 7.5; // Level with landing deck
        targetLookZ = -142.4;
      }
    } else if (stage === 'landed' || stage === 'world_active') {
      // 6. World Active Panoramic Exploration View:
      // Continuous orbital drift showcasing rotating Badal's World, Badal Tower, and the landed rocket!
      const orbitAngle = reducedMotion ? 0 : state.clock.elapsedTime * 0.14;
      targetCamX = 2.8 + Math.sin(orbitAngle) * 2.4 + px;
      targetCamY = 8.6 + Math.cos(orbitAngle * 0.7) * 0.6 + py;
      targetCamZ = -135.2 + Math.cos(orbitAngle) * 1.2;
      targetLookX = 0;
      targetLookY = 7.0;
      targetLookZ = -144.5;
    }

    // Smooth camera interpolation
    const easeRate = Math.min(1, delta * 3.8);
    currentCamPos.current.x += (targetCamX - currentCamPos.current.x) * easeRate;
    currentCamPos.current.y += (targetCamY - currentCamPos.current.y) * easeRate;
    currentCamPos.current.z += (targetCamZ - currentCamPos.current.z) * easeRate;

    currentLookAt.current.x += (targetLookX - currentLookAt.current.x) * easeRate;
    currentLookAt.current.y += (targetLookY - currentLookAt.current.y) * easeRate;
    currentLookAt.current.z += (targetLookZ - currentLookAt.current.z) * easeRate;

    camera.position.copy(currentCamPos.current);
    camera.lookAt(currentLookAt.current);
  });

  // Calculate Rocket Transform across all phases:
  let shipX = 0;
  let shipY = 0;
  let shipZ = 0;
  let shipRotX = 0;
  let shipRotY = 0;
  let shipRotZ = 0;
  let throttle = 0;
  let landingGear = 0;
  let reentryGlow = 0;

  if (stage === 'auth' || stage === 'checklist') {
    // Standing vertically on Earth launchpad
    shipX = 0;
    shipY = 0.4;
    shipZ = 0;
    shipRotX = -Math.PI / 2; // Pointing straight UP toward sky
    shipRotY = 0;
    shipRotZ = 0;
    throttle = 0.05;
    landingGear = 1.0;
  } else if (stage === 'countdown') {
    // Ignition plume roar
    shipX = 0;
    shipY = 0.45;
    shipZ = 0;
    shipRotX = -Math.PI / 2;
    shipRotY = 0;
    shipRotZ = 0;
    throttle = 0.85;
    landingGear = 1.0;
  } else if (stage === 'travel') {
    shipZ = -flightProgress * 135;

    if (flightProgress < 0.15) {
      // Tilting from vertical launch to horizontal flight vector
      const tilt = flightProgress / 0.15;
      shipX = 0;
      shipY = tilt * 0.8;
      shipRotX = THREE.MathUtils.lerp(-Math.PI / 2, 0, tilt);
      shipRotY = 0;
      shipRotZ = 0;
      throttle = 1.0;
      landingGear = 1.0 - tilt; // Retract landing gear
    } else if (flightProgress < 0.72) {
      // Warp flight past solar system planets
      shipX = (reducedMotion ? 0 : mouseOffset.x * 0.4);
      shipY = Math.sin(flightProgress * Math.PI * 4) * 0.3;
      shipRotX = 0;
      shipRotY = 0;
      shipRotZ = (reducedMotion ? 0 : -mouseOffset.x * 0.15);
      throttle = 1.0;
      landingGear = 0;
    } else if (flightProgress < 0.89) {
      // Scene 4: Rocket banks & turns toward Energy Portal at Z=-120
      const turnT = (flightProgress - 0.72) / 0.17;
      const bank = Math.sin(turnT * Math.PI);
      shipX = THREE.MathUtils.lerp(0, -0.8, bank);
      shipY = THREE.MathUtils.lerp(0.3, 0.7, turnT);
      shipRotX = 0;
      shipRotY = bank * 0.28;
      shipRotZ = bank * -0.42;
      throttle = 1.0;
      landingGear = 0;
    } else {
      // Scene 5: Emergence through portal toward BADAL//001
      const arr = (flightProgress - 0.89) / 0.11;
      shipX = THREE.MathUtils.lerp(0, 1.8, arr);
      shipY = THREE.MathUtils.lerp(0.7, 0.9, arr);
      shipRotX = 0;
      shipRotY = -arr * 0.25;
      shipRotZ = arr * 0.08;
      throttle = THREE.MathUtils.lerp(1.0, 0.35, arr);
      landingGear = 0;
    }
  } else if (stage === 'arrival') {
    // Stable orbital holding loop beside BADAL//001
    shipX = 1.8;
    shipY = 0.9;
    shipZ = -135;
    shipRotX = 0;
    shipRotY = -0.25;
    shipRotZ = 0.08;
    throttle = 0.35;
    landingGear = 0;
  } else if (stage === 'landing') {
    // Phase B: From orbital holding [1.8, 0.9, -135] to Badal Tower Landing Deck [0, 7.5, -142.4]
    if (landingProgress < 0.35) {
      // Re-entry atmospheric descent
      const p1 = landingProgress / 0.35;
      shipX = THREE.MathUtils.lerp(1.8, 0.4, p1);
      shipY = THREE.MathUtils.lerp(0.9, 2.5, p1);
      shipZ = THREE.MathUtils.lerp(-135, -138, p1);
      // Pitching down into atmosphere
      shipRotX = THREE.MathUtils.lerp(0, 0.35, p1);
      shipRotY = THREE.MathUtils.lerp(-0.25, 0, p1);
      shipRotZ = 0;
      throttle = 1.0;
      reentryGlow = Math.sin(p1 * Math.PI); // Plasma sheath peaks mid-reentry
      landingGear = 0;
    } else if (landingProgress < 0.75) {
      // Corridor approach to Badal Tower
      const p2 = (landingProgress - 0.35) / 0.4;
      shipX = THREE.MathUtils.lerp(0.4, 0, p2);
      shipY = THREE.MathUtils.lerp(2.5, 7.2, p2);
      shipZ = THREE.MathUtils.lerp(-138, -141.5, p2);
      // Leveling out craft & deploying landing gear
      shipRotX = THREE.MathUtils.lerp(0.35, -0.15, p2);
      shipRotY = 0;
      shipRotZ = 0;
      throttle = 0.55;
      reentryGlow = 0;
      landingGear = p2; // Hydraulic struts extending
    } else {
      // Touchdown onto Landing Deck [0, 7.5, -142.4]
      const p3 = (landingProgress - 0.75) / 0.25;
      shipX = 0;
      shipY = THREE.MathUtils.lerp(7.2, 7.6, p3);
      shipZ = THREE.MathUtils.lerp(-141.5, -142.4, p3);
      shipRotX = THREE.MathUtils.lerp(-0.15, 0, p3); // Perfectly horizontal
      shipRotY = 0;
      shipRotZ = 0;
      throttle = THREE.MathUtils.lerp(0.55, 0.1, p3);
      landingGear = 1.0;
    }
  } else if (stage === 'landed' || stage === 'world_active') {
    // Securely docked on Badal Tower Landing Deck Alpha
    shipX = 0;
    shipY = 7.6;
    shipZ = -142.4;
    shipRotX = 0;
    shipRotY = 0;
    shipRotZ = 0;
    throttle = 0.05; // Idling thruster rings
    landingGear = 1.0;
  }

  return (
    <group position={[shipX, shipY, shipZ]} rotation={[shipRotX, shipRotY, shipRotZ]}>
      <Spacecraft3D
        throttle={throttle}
        banking={stage === 'travel' ? mouseOffset : { x: 0, y: 0 }}
        reducedMotion={reducedMotion}
        landingGear={landingGear}
        reentryGlow={reentryGlow}
      />
    </group>
  );
}

export function CinematicSpaceflightScene({
  stage,
  flightProgress,
  landingProgress,
  mouseOffset,
  reducedMotion = false,
  activeSection = null,
}: CinematicSpaceflightSceneProps) {
  const accentColor = activeSection ? SECTION_ACCENT_LIGHTS[activeSection] || '#10b981' : '#06b6d4';

  return (
    <div className="absolute inset-0 w-full h-full bg-[#020408]">
      <Canvas
        camera={{ position: [0, 1.2, 5.5], fov: 52 }}
        gl={{ powerPreference: 'high-performance', antialias: true, alpha: false }}
        dpr={[1, 1.75]}
      >
        {/* Lighting Setup */}
        <ambientLight intensity={0.45} color="#0c4a6e" />
        <directionalLight position={[25, 35, 20]} intensity={2.6} color="#f8fafc" />
        <directionalLight position={[-20, -10, -30]} intensity={1.35} color={accentColor} />

        {/* 1. Camera & Continuous Reusable Spacecraft Rig */}
        <ContinuousFlightRig
          stage={stage}
          flightProgress={flightProgress}
          landingProgress={landingProgress}
          mouseOffset={mouseOffset}
          reducedMotion={reducedMotion}
        />

        {/* 2. Earth, Sun & 8 Recognizable Solar System Planets */}
        <SolarSystemEnvironment
          stage={stage}
          progress={flightProgress}
          reducedMotion={reducedMotion}
        />

        {/* 3. Futuristic Country BADAL//001 & BADAL TOWER */}
        {/* Always present as the destination exoplanet world at Z = -145 */}
        <BadalTowerAndWorld
          landingProgress={landingProgress}
          worldActive={stage === 'world_active' || stage === 'landed'}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}

export default CinematicSpaceflightScene;
