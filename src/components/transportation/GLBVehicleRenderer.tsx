import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { DestinationConfig, JourneyStageId } from './TransportationConfig';

// Procedural fallback vehicles if GLB fails to load
import { ExecutiveHovercraft3D } from './vehicles/ExecutiveHovercraft3D';
import { ScoutDrone3D } from './vehicles/ScoutDrone3D';
import { MaglevTrain3D } from './vehicles/MaglevTrain3D';
import { SpaceExplorer3D } from './vehicles/SpaceExplorer3D';
import { ResearchSubmarine3D } from './vehicles/ResearchSubmarine3D';
import { HighAltitudeBalloon3D } from './vehicles/HighAltitudeBalloon3D';
import { ExpeditionBike3D } from './vehicles/ExpeditionBike3D';
import { NeuralTransitPod3D } from './vehicles/NeuralTransitPod3D';
import { AerialTransport3D } from './vehicles/AerialTransport3D';

interface GLBVehicleRendererProps {
  config: DestinationConfig;
  stage: JourneyStageId;
  stageProgress: number;
  throttle: number;
  steering: number;
  banking: { x: number; y: number };
  reducedMotion?: boolean;
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((mat) => {
        if (!mat) return;
        for (const key of Object.keys(mat)) {
          const val = (mat as unknown as Record<string, unknown>)[key];
          if (val && typeof val === 'object' && 'isTexture' in val) {
            (val as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      });
    }
  });
}

