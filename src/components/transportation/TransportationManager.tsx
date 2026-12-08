import { useState, useEffect, useRef, useCallback } from 'react';
import {
  TRANSPORTATION_DESTINATIONS,
  TRANSPORTATION_MODE_LIST,
  CAMERA_MODE_ORDER,
  type CameraMode,
} from './TransportationConfig';
import { TransportationScene } from './TransportationScene';
import { TransportationHUD, type VehicleControlInput } from './TransportationHUD';
import { WebGLErrorBoundary } from '../common/WebGLErrorBoundary';
import { soundEngine } from '../../utils/soundEngine';

interface TransportationManagerProps {
  destinationId: string;
  visitorName?: string;
  onArrival: () => void;
  onChangeDestination?: (id: string) => void;
}

export const EXACT_JOURNEY_DURATION_MS = 9000; // 9.0s full 8-stage interactive journey

function TransportationRunner({
  destinationId,
  visitorName = 'PILOT',
  onArrival,
  onChangeDestination,
}: TransportationManagerProps) {
  const config = TRANSPORTATION_DESTINATIONS[destinationId] || TRANSPORTATION_DESTINATIONS['profile'];

  const [progress, setProgress] = useState(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [isBoosting, setIsBoosting] = useState(false);
  const [isArriving, setIsArriving] = useState(false);
  const [steering, setSteering] = useState(0);
  const [lateralX, setLateralX] = useState(0);
  const [throttle, setThrottle] = useState(0.8);

  const controlsRef = useRef<VehicleControlInput>({
    accel: false,
    decel: false,
    left: false,
    right: false,
    brake: false,
  });
  const isBoostingRef = useRef(false);
  const lateralXRef = useRef(0);
  const steeringRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);
  const isArrivingRef = useRef(false);

  useEffect(() => {
    isBoostingRef.current = isBoosting;
  }, [isBoosting]);

  const prefersReducedMotion =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const handleCycleCamera = useCallback(() => {
    soundEngine.playHover();
    setCameraMode((prev) => {
      const idx = CAMERA_MODE_ORDER.indexOf(prev);
      return CAMERA_MODE_ORDER[(idx + 1) % CAMERA_MODE_ORDER.length];
    });
  }, []);

  const handleSkip = useCallback(() => {
    if (isArrivingRef.current) return;
    isArrivingRef.current = true;
    setIsArriving(true);
    soundEngine.playArrivalChime(destinationId);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setTimeout(() => {
      onArrival();
    }, 180);
  }, [destinationId, onArrival]);

  const handleSelectMode = useCallback(
    (newId: string) => {
      if (newId === destinationId || isArrivingRef.current) return;
      soundEngine.playClick();
      soundEngine.stopVehicleAudio();
      if (onChangeDestination) {
        onChangeDestination(newId);
      }
    },
    [destinationId, onChangeDestination]
  );

  const handleTouchControl = useCallback((key: keyof VehicleControlInput, active: boolean) => {
    controlsRef.current[key] = active;
    if (key === 'accel') setIsBoosting(active);
  }, []);

  // Desktop keyboard controls: W/S/A/D/Arrows, Space (brake), C (camera), ESC (skip), 1-9 (switch)
  useEffect(() => {
    const isInputFocused = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInputFocused(e.target)) return;

      const k = e.key.toLowerCase();
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      } else if (k === 'c') {
        e.preventDefault();
        handleCycleCamera();
      } else if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        controlsRef.current.accel = true;
        setIsBoosting(true);
      } else if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        controlsRef.current.decel = true;
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        controlsRef.current.left = true;
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        controlsRef.current.right = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        controlsRef.current.brake = true;
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const target = TRANSPORTATION_MODE_LIST[idx];
        if (target && target.id !== destinationId) {
          e.preventDefault();
          handleSelectMode(target.id);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        controlsRef.current.accel = false;
        setIsBoosting(false);
      } else if (k === 's' || e.key === 'ArrowDown') {
        controlsRef.current.decel = false;
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        controlsRef.current.left = false;
      } else if (k === 'd' || e.key === 'ArrowRight') {
        controlsRef.current.right = false;
      } else if (e.code === 'Space') {
        controlsRef.current.brake = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleSkip, handleCycleCamera, handleSelectMode, destinationId]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY, currentTarget } = e;
    const rect = currentTarget.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseOffset({ x, y });
  };

  // Main 8-stage vehicle animation & physics loop
  useEffect(() => {
    soundEngine.startVehicleAudio(destinationId);

    if (prefersReducedMotion) {
      const reducedTimer = setTimeout(() => {
        soundEngine.playArrivalChime(destinationId);
        onArrival();
      }, 900);
      return () => {
        clearTimeout(reducedTimer);
        soundEngine.stopVehicleAudio();
      };
    }

    let lastTime = performance.now();

    const loop = (now: number) => {
      const deltaMs = Math.min(50, now - lastTime);
      const deltaSec = deltaMs / 1000;
      lastTime = now;

      const ctrl = controlsRef.current;

      // Steering & lateral lane responsiveness
      const targetSteer = (ctrl.right ? 1 : 0) - (ctrl.left ? 1 : 0);
      steeringRef.current += (targetSteer - steeringRef.current) * Math.min(1, deltaSec * 7);
      if (Math.abs(steeringRef.current) > 0.01) {
        lateralXRef.current = Math.max(
          -3.2,
          Math.min(3.2, lateralXRef.current + steeringRef.current * deltaSec * 4.5)
        );
      } else {
        lateralXRef.current *= 1 - Math.min(0.4, deltaSec * 0.45);
      }
      setSteering(steeringRef.current);
      setLateralX(lateralXRef.current);

      let speedMultiplier = 1.0;
      if (ctrl.brake) {
        speedMultiplier = 0.0;
      } else if (ctrl.accel || isBoostingRef.current) {
        speedMultiplier = 2.15;
      } else if (ctrl.decel) {
        speedMultiplier = 0.45;
      }

      const progressDelta = (deltaMs / EXACT_JOURNEY_DURATION_MS) * speedMultiplier;

      setProgress((prev) => {
        const next = Math.min(1.0, prev + progressDelta);

        const activeThrottle = ctrl.brake
          ? 0.15
          : next < 0.34
          ? 0.3 + next
          : next < 0.81
          ? ctrl.accel || isBoostingRef.current
            ? 1.3
            : ctrl.decel
            ? 0.45
            : 1.0
          : 0.4;

        setThrottle(activeThrottle);
        soundEngine.updateVehicleThrottle(activeThrottle, next);

        if (next >= 1.0 && !isArrivingRef.current) {
          isArrivingRef.current = true;
          setIsArriving(true);
          soundEngine.playArrivalChime(destinationId);
          setTimeout(() => {
            onArrival();
          }, 300);
        }
        return next;
      });

      if (!isArrivingRef.current) {
        animFrameRef.current = requestAnimationFrame(loop);
      }
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      soundEngine.stopVehicleAudio();
    };
  }, [destinationId, onArrival, prefersReducedMotion]);

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`fixed inset-0 z-50 overflow-hidden bg-[#030712] text-white transition-opacity duration-500 select-none ${
        isArriving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* 3D Canvas Scene */}
      <WebGLErrorBoundary
        fallback={
          <div className="absolute inset-0 bg-[#040914] flex flex-col items-center justify-center font-mono text-cyan-400 gap-4">
            <span className="text-sm tracking-widest">[TRANSIT // 3D ACCELERATION FALLBACK]</span>
            <button
              onClick={handleSkip}
              className="px-4 py-2 rounded border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs cursor-pointer"
            >
              PROCEED TO CHAPTER DIRECTLY
            </button>
          </div>
        }
      >
        <TransportationScene
          config={config}
          progress={progress}
          cameraMode={cameraMode}
          steering={steering}
          lateralX={lateralX}
          throttle={throttle}
          mouseOffset={mouseOffset}
          reducedMotion={prefersReducedMotion}
        />
      </WebGLErrorBoundary>

      {/* Cinematic 8-Stage HUD & Interactive Vehicle Controls */}
      <TransportationHUD
        config={config}
        visitorName={visitorName}
        progress={progress}
        cameraMode={cameraMode}
        isBoosting={isBoosting}
        onSetBoosting={setIsBoosting}
        onCycleCamera={handleCycleCamera}
        onControlChange={handleTouchControl}
        onSkip={handleSkip}
        onSelectMode={handleSelectMode}
      />
    </div>
  );
}

export function TransportationManager(props: TransportationManagerProps) {
  return <TransportationRunner key={props.destinationId} {...props} />;
}

export default TransportationManager;
