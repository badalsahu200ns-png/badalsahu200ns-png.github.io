import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { DestinationConfig } from './TransportationConfig';

// 9 Dedicated Realistic 3D Vehicles (Prompt Specification)
import { ExecutiveHovercraft3D } from './vehicles/ExecutiveHovercraft3D';
import { ScoutDrone3D } from './vehicles/ScoutDrone3D';
import { MaglevTrain3D } from './vehicles/MaglevTrain3D';
import { SpaceExplorer3D } from './vehicles/SpaceExplorer3D';
import { ResearchSubmarine3D } from './vehicles/ResearchSubmarine3D';
import { HighAltitudeBalloon3D } from './vehicles/HighAltitudeBalloon3D';
import { ExpeditionBike3D } from './vehicles/ExpeditionBike3D';
import { NeuralTransitPod3D } from './vehicles/NeuralTransitPod3D';
import { AerialTransport3D } from './vehicles/AerialTransport3D';

// 9 Dedicated 3D Environments
import { SkylineEnvironment3D } from './environments/SkylineEnvironment3D';
import { InnovationLabEnvironment3D } from './environments/InnovationLabEnvironment3D';
import { MaglevTunnelEnvironment3D } from './environments/MaglevTunnelEnvironment3D';
import { ProjectUniverseEnvironment3D } from './environments/ProjectUniverseEnvironment3D';
import { OceanDepthEnvironment3D } from './environments/OceanDepthEnvironment3D';
import { StratosphereEnvironment3D } from './environments/StratosphereEnvironment3D';
import { DigitalTerrainEnvironment3D } from './environments/DigitalTerrainEnvironment3D';
import { NeuralNetworkEnvironment3D } from './environments/NeuralNetworkEnvironment3D';
import { AutonomousHighwayEnvironment3D } from './environments/AutonomousHighwayEnvironment3D';

interface TransportationSceneProps {
  config: DestinationConfig;
  progress: number;
  mouseOffset: { x: number; y: number };
  reducedMotion?: boolean;
}

/**
 * Vehicle Factory: strictly guarantees that each portfolio section gets its dedicated 3D vehicle
 * 01 HOVERCRAFT -> profile
 * 02 DRONE -> internships
 * 03 TRAIN -> experience
 * 04 SPACECRAFT -> projects
 * 05 SUBMARINE -> education
 * 06 BALLOON -> certifications
 * 07 MOTORCYCLE -> core-skills
 * 08 TRANSIT POD -> technical-skills
 * 09 JET -> contact
 */
function VehicleRenderer({
  tabId,
  throttle,
  banking,
  reducedMotion,
}: {
  tabId: string;
  throttle: number;
  banking: { x: number; y: number };
  reducedMotion: boolean;
}) {
  switch (tabId) {
    case 'profile':
      return <ExecutiveHovercraft3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'internships':
      return <ScoutDrone3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'experience':
      return <MaglevTrain3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'projects':
      return <SpaceExplorer3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'education':
      return <ResearchSubmarine3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'certifications':
      return <HighAltitudeBalloon3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'core-skills':
      return <ExpeditionBike3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'technical-skills':
      return <NeuralTransitPod3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    case 'contact':
      return <AerialTransport3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
    default:
      return <ExecutiveHovercraft3D throttle={throttle} banking={banking} reducedMotion={reducedMotion} />;
  }
}

/**
 * Environment Factory: strictly guarantees that each portfolio section gets its dedicated 3D environment
 */
function EnvironmentRenderer({
  tabId,
  progress,
  reducedMotion,
}: {
  tabId: string;
  progress: number;
  reducedMotion: boolean;
}) {
  switch (tabId) {
    case 'profile':
      return <SkylineEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'internships':
      return <InnovationLabEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'experience':
      return <MaglevTunnelEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'projects':
      return <ProjectUniverseEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'education':
      return <OceanDepthEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'certifications':
      return <StratosphereEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'core-skills':
      return <DigitalTerrainEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'technical-skills':
      return <NeuralNetworkEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    case 'contact':
      return <AutonomousHighwayEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
    default:
      return <SkylineEnvironment3D travelProgress={progress} reducedMotion={reducedMotion} />;
  }
}