function FallbackProceduralVehicle({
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
 * Lazy-loads the dedicated GLB model for the active destination via GLTFLoader,
 * drives embedded AnimationClips via THREE.AnimationMixer, applies procedural
 * stage/control animations (doors, canopies, rotors, landing gear, steering),
 * and properly disposes GPU resources upon switch/unmount.
 */
export function GLBVehicleRenderer({
  config,
  stage,
  stageProgress,
  throttle,
  steering,
  banking,
  reducedMotion = false,
}: GLBVehicleRendererProps) {
  const containerRef = useRef<THREE.Group>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const modelRootRef = useRef<THREE.Object3D | null>(null);
  const [loadedModel, setLoadedModel] = useState<{ url: string; scene: THREE.Object3D } | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const targetUrl = `${import.meta.env.BASE_URL}${config.glbPath.replace(/^\//, '')}`;
  const activeScene = loadedModel?.url === targetUrl ? loadedModel.scene : null;
  const loadFailed = failedUrl === targetUrl;

  // Lazy-load active vehicle GLB on demand
  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();

    loader.load(
      targetUrl,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }

        const root = gltf.scene;
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });

        // Setup AnimationMixer for embedded GLB clips
        const mixer = new THREE.AnimationMixer(root);
        if (gltf.animations && gltf.animations.length > 0) {
          gltf.animations.forEach((clip) => {
            const action = mixer.clipAction(clip);
            action.play();
          });
        }

        mixerRef.current = mixer;
        modelRootRef.current = root;
        setLoadedModel({ url: targetUrl, scene: root });
      },
      undefined,
      (err) => {
        console.warn(`GLB load fallback triggered for ${targetUrl}:`, err);
        if (!cancelled) {
          setFailedUrl(targetUrl);
        }
      }
    );

    return () => {
      cancelled = true;
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        if (modelRootRef.current) {
          mixerRef.current.uncacheRoot(modelRootRef.current);
        }
        mixerRef.current = null;
      }
      if (modelRootRef.current) {
        disposeObject3D(modelRootRef.current);
        modelRootRef.current = null;
      }
    };
  }, [targetUrl]);

  // Animate GLB mixer & stage-aware articulated parts every frame
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const root = modelRootRef.current;

    if (mixerRef.current) {
      const speedScale = reducedMotion ? 0.15 : 0.4 + throttle * 1.4;
      mixerRef.current.update(delta * speedScale);
    }

    if (containerRef.current && !reducedMotion) {
      // Smooth steering & banking physics
      const targetRoll = -steering * 0.35 - banking.x * 0.18;
      const targetYaw = -steering * 0.25 - banking.x * 0.1;
      let targetPitch = banking.y * 0.12;

      // Vehicle-specific vertical lift / pitch dynamics across stages
      if (config.id === 'internships' || config.id === 'profile' || config.id === 'projects') {
        const isAirborne = stage === 'RIDING' || stage === 'JOURNEY';
        const liftTarget = isAirborne ? 0.35 + Math.sin(t * 3.2) * 0.06 : 0.04;
        containerRef.current.position.y += (liftTarget - containerRef.current.position.y) * Math.min(1, delta * 3.5);
        targetPitch += isAirborne ? -0.06 * throttle : 0;
      } else if (config.id === 'certifications') {
        // Hot-air balloon rises gradually after boarding
        const climb =
          stage === 'VEHICLE_ARRIVAL' || stage === 'BOARDING' || stage === 'ENTRY'
            ? 0
            : stage === 'RIDING'
            ? stageProgress * 1.4
            : stage === 'JOURNEY'
            ? 1.4 + Math.sin(t * 1.2) * 0.18
            : stage === 'ARRIVAL'
            ? THREE.MathUtils.lerp(1.4, 0.0, stageProgress)
            : 0;
        containerRef.current.position.y += (climb - containerRef.current.position.y) * Math.min(1, delta * 2.5);
      } else if (config.id === 'education') {
        // Submarine dives down into ocean depth during journey
        const dive =
          stage === 'RIDING'
            ? -stageProgress * 0.6
            : stage === 'JOURNEY'
            ? -0.6 + Math.sin(t * 1.8) * 0.08
            : stage === 'ARRIVAL'
            ? THREE.MathUtils.lerp(-0.6, 0, stageProgress)
            : 0;
        containerRef.current.position.y += (dive - containerRef.current.position.y) * Math.min(1, delta * 3);
        targetPitch += stage === 'RIDING' ? -0.16 : stage === 'ARRIVAL' ? 0.14 : 0;
      } else if (config.id === 'contact') {
        // Aeroplane takeoff pitch & aerial altitude
        const alt =
          stage === 'RIDING'
            ? stageProgress * 1.3
            : stage === 'JOURNEY'
            ? 1.3 + Math.sin(t * 2.0) * 0.08
            : stage === 'ARRIVAL'
            ? THREE.MathUtils.lerp(1.3, 0, stageProgress)
            : 0;
        containerRef.current.position.y += (alt - containerRef.current.position.y) * Math.min(1, delta * 3);
        targetPitch += stage === 'RIDING' ? 0.18 : stage === 'ARRIVAL' ? -0.08 : 0;
      }

      containerRef.current.rotation.z += (targetRoll - containerRef.current.rotation.z) * 0.12;
      containerRef.current.rotation.y += (targetYaw - containerRef.current.rotation.y) * 0.12;
      containerRef.current.rotation.x += (targetPitch - containerRef.current.rotation.x) * 0.12;
    }

    // Articulated GLB node choreography (doors, hatches, stairs, landing gear, steering)
    if (root) {
      const doorsOpen =
        stage === 'BOARDING' ||
        stage === 'ENTRY' ||
        stage === 'EXIT' ||
        stage === 'DESTINATION_REVEAL';

      const doorFactor = doorsOpen ? 1 : 0;

      const doorL = root.getObjectByName('door_left') || root.getObjectByName('boarding_door_l');
      const doorR = root.getObjectByName('door_right') || root.getObjectByName('boarding_door_r');
      const cabinDoor = root.getObjectByName('cabin_door') || root.getObjectByName('boarding_door');
      const canopyHatch = root.getObjectByName('canopy_hatch');
      const stairs = root.getObjectByName('boarding_stairs');
      const steeringFork = root.getObjectByName('steering_fork');

      if (doorL) {
        doorL.position.z = THREE.MathUtils.lerp(doorL.position.z, doorFactor ? 0.65 : 0, Math.min(1, delta * 5));
        doorL.rotation.z = THREE.MathUtils.lerp(doorL.rotation.z, doorFactor ? 0.55 : 0, Math.min(1, delta * 5));
      }
      if (doorR) {
        doorR.position.z = THREE.MathUtils.lerp(doorR.position.z, doorFactor ? 0.65 : 0, Math.min(1, delta * 5));
        doorR.rotation.z = THREE.MathUtils.lerp(doorR.rotation.z, doorFactor ? -0.55 : 0, Math.min(1, delta * 5));
      }
      if (cabinDoor) {
        cabinDoor.rotation.y = THREE.MathUtils.lerp(cabinDoor.rotation.y, doorFactor ? -1.1 : 0, Math.min(1, delta * 5));
      }
      if (canopyHatch) {
        canopyHatch.rotation.x = THREE.MathUtils.lerp(canopyHatch.rotation.x, doorFactor ? -0.75 : 0, Math.min(1, delta * 5));
      }
      if (stairs) {
        stairs.visible = doorFactor > 0.5;
      }
      if (steeringFork) {
        steeringFork.rotation.y = THREE.MathUtils.lerp(steeringFork.rotation.y, -steering * 0.45, Math.min(1, delta * 8));
      }

      // Aeroplane landing gear retraction during flight
      const gearDeployed = stage !== 'JOURNEY';
      ['gear_front', 'gear_left', 'gear_right'].forEach((gName) => {
        const g = root.getObjectByName(gName);
        if (g) {
          const targetScaleY = gearDeployed ? 1 : 0.05;
          g.scale.y = THREE.MathUtils.lerp(g.scale.y, targetScaleY, Math.min(1, delta * 4));
          g.visible = g.scale.y > 0.1;
        }
      });
    }
  });

  if (loadFailed || !activeScene) {
    return (
      <group ref={containerRef}>
        <FallbackProceduralVehicle
          tabId={config.id}
          throttle={throttle}
          banking={banking}
          reducedMotion={reducedMotion}
        />
      </group>
    );
  }

  return (
    <group ref={containerRef}>
      <primitive object={activeScene} />
    </group>
  );
}

export default GLBVehicleRenderer;
