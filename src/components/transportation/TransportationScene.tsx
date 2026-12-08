import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  type DestinationConfig,
  type CameraMode,
  getJourneyStage,
} from './TransportationConfig';
import { GLBVehicleRenderer } from './GLBVehicleRenderer';
import { RiderAvatar3D } from './RiderAvatar3D';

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
  cameraMode: CameraMode;
  steering: number; // -1 (left) to +1 (right)
  lateralX: number; // -3.5 to +3.5
  throttle: number; // 0 to 1.4
  mouseOffset: { x: number; y: number };
  reducedMotion?: boolean;
}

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
 * Boarding & Destination Station Platforms at z = 0 (origin) and z = -35 (arrival)
 */
function StationPlatforms({ config }: { config: DestinationConfig }) {
  return (
    <group>
      {/* Departure Boarding Station (z = 0) */}
      <group position={[0, -0.25, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[3.4, 3.8, 0.2, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.8, 3.05, 32]} />
          <meshBasicMaterial color={config.primaryColor} transparent opacity={0.65} />
        </mesh>
        {/* Boarding beacon posts */}
        {[-2.4, 2.4].map((x, idx) => (
          <mesh key={idx} position={[x, 0.65, -0.5]}>
            <cylinderGeometry args={[0.06, 0.08, 1.2, 8]} />
            <meshStandardMaterial color={config.primaryColor} emissive={config.primaryColor} emissiveIntensity={1.6} />
          </mesh>
        ))}
        <group position={[0, 0.13, 2.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <Text fontSize={0.24} color={config.primaryColor} anchorX="center" anchorY="middle">
            {config.departureStation.toUpperCase()}
          </Text>
        </group>
      </group>

      {/* Arrival Destination Terminal (z = -35) */}
      <group position={[0, -0.25, -35]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[4.2, 4.8, 0.25, 8]} />
          <meshStandardMaterial color="#0b1220" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.2, 3.5, 32]} />
          <meshBasicMaterial color={config.accentColor} transparent opacity={0.8} />
        </mesh>
        {/* Arch Gate framing destination (positioned cleanly above ground, non-overlapping with horizon banners) */}
        <mesh position={[0, 2.2, -2.2]}>
          <torusGeometry args={[3.4, 0.14, 12, 36, Math.PI]} />
          <meshStandardMaterial color={config.primaryColor} emissive={config.primaryColor} emissiveIntensity={1.4} />
        </mesh>
        <pointLight position={[0, 2.6, -1.5]} color={config.primaryColor} intensity={4.0} distance={16} />
        <group position={[0, 6.2, -2.2]}>
          <Text fontSize={0.34} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#020617">
            {config.arrivalStation.toUpperCase()}
          </Text>
        </group>
      </group>
    </group>
  );
}

/**
 * 8-Stage Vehicle & 5-Mode Camera Choreography Rig
 */
function VehicleAndCameraRig({
  config,
  progress,
  cameraMode,
  steering,
  lateralX,
  throttle,
  mouseOffset,
  reducedMotion = false,
}: TransportationSceneProps) {
  const { camera } = useThree();
  const currentPos = useRef(new THREE.Vector3(...config.cameraStart));
  const currentLookAt = useRef(new THREE.Vector3(0, 0.6, -4));
  const vehicleGroupRef = useRef<THREE.Group>(null);

  const stageInfo = getJourneyStage(progress);
  const stage = stageInfo.id;

  const headlightTarget = useMemo(() => {
    const t = new THREE.Object3D();
    t.position.set(0, -0.3, -38);
    return t;
  }, []);

  // Calculate vehicle Z position across the 8 stages:
  // Stage 1 (VEHICLE_ARRIVAL): approaches from z = +8 to z = 0
  // Stages 2-4 (BOARDING, ENTRY, RIDING): parked at z = 0
  // Stage 5 (JOURNEY): travels smoothly from z = 0 to z = -35
  // Stages 6-8 (ARRIVAL, EXIT, REVEAL): docks smoothly at z = -35
  let vehicleZ = 0;
  let vehicleX = 0;

  if (stage === 'VEHICLE_ARRIVAL') {
    const ease = THREE.MathUtils.smoothstep(stageInfo.stageProgress, 0, 1);
    vehicleZ = THREE.MathUtils.lerp(7.5, 0, ease);
    vehicleX = 0;
  } else if (stage === 'BOARDING' || stage === 'ENTRY' || stage === 'RIDING') {
    vehicleZ = 0;
    vehicleX = 0;
  } else if (stage === 'JOURNEY') {
    const ease = THREE.MathUtils.smoothstep(stageInfo.stageProgress, 0, 1);
    vehicleZ = -ease * 35;
    vehicleX = lateralX;
  } else {
    // ARRIVAL, EXIT, DESTINATION_REVEAL
    vehicleZ = -35;
    vehicleX = THREE.MathUtils.lerp(lateralX, 0, Math.min(1, stageInfo.stageProgress * 2));
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Effective camera mode: auto-choreograph boarding/exit unless user actively switched mode during journey
    const effectiveMode: CameraMode =
      stage === 'VEHICLE_ARRIVAL' || stage === 'BOARDING' || stage === 'ENTRY'
        ? cameraMode === 'cockpit' || cameraMode === 'interior'
          ? cameraMode
          : 'cinematic'
        : stage === 'ARRIVAL' || stage === 'EXIT' || stage === 'DESTINATION_REVEAL'
        ? cameraMode === 'cockpit' || cameraMode === 'interior'
          ? cameraMode
          : 'arrival'
        : cameraMode;

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();

    const headingYaw = -steering * 0.25;
    const sinY = Math.sin(headingYaw);
    const cosY = Math.cos(headingYaw);

    if (effectiveMode === 'cockpit') {
      // 1st-Person Cockpit Camera inside vehicle looking forward along heading
      const [cx, cy, cz] = config.cockpitCamOffset;
      targetPos.set(vehicleX + cx, cy, vehicleZ + cz);
      targetLook.set(
        vehicleX + sinY * 14 + (reducedMotion ? 0 : mouseOffset.x * 1.2),
        cy - 0.1 + (reducedMotion ? 0 : -mouseOffset.y * 0.8),
        vehicleZ - cosY * 14
      );
    } else if (effectiveMode === 'interior') {
      // Passenger Interior Camera looking out over rider & side scenery
      const [ix, iy, iz] = config.interiorCamOffset;
      targetPos.set(vehicleX + ix, iy, vehicleZ + iz);
      targetLook.set(
        vehicleX - ix * 1.5 + sinY * 8,
        iy - 0.05,
        vehicleZ - 8
      );
    } else if (effectiveMode === 'cinematic') {
      // Cinematic Side-Tracking Camera
      const sideSign = stage === 'BOARDING' || stage === 'ENTRY' ? -1 : 1;
      const sweep = stage === 'JOURNEY' ? Math.sin(t * 0.8) * 1.4 : 0;
      targetPos.set(
        vehicleX + sideSign * (3.6 + sweep),
        1.75,
        vehicleZ + (stage === 'VEHICLE_ARRIVAL' ? -3.2 : 2.8)
      );
      targetLook.set(vehicleX, 0.55, vehicleZ - 0.6);
    } else if (effectiveMode === 'arrival') {
      // Arrival Hero Framing Camera
      targetPos.set(vehicleX - 2.6, 2.2, vehicleZ + 4.4);
      targetLook.set(vehicleX, 0.7, vehicleZ - 1.8);
    } else {
      // Default: 3rd-Person Chase Camera following vehicle position & heading
      const chaseDist = config.id === 'certifications' ? 6.4 : 4.8;
      const chaseHeight = config.id === 'certifications' ? 2.4 : 1.75;
      targetPos.set(
        vehicleX - sinY * chaseDist + (reducedMotion ? 0 : mouseOffset.x * 0.9),
        chaseHeight + (reducedMotion ? 0 : -mouseOffset.y * 0.5),
        vehicleZ + cosY * chaseDist
      );
      targetLook.set(
        vehicleX + sinY * 6,
        0.7,
        vehicleZ - cosY * 8
      );
    }

    // Smooth camera damping (no sudden jumps)
    const damp = Math.min(1, delta * 4.5);
    currentPos.current.lerp(targetPos, damp);
    currentLookAt.current.lerp(targetLook, Math.min(1, delta * 5.2));

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLookAt.current);
  });

  // Hide rider head/body in 1st-person cockpit mode so view stays clear
  const showRider = cameraMode !== 'cockpit';

  return (
    <>
      <StationPlatforms config={config} />

      <group ref={vehicleGroupRef} position={[vehicleX, 0, vehicleZ]}>
        <primitive object={headlightTarget} />

        {/* Forward Projector Searchlight / Headlight */}
        <spotLight
          position={[0, 0.7, -1.6]}
          target={headlightTarget}
          intensity={config.id === 'education' ? 9.0 : 6.5}
          angle={Math.PI / 4.2}
          penumbra={0.65}
          distance={65}
          color={config.id === 'education' ? '#38bdf8' : '#ffffff'}
          castShadow
        />

        {/* 3-Point Vehicle Lighting */}
        <pointLight position={[0, 3.2, -2.5]} intensity={3.2} distance={16} color="#ffffff" />
        <pointLight position={[-3.2, 1.5, 0]} intensity={2.2} distance={14} color={config.primaryColor} />
        <pointLight position={[3.2, 1.8, 2.5]} intensity={2.4} distance={14} color={config.accentColor} />

        {/* Dedicated Lazy-Loaded GLB Vehicle with AnimationMixer */}
        <GLBVehicleRenderer
          config={config}
          stage={stage}
          stageProgress={stageInfo.stageProgress}
          throttle={throttle}
          steering={steering}
          banking={mouseOffset}
          reducedMotion={reducedMotion}
        />

        {/* Synchronized Explorer/Pilot Avatar */}
        {showRider && (
          <RiderAvatar3D
            stage={stage}
            stageProgress={stageInfo.stageProgress}
            posture={config.riderPosture}
            seatOffset={config.seatOffset}
            boardingSideOffset={config.boardingSideOffset}
            steering={steering}
            primaryColor={config.primaryColor}
            reducedMotion={reducedMotion}
          />
        )}
      </group>
    </>
  );
}