/**
 * Cinematic Camera Rig: 4-phase camera path matching user prompt specifications
 * Phase 1 (0–1.2s, progress 0-0.24): Establishing 3/4 angle reveal swooping behind vehicle
 * Phase 2 (1.2–2.5s, progress 0.24-0.50): Acceleration run with FOV expansion
 * Phase 3 (2.5–3.8s, progress 0.50-0.76): Dynamic sweeping arc showing vehicle 3D profile & scenery parallax
 * Phase 4 (3.8–5.0s, progress 0.76-1.0): Deceleration & framing arrival at destination platform/gate
 */
function CinematicCameraRig({
  config,
  progress,
  mouseOffset,
  reducedMotion = false,
}: TransportationSceneProps) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...config.cameraStart));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, -10));

  const headlightTarget = useMemo(() => {
    const t = new THREE.Object3D();
    t.position.set(0, -0.4, -35);
    return t;
  }, []);

  useFrame((_, delta) => {
    // Total forward travel displacement
    const travelDistance = 35;
    const vehicleZ = -progress * travelDistance;

    // 4-Phase Camera Trajectory Offset
    let arcOffsetX: number;
    let arcOffsetY: number;
    let arcOffsetZ: number;

    if (progress < 0.24) {
      // Phase 1 (0–1.2s): Reveal from slight side 3/4 angle, easing into tail chase
      const p1 = progress / 0.24; // 0 to 1
      arcOffsetX = (1 - p1) * 1.8;
      arcOffsetY = (1 - p1) * 0.7;
      arcOffsetZ = 1.2;
    } else if (progress < 0.50) {
      // Phase 2 (1.2–2.5s): Acceleration run, camera pulls back and expands FOV
      const p2 = (progress - 0.24) / 0.26;
      arcOffsetX = 0;
      arcOffsetY = p2 * 0.3;
      arcOffsetZ = 0.6 + p2 * 0.8;
    } else if (progress < 0.76) {
      // Phase 3 (2.5–3.8s): Main cinematic dynamic arc! Gentle side sweep demonstrating 3D depth
      const p3 = (progress - 0.50) / 0.26;
      arcOffsetX = Math.sin(p3 * Math.PI) * 2.4;
      arcOffsetY = 0.3 + Math.sin(p3 * Math.PI) * 0.45;
      arcOffsetZ = 1.4 - p3 * 0.4;
    } else {
      // Phase 4 (3.8–5.0s): Approach destination, decelerate & center
      const p4 = (progress - 0.76) / 0.24;
      arcOffsetX = 0;
      arcOffsetY = (1 - p4) * 0.3;
      arcOffsetZ = (1 - p4) * 0.9;
    }

    const startPos = new THREE.Vector3(...config.cameraStart);
    const endPos = new THREE.Vector3(...config.cameraEnd);
    const baseCam = new THREE.Vector3().lerpVectors(startPos, endPos, progress);

    // Apply travel Z and arc offsets
    baseCam.x += arcOffsetX;
    baseCam.y += arcOffsetY;
    baseCam.z = vehicleZ + baseCam.z + arcOffsetZ;

    // Look-at point follows ahead of the vehicle
    const targetLook = new THREE.Vector3(
      arcOffsetX * 0.3,
      baseCam.y * 0.4,
      vehicleZ - 12
    );

    // Interactive mouse parallax
    if (!reducedMotion) {
      baseCam.x += mouseOffset.x * 1.4;
      baseCam.y += -mouseOffset.y * 0.9;
      targetLook.x += mouseOffset.x * 0.8;
    }

    // Smooth camera damping
    currentPos.current.lerp(baseCam, Math.min(1, delta * 4.5));
    currentLookAt.current.lerp(targetLook, Math.min(1, delta * 5.0));

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  const vehicleZ = -progress * 35;
  // Dynamic throttle: 0-1.2s ramping up, 1.2-3.8s full speed, 3.8-5.0s smooth landing deceleration
  const throttle = progress < 0.24 ? 0.4 + (progress / 0.24) * 0.6 : progress < 0.76 ? 1.0 : 0.5 - (progress - 0.76) * 2 * 0.3;

  return (
    <group position={[0, 0, vehicleZ]}>
      {/* Target for vehicle forward spotlights */}
      <primitive object={headlightTarget} />

      {/* 1. Forward High-Power Projector Headlight / Searchlight Rig */}
      <spotLight
        position={[0, 0.4, -1.8]}
        target={headlightTarget}
        intensity={config.id === 'education' ? 8.5 : config.id === 'projects' ? 9.0 : config.id === 'experience' ? 7.5 : 6.0}
        angle={Math.PI / 4.6}
        penumbra={0.7}
        distance={65}
        color={config.id === 'education' ? '#38bdf8' : config.id === 'core-skills' ? '#fef08a' : config.id === 'projects' ? '#ffffff' : '#ffffff'}
        castShadow
      />

      {/* 2. 3-Point Vehicle Radiance Light Rig */}
      <pointLight position={[0, 3.5, -3.5]} intensity={3.5} distance={18} color="#ffffff" />
      <pointLight position={[-3.5, 1.5, 0]} intensity={2.4} distance={14} color={config.primaryColor} />
      <pointLight position={[3.5, 2.0, 3.0]} intensity={2.6} distance={14} color={config.accentColor || '#ffffff'} />
      <pointLight position={[0, -1.5, 0]} intensity={2.0} distance={10} color={config.glowColor || config.primaryColor} />

      <VehicleRenderer
        tabId={config.id}
        throttle={throttle}
        banking={mouseOffset}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

export function TransportationScene({
  config,
  progress,
  mouseOffset,
  reducedMotion = false,
}: TransportationSceneProps) {
  // Section-tailored environmental lighting profiles
  const isSpace = config.id === 'contact';
  const isCampus = config.id === 'education';
  const isHighway = config.id === 'projects' || config.id === 'profile';
  const isSunrise = config.id === 'certifications';
  const isCanyon = config.id === 'core-skills';

  const ambientIntensity = isSpace ? 0.6 : isCampus ? 1.4 : isHighway ? 1.1 : 1.2;
  const sunIntensity = isSpace ? 3.5 : isCampus ? 3.2 : 2.8;
  const sunColor = isSunrise ? '#fef08a' : isCanyon ? '#fed7aa' : isCampus ? '#ffffff' : '#ffffff';
  const sunPosition: [number, number, number] = isSunrise
    ? [-35, 18, -35]
    : isCampus
    ? [25, 45, 15]
    : [20, 35, 25];

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: config.backgroundColor }}>
      <Canvas
        shadows
        camera={{ position: config.cameraStart, fov: 48 }}
        gl={{
          powerPreference: 'high-performance',
          antialias: true,
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={[1, 1.75]}
      >
        {/* Set explicit canvas clear color to prevent pitch-black clear */}
        <color attach="background" args={[config.backgroundColor]} />

        {/* Atmospheric Fog for cinematic scale & visible horizon */}
        <fog attach="fog" args={[config.fogColor, config.fogNear, config.fogFar]} />

        {/* Global Multi-Source Environmental Lighting Rig */}
        <ambientLight intensity={ambientIntensity} color={config.primaryColor} />
        <hemisphereLight groundColor={config.backgroundColor} color="#ffffff" intensity={isSpace ? 0.45 : 0.9} />
        <directionalLight
          position={sunPosition}
          intensity={sunIntensity}
          color={sunColor}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0001}
        />
        <directionalLight position={[-20, -10, -20]} intensity={1.2} color={config.accentColor || config.primaryColor} />

        {/* 1. Camera Flight, 3-Point Light Rig & 3D Vehicle */}
        <CinematicCameraRig
          config={config}
          progress={progress}
          mouseOffset={mouseOffset}
          reducedMotion={reducedMotion}
        />

        {/* 2. Themed 3D Environment with Depth Layers */}
        <EnvironmentRenderer
          tabId={config.id}
          progress={progress}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}

export default TransportationScene;