export function TransportationScene(props: TransportationSceneProps) {
  const { config, progress, reducedMotion = false } = props;

  const isSpace = config.id === 'projects' || config.id === 'contact';
  const isCampus = config.id === 'education';
  const isSunrise = config.id === 'certifications';
  const isCanyon = config.id === 'core-skills';

  const ambientIntensity = isSpace ? 0.75 : isCampus ? 1.35 : 1.15;
  const sunIntensity = isSpace ? 3.2 : 2.8;
  const sunColor = isSunrise ? '#fef08a' : isCanyon ? '#fed7aa' : '#ffffff';
  const sunPosition: [number, number, number] = isSunrise
    ? [-35, 18, -35]
    : isCampus
    ? [25, 45, 15]
    : [20, 35, 25];

  return (
    <div className="absolute inset-0 w-full h-full" style={{ backgroundColor: config.backgroundColor }}>
      <Canvas
        shadows
        camera={{ position: config.cameraStart, fov: 50 }}
        gl={{
          powerPreference: 'high-performance',
          antialias: true,
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={[1, 1.75]}
      >
        <color attach="background" args={[config.backgroundColor]} />
        <fog attach="fog" args={[config.fogColor, config.fogNear, config.fogFar]} />

        <ambientLight intensity={ambientIntensity} color={config.primaryColor} />
        <hemisphereLight groundColor={config.backgroundColor} color="#ffffff" intensity={isSpace ? 0.5 : 0.9} />
        <directionalLight
          position={sunPosition}
          intensity={sunIntensity}
          color={sunColor}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0002}
        />
        <directionalLight position={[-20, -10, -20]} intensity={1.1} color={config.accentColor} />

        <VehicleAndCameraRig {...props} />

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
